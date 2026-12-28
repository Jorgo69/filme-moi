/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 20:45
 * @ Description: Luminosité, contraste et zoom : à l'écran et dans un fichier, avec le même résultat
 */

/** L'apparence de l'image. 1 = inchangé pour chaque valeur. */
export interface Look {
  brightness: number;
  contrast: number;
  zoom: number;
}

export const NEUTRAL: Look = { brightness: 1, contrast: 1, zoom: 1 };

/** @returns true si l'image reste telle quelle */
export const isNeutral = (look: Look): boolean => look.brightness === 1 && look.contrast === 1 && look.zoom === 1;

/**
 * Pour l'écran : la carte graphique s'en charge, sans ralentir.
 * @param look - l'apparence voulue
 * @param mirrored - true pour l'aperçu en miroir
 * @returns le style de la balise vidéo
 */
export function lookStyle(look: Look, mirrored = false): Record<string, string> {
  return {
    filter: look.brightness === 1 && look.contrast === 1 ? 'none' : `brightness(${look.brightness}) contrast(${look.contrast})`,
    transform: look.zoom === 1 && !mirrored ? 'none' : `scale(${mirrored ? -look.zoom : look.zoom}, ${look.zoom})`,
  };
}

/**
 * Couvre l'image d'un gris, avec un mode de mélange.
 * @param mode - le mélange du navigateur
 * @param gray - de 0 (noir) à 1 (blanc)
 * @param alpha - la force du gris
 */
function cover(context: CanvasRenderingContext2D, mode: GlobalCompositeOperation, gray: number, alpha = 1): void {
  const value = Math.round(gray * 255);
  context.globalCompositeOperation = mode;
  context.fillStyle = `rgb(${value} ${value} ${value} / ${alpha})`;
  context.fillRect(0, 0, context.canvas.width, context.canvas.height);
}

/**
 * Pour un fichier : dessine l'image avec son apparence. Le dessin prend la taille de l'image.
 * Des mélanges plutôt que « context.filter », que Safari ne connaît pas. Le calcul est le même.
 * @param context - le dessin à remplir
 * @param image - la vidéo ou la photo
 * @param size - sa largeur et sa hauteur
 * @param look - l'apparence voulue
 */
export function paint(context: CanvasRenderingContext2D, image: CanvasImageSource, [width, height]: [number, number], look: Look): void {
  const { canvas } = context;
  // Changer la taille efface le dessin : seulement si le téléphone a tourné
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;

  // Le zoom garde le milieu de l'image
  const [w, h] = [width / look.zoom, height / look.zoom];
  context.globalCompositeOperation = 'copy';
  context.drawImage(image, (width - w) / 2, (height - h) / 2, w, h, 0, 0, width, height);

  const { brightness, contrast } = look;
  // « multiply » multiplie par le gris ; « color-dodge » divise par (1 - gris)
  if (brightness < 1) cover(context, 'multiply', brightness);
  if (brightness > 1) cover(context, 'color-dodge', 1 - 1 / brightness);
  // Moins de contraste : tout se rapproche du gris moyen
  if (contrast < 1) cover(context, 'source-over', 0.5, 1 - contrast);
  if (contrast > 1) {
    // Assombrit le bas puis éclaircit le haut : les deux ensemble donnent (image - 0,5) × contraste + 0,5
    cover(context, 'color-burn', (contrast + 1) / (2 * contrast));
    cover(context, 'color-dodge', 1 - 2 / (contrast + 1));
  }
  context.globalCompositeOperation = 'source-over';
}
