/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 17:12
 * @ Description: Prend une photo sur la caméra, et vérifie une photo reçue
 * @ Modified by: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Modified time: Lundi 28 Décembre 2026 20:45
 */
import { type Look, isNeutral, paint } from './look';

/** Format de toutes les photos : lisible partout. */
export const PHOTO_TYPE = 'image/jpeg';

/** Taille maximum acceptée : bien plus qu'une vraie photo, mais pas de quoi remplir la mémoire. */
export const PHOTO_MAX_BYTES = 30_000_000;

// Presque sans perte visible, pour un fichier raisonnable
const QUALITY = 0.92;
// Une caméra qui ne donne aucune image ne doit pas bloquer le bouton
const WAIT_MS = 3000;

/**
 * Fait un fichier d'un dessin.
 * @param canvas - le dessin
 * @returns le JPEG
 * @throws Error si le navigateur manque de mémoire
 */
async function toFile(canvas: HTMLCanvasElement): Promise<Blob> {
  const file = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, PHOTO_TYPE, QUALITY));
  if (!file) throw new Error('photo: no file');
  return file;
}

/** Donne la photo avec un autre fond, ou la même si ce n'est pas possible. */
export type ReplaceBackground = (image: ImageBitmap) => Promise<HTMLCanvasElement | ImageBitmap>;

/**
 * Applique à une photo les réglages de l'image, et le nouveau fond s'il y en a un.
 * @param photo - la photo reçue
 * @param look - les réglages
 * @param replace - change le fond ; absent si le fond reste normal
 * @returns la photo réglée, ou l'originale si rien n'est à changer ou si ça échoue
 */
export async function adjustPhoto(photo: Blob, look: Look, replace?: ReplaceBackground): Promise<Blob> {
  if (isNeutral(look) && !replace) return photo;
  try {
    const image = await createImageBitmap(photo);
    const canvas = document.createElement('canvas');
    // Le fond d'abord : la silhouette se trouve mieux sur l'image d'origine
    const picture = replace ? await replace(image) : image;
    paint(canvas.getContext('2d', { alpha: false })!, picture, [image.width, image.height], look);
    image.close();
    return await toFile(canvas);
  } catch {
    // Mieux vaut une photo sans réglage que pas de photo
    return photo;
  }
}

/**
 * Prend une photo directement sur la caméra, avant que l'image soit réduite pour le direct.
 * @param track - la caméra ouverte
 * @returns la photo en JPEG
 * @throws Error si aucune image n'arrive
 */
export async function takePhoto(track: MediaStreamTrack): Promise<Uint8Array<ArrayBuffer>> {
  const video = document.createElement('video');
  // Sans ces deux réglages, l'iPhone refuse de lire la vidéo hors de l'écran
  video.muted = true;
  video.playsInline = true;
  video.srcObject = new MediaStream([track]);
  try {
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('photo: no picture')), WAIT_MS);
      video.addEventListener('loadeddata', () => {
        clearTimeout(timer);
        resolve();
      });
      video.play().catch(() => undefined);
    });

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0);
    return new Uint8Array(await (await toFile(canvas)).arrayBuffer());
  } finally {
    // Libère la lecture ; la caméra, elle, continue
    video.srcObject = null;
  }
}

/**
 * Vérifie que ce qui arrive est bien une photo : on ne fait jamais confiance à l'autre appareil.
 * @param data - la donnée brute reçue
 * @returns la photo, ou null si ce n'est pas un JPEG ou si elle est trop lourde
 */
export function readPhoto(data: unknown): Blob | null {
  if (!(data instanceof ArrayBuffer) && !ArrayBuffer.isView(data)) return null;
  if (data.byteLength > PHOTO_MAX_BYTES) return null;
  const bytes = data instanceof ArrayBuffer ? new Uint8Array(data) : new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
  // Tous les JPEG commencent par ces trois octets
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) return null;
  // Copie : la mémoire reçue peut servir ensuite à autre chose
  return new Blob([new Uint8Array(bytes)], { type: PHOTO_TYPE });
}
