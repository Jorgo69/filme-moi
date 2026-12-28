/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 20:45
 * @ Description: Redessine la vidéo avec ses réglages, pour l'enregistrer telle qu'on la voit
 */
import { type Look, paint } from './look';

// Le temps d'une image, à 30 par seconde
const LATE_MS = 33;

/** Une piste image qui porte les réglages. */
export interface Painter {
  track: MediaStreamTrack;
  close: () => void;
}

/**
 * Redessine une piste, 30 fois par seconde. Utilisé seulement si un réglage a été touché.
 * @param source - l'image reçue
 * @param look - donne les réglages du moment : ils peuvent changer en cours de route
 * @returns la nouvelle piste
 */
export function openPainter(source: MediaStreamTrack, look: () => Look): Painter {
  const video = document.createElement('video');
  // Sans ces deux réglages, l'iPhone refuse de lire la vidéo hors de l'écran
  video.muted = true;
  video.playsInline = true;
  video.srcObject = new MediaStream([source]);
  video.play().catch(() => undefined);

  const canvas = document.createElement('canvas');
  // La bonne taille dès le départ : certains lecteurs gardent celle de la première image
  const { width = 1280, height = 720 } = source.getSettings();
  canvas.width = width;
  canvas.height = height;
  // alpha: false : une image de caméra n'a rien de transparent, c'est plus léger
  const context = canvas.getContext('2d', { alpha: false })!;

  const ticker = new Worker(new URL('./ticker.worker.ts', import.meta.url), { type: 'module' });
  ticker.onmessage = ({ timeStamp }) => {
    // Ordi trop lent : sauter une image en retard, au lieu de bloquer les boutons
    if (performance.now() - timeStamp > LATE_MS) return;
    if (video.videoWidth > 0) paint(context, video, [video.videoWidth, video.videoHeight], look());
  };
  const track = canvas.captureStream(30).getVideoTracks()[0]!;

  return {
    track,
    close: () => {
      ticker.terminate();
      track.stop();
      // Libère la lecture ; la piste reçue, elle, continue
      video.srcObject = null;
    },
  };
}
