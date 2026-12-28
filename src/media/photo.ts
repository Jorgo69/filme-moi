/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 17:12
 * @ Description: Prend une photo sur la caméra, et vérifie une photo reçue
 */
/** Format de toutes les photos : lisible partout. */
export const PHOTO_TYPE = 'image/jpeg';

/** Taille maximum acceptée : bien plus qu'une vraie photo, mais pas de quoi remplir la mémoire. */
export const PHOTO_MAX_BYTES = 30_000_000;

// Presque sans perte visible, pour un fichier raisonnable
const QUALITY = 0.92;
// Une caméra qui ne donne aucune image ne doit pas bloquer le bouton
const WAIT_MS = 3000;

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
    const file = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, PHOTO_TYPE, QUALITY));
    if (!file) throw new Error('photo: no file');
    return new Uint8Array(await file.arrayBuffer());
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
