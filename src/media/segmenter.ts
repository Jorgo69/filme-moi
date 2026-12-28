/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 20:45
 * @ Description: Charge l'outil qui sépare la personne du fond (MediaPipe, de Google)
 */
// Chargé seulement si quelqu'un active le fond : environ 6 Mo. Tout vient de ce site, rien n'est envoyé ailleurs
import type { SelfieSegmentation } from '@mediapipe/selfie_segmentation';
import script from '@mediapipe/selfie_segmentation/selfie_segmentation.js?url&no-inline';
import graph from '@mediapipe/selfie_segmentation/selfie_segmentation.binarypb?url&no-inline';
import square from '@mediapipe/selfie_segmentation/selfie_segmentation.tflite?url&no-inline';
import wide from '@mediapipe/selfie_segmentation/selfie_segmentation_landscape.tflite?url&no-inline';
import data from '@mediapipe/selfie_segmentation/selfie_segmentation_solution_simd_wasm_bin.data?url&no-inline';
import fastLoader from '@mediapipe/selfie_segmentation/selfie_segmentation_solution_simd_wasm_bin.js?url&no-inline';
import fast from '@mediapipe/selfie_segmentation/selfie_segmentation_solution_simd_wasm_bin.wasm?url&no-inline';
import slowLoader from '@mediapipe/selfie_segmentation/selfie_segmentation_solution_wasm_bin.js?url&no-inline';
import slow from '@mediapipe/selfie_segmentation/selfie_segmentation_solution_wasm_bin.wasm?url&no-inline';

// L'outil demande ses fichiers par leur nom d'origine
const FILES: Record<string, string> = {
  'selfie_segmentation.binarypb': graph,
  'selfie_segmentation.tflite': square,
  'selfie_segmentation_landscape.tflite': wide,
  'selfie_segmentation_solution_simd_wasm_bin.data': data,
  'selfie_segmentation_solution_simd_wasm_bin.js': fastLoader,
  'selfie_segmentation_solution_simd_wasm_bin.wasm': fast,
  // Vieux ordis
  'selfie_segmentation_solution_wasm_bin.js': slowLoader,
  'selfie_segmentation_solution_wasm_bin.wasm': slow,
};

/**
 * Cherche la personne dans une image.
 * `use` reçoit sa silhouette, opaque sur elle et transparente ailleurs. Elle n'est valable que pendant cet appel.
 */
export type Segmenter = (image: HTMLCanvasElement, use: (mask: CanvasImageSource) => void) => Promise<void>;

/** Ajoute le script de l'outil à la page. Il n'est pas écrit comme un module, on ne peut pas l'importer. */
function addScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    const tag = document.createElement('script');
    tag.src = script;
    tag.onload = () => resolve();
    tag.onerror = () => reject(new Error('segmenter: script'));
    document.head.append(tag);
  });
}

/**
 * Prépare l'outil.
 * @returns de quoi découper une image après l'autre
 * @throws Error si un fichier ne se charge pas ou si l'ordi ne le permet pas
 */
export async function openSegmenter(): Promise<Segmenter> {
  await addScript();
  const { SelfieSegmentation: Tool } = window as unknown as { SelfieSegmentation: typeof SelfieSegmentation };
  const tool = new Tool({ locateFile: (name) => FILES[name] ?? name });
  let mask: CanvasImageSource | null = null;
  let wasLandscape = true;
  tool.onResults((results) => void (mask = results.segmentationMask));
  tool.setOptions({ modelSelection: 1 });
  await tool.initialize();

  /** Découpe une image. */
  const cut: Segmenter = async (image, use) => {
    const landscape = image.width >= image.height;
    // Un modèle pour l'image large, un autre pour le téléphone debout
    if (landscape !== wasLandscape) {
      wasLandscape = landscape;
      tool.setOptions({ modelSelection: landscape ? 1 : 0 });
    }
    await tool.send({ image });
    if (mask) use(mask);
  };

  // Un seul outil pour le direct et les photos : chacun attend que l'autre ait fini avec la silhouette
  let last: Promise<void> = Promise.resolve();
  return (image, use) => {
    const mine = last.then(() => cut(image, use));
    last = mine.catch(() => undefined);
    return mine;
  };
}
