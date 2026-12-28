/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 20:55
 * @ Description: Vérifie les réglages de l'image : partage, zoom de la caméra et dessin
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { effectScope, nextTick, ref } from 'vue';
import type { Message } from '../../src/link/messages';
import { zoomCamera } from '../../src/media/lens';
import { isNeutral, lookStyle, NEUTRAL, paint } from '../../src/media/look';
import { adjustPhoto } from '../../src/media/photo';
import { useLens } from '../../src/media/useLens';
import { usePicture } from '../../src/pages/usePicture';

type PictureMessage = Extract<Message, { type: 'picture' }>;
afterEach(() => vi.useRealTimers());

/** Fausse caméra, avec ou sans zoom. */
function camera(range?: { min: number; max: number }, start = range?.min) {
  let zoom = start;
  const applyConstraints = vi.fn(async (wanted: { width?: unknown; advanced: { zoom: number }[] }) => {
    // Comme Chrome : le zoom ne se mélange pas avec la taille
    if (wanted.width) throw new Error('mixed');
    zoom = wanted.advanced[0]!.zoom;
  });
  const track = {
    getCapabilities: () => (range ? { zoom: range } : {}),
    getSettings: () => (zoom === undefined ? {} : { zoom }),
    getConstraints: () => ({ width: { ideal: 1280 } }),
    applyConstraints,
  };
  return { track: track as unknown as MediaStreamTrack, applyConstraints };
}

describe('usePicture', () => {
  it('keeps both devices equal', () => {
    const sent: Message[] = [];
    const [viewer, source] = [usePicture('viewer', (message) => sent.push(message)), usePicture('source', () => undefined)];
    viewer.sync();
    expect(sent).toEqual([]);
    viewer.update({ zoom: 2 });
    source.receive(sent[0] as PictureMessage);
    expect(source.picture.value).toEqual({ brightness: 1, contrast: 1, zoom: 2, version: 1 });
    // Un message en retard ne revient pas en arrière
    source.update({ brightness: 1.4 });
    source.receive(sent[0] as PictureMessage);
    expect(source.picture.value.brightness).toBe(1.4);
    source.reset();
    expect(isNeutral(source.look.value)).toBe(true);
  });

  it('leaves to the screen only what the camera did not do', () => {
    const { look, update, setLens } = usePicture('viewer', () => undefined);
    update({ zoom: 3 });
    setLens(2);
    expect(look.value.zoom).toBe(1.5);
    setLens(4);
    expect(look.value.zoom).toBe(1);
  });
});

describe('zoomCamera', () => {
  it('does what the camera can, whatever its unit', async () => {
    expect(await zoomCamera(camera({ min: 1, max: 8 }).track, 2)).toBe(2);
    expect(await zoomCamera(camera({ min: 100, max: 300 }).track, 4)).toBe(3);
    // Un grand angle descend sous 1 : on part du zoom d'ouverture
    expect(await zoomCamera(camera({ min: 0.5, max: 8 }, 1).track, 2)).toBe(2);
  });

  it('comes back to the start, and leaves a camera at rest', async () => {
    const { track, applyConstraints } = camera({ min: 1, max: 8 });
    expect(await zoomCamera(track, 1)).toBe(1);
    expect(applyConstraints).not.toHaveBeenCalled();
    await zoomCamera(track, 3);
    expect(await zoomCamera(track, 1)).toBe(1);
  });

  it('says 1 for a camera without zoom', async () => {
    expect(await zoomCamera(camera().track, 2)).toBe(1);
  });
});

it('waits for the finger to stop, then follows the last wish', async () => {
  vi.useFakeTimers();
  const { track, applyConstraints } = camera({ min: 1, max: 8 });
  const wanted = ref(1);
  const onZoom = vi.fn();
  const scope = effectScope();
  scope.run(() => useLens({ camera: () => track, wanted: () => wanted.value, onZoom }));
  for (const zoom of [1.5, 2, 2.5]) {
    wanted.value = zoom;
    await nextTick();
  }
  await vi.advanceTimersByTimeAsync(300);
  expect(onZoom.mock.calls).toEqual([[2.5]]);
  // Deux appels : avec la taille (refusé), puis le zoom seul
  expect(applyConstraints).toHaveBeenCalledTimes(2);
  wanted.value = 1;
  await nextTick();
  scope.stop();
  await vi.advanceTimersByTimeAsync(300);
  expect(onZoom).toHaveBeenCalledOnce();
});

describe('look', () => {
  it('writes the screen style, mirrored or not', () => {
    expect(lookStyle(NEUTRAL)).toEqual({ filter: 'none', transform: 'none' });
    expect(lookStyle({ brightness: 1.2, contrast: 0.8, zoom: 2 }, true)).toEqual({ filter: 'brightness(1.2) contrast(0.8)', transform: 'scale(-2, 2)' });
  });

  it('draws the middle of the picture, and resizes only when needed', () => {
    const drawImage = vi.fn();
    const canvas = { width: 0, height: 0 };
    const context = { canvas, drawImage, fillRect: vi.fn() } as unknown as CanvasRenderingContext2D;
    paint(context, {} as CanvasImageSource, [200, 100], { ...NEUTRAL, zoom: 2 });
    expect([canvas, drawImage.mock.calls[0]!.slice(1)]).toEqual([{ width: 200, height: 100 }, [50, 25, 100, 50, 0, 0, 200, 100]]);
    expect(context.fillRect).not.toHaveBeenCalled();
  });

  it('keeps the original photo when nothing changes or when it fails', async () => {
    const photo = new Blob(['x']);
    expect(await adjustPhoto(photo, NEUTRAL)).toBe(photo);
    vi.stubGlobal('createImageBitmap', async () => Promise.reject(new Error('no')));
    expect(await adjustPhoto(photo, { ...NEUTRAL, zoom: 2 })).toBe(photo);
    vi.unstubAllGlobals();
  });
});
