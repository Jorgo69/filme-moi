/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 20:45
 * @ Description: Remplace le fond derrière la personne : flou ou couleur unie
 */
import { redraw, type Redrawn } from './redraw';
import type { Segmenter } from './segmenter';

/** Le fond voulu. */
export interface Background {
  kind: 'none' | 'blur' | 'color';
  /** Pour `color`, ex. « #2f4858 ». */
  color: string;
}

// La silhouette est calculée dans cette taille : donner plus grand coûte cher et n'apporte rien.
// L'agrandir ensuite adoucit ses bords
const MASK_SIDE = 256;
// Réduire l'image puis l'agrandir la rend floue, bien plus vite qu'un vrai flou, et dans tous les navigateurs
const BLUR_SIDE = 64;
// Sans carte graphique, une découpe prend si longtemps que les boutons ne répondent plus.
// Huit images lentes de suite : ce n'est pas un hasard, on arrête
const SLOW_MS = 100;
const SLOW_IN_A_ROW = 8;

/**
 * Prépare un petit dessin, réutilisé à chaque image.
 * @param side - son plus grand côté
 * @returns de quoi réduire une image dedans
 */
function shrinker(side: number) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d')!;
  context.imageSmoothingQuality = 'high';
  return (image: CanvasImageSource, width: number, height: number): HTMLCanvasElement => {
    const scale = side / Math.max(width, height);
    const [w, h] = [Math.round(width * scale), Math.round(height * scale)];
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    // « copy » remplace tout, même la transparence de l'image d'avant
    context.globalCompositeOperation = 'copy';
    context.drawImage(image, 0, 0, w, h);
    return canvas;
  };
}

/** Dessine une image avec un autre fond. Ne dessine rien si aucune silhouette n'est donnée. */
type Backdrop = (context: CanvasRenderingContext2D, image: CanvasImageSource, size: [number, number], background: Background) => Promise<void>;

/**
 * Prépare le dessin d'un nouveau fond.
 * @param segment - donne la silhouette
 * @returns de quoi dessiner une image après l'autre
 */
function openBackdrop(segment: Segmenter): Backdrop {
  const shrinkToCut = shrinker(MASK_SIDE);
  const shrinkToBlur = shrinker(BLUR_SIDE);

  return (context, image, [width, height], { kind, color }) =>
    segment(shrinkToCut(image, width, height), (mask) => {
      const { canvas } = context;
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      context.imageSmoothingQuality = 'high';

      // 1. La silhouette, 2. la personne dedans, 3. le fond derrière
      context.globalCompositeOperation = 'copy';
      context.drawImage(mask, 0, 0, width, height);
      context.globalCompositeOperation = 'source-in';
      context.drawImage(image, 0, 0, width, height);
      context.globalCompositeOperation = 'destination-over';
      if (kind === 'color') {
        context.fillStyle = color;
        context.fillRect(0, 0, width, height);
      } else {
        context.drawImage(shrinkToBlur(image, width, height), 0, 0, width, height);
      }
    });
}

/**
 * Change le fond d'une photo.
 * @param image - la photo ouverte
 * @param segment - donne la silhouette
 * @param background - le fond voulu
 * @returns la photo redessinée, à sa taille d'origine
 * @throws Error si la découpe échoue
 */
export async function cutPhoto(image: ImageBitmap, segment: Segmenter, background: Background): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas');
  // Vide pour l'instant : une taille à zéro dira que rien n'a été dessiné
  [canvas.width, canvas.height] = [0, 0];
  await openBackdrop(segment)(canvas.getContext('2d')!, image, [image.width, image.height], background);
  if (canvas.width === 0) throw new Error('cutout: no mask');
  return canvas;
}

/**
 * Change le fond d'une piste.
 * @param source - l'image reçue
 * @param segment - donne la silhouette
 * @param background - donne le fond du moment : il peut changer en cours de route
 * @param onError - prévenu si la découpe échoue ou si l'appareil est trop lent
 * @returns la nouvelle piste
 */
export function openCutout(source: MediaStreamTrack, segment: Segmenter, background: () => Background, onError: () => void): Redrawn {
  const draw = openBackdrop(segment);
  let slow = 0;

  return redraw(
    source,
    async (context, video, size) => {
      const before = performance.now();
      await draw(context, video, size, background());
      slow = performance.now() - before > SLOW_MS ? slow + 1 : 0;
      if (slow >= SLOW_IN_A_ROW) throw new Error('cutout: too slow');
    },
    onError,
  );
}
