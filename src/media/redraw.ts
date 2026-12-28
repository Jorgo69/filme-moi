/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 20:45
 * @ Description: Redessine une vidéo image par image, pour en faire une nouvelle piste
 */

// Le temps d'une image, à 30 par seconde
const LATE_MS = 33;

/** Une piste image redessinée. */
export interface Redrawn {
  track: MediaStreamTrack;
  close: () => void;
}

/** Dessine une image. Peut prendre du temps : la suivante attend son tour. */
export type Draw = (context: CanvasRenderingContext2D, video: HTMLVideoElement, size: [number, number]) => void | Promise<void>;

/**
 * Redessine une piste, 30 fois par seconde, même quand l'onglet est caché.
 * @param source - l'image d'origine
 * @param draw - le dessin d'une image
 * @param onError - prévenu si un dessin échoue
 * @returns la nouvelle piste
 */
export function redraw(source: MediaStreamTrack, draw: Draw, onError: () => void = () => undefined): Redrawn {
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
  const context = canvas.getContext('2d')!;

  let busy = false;
  let closed = false;
  const ticker = new Worker(new URL('./ticker.worker.ts', import.meta.url), { type: 'module' });
  ticker.onmessage = async ({ timeStamp }) => {
    // Ordi trop lent : sauter une image en retard, au lieu de bloquer les boutons
    if (busy || video.videoWidth === 0 || performance.now() - timeStamp > LATE_MS) return;
    busy = true;
    try {
      await draw(context, video, [video.videoWidth, video.videoHeight]);
    } catch {
      if (!closed) onError();
    }
    busy = false;
  };
  // Pas de limite ici : « captureStream(30) » jetait une image sur cinq, le rythme est déjà donné plus haut
  const track = canvas.captureStream().getVideoTracks()[0]!;

  return {
    track,
    close: () => {
      closed = true;
      ticker.terminate();
      track.stop();
      // Libère la lecture ; la piste reçue, elle, continue
      video.srcObject = null;
    },
  };
}
