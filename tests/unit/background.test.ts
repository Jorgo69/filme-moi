/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 21:00
 * @ Description: Vérifie le choix du fond : chargement, sons, échec et arrêt
 */
import { beforeEach, expect, it, vi } from 'vitest';
import { effectScope, ref, shallowRef } from 'vue';
import * as cutouts from '../../src/media/cutout';
import { useBackground } from '../../src/media/useBackground';
import { FakeStream, FakeTrack } from './fakes';

const openSegmenter = vi.hoisted(() => vi.fn());
vi.mock('../../src/media/segmenter', () => ({ openSegmenter }));

/** Faux flux qui prévient quand une piste arrive. */
class LiveStream extends FakeStream {
  private events = new EventTarget();
  addEventListener = (name: string, run: EventListener) => this.events.addEventListener(name, run);
  removeEventListener = (name: string, run: EventListener) => this.events.removeEventListener(name, run);
  arrive(track: FakeTrack): void {
    this.addTrack(track);
    this.events.dispatchEvent(Object.assign(new Event('addtrack'), { track }));
  }
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 5));
const picture = new FakeTrack('video');
const close = vi.fn();
let fail: () => void;

/** Prépare un direct avec image et son. */
function setup() {
  const live = new LiveStream([new FakeTrack('video'), new FakeTrack('audio')]);
  const stream = shallowRef<MediaStream | null>(live as unknown as MediaStream);
  const filming = ref(true);
  const scope = effectScope();
  const background = scope.run(() => useBackground({ stream, filming }))!;
  const tracks = () => background.shown.value?.getTracks() as unknown as FakeTrack[];
  return { live, stream, filming, scope, tracks, ...background };
}

beforeEach(() => {
  vi.stubGlobal('MediaStream', LiveStream);
  close.mockClear();
  openSegmenter.mockReset().mockResolvedValue(async () => undefined);
  vi.spyOn(cutouts, 'openCutout').mockReset().mockImplementation((_track, _segment, _background, onError) => {
    fail = onError;
    return { track: picture as never, close };
  });
});

// En premier : l'outil n'est encore chargé par aucun essai
it('goes back to the normal picture when the tool cannot load, then tries again', async () => {
  openSegmenter.mockRejectedValueOnce(new Error('offline'));
  const { shown, stream, background, failed, busy, choose, tracks } = setup();
  expect(openSegmenter).not.toHaveBeenCalled();
  choose({ kind: 'blur' });
  expect(busy.value).toBe(true);
  await settle();
  expect([shown.value === stream.value, background.value.kind, failed.value, busy.value]).toEqual([true, 'none', true, false]);
  choose({ kind: 'blur' });
  await settle();
  expect([tracks()[0] === picture, failed.value]).toEqual([true, false]);
});

it('replaces the picture and keeps the sound, even one that arrives later', async () => {
  const { live, choose, tracks } = setup();
  choose({ kind: 'blur' });
  await settle();
  expect(tracks()).toEqual([picture, live.getAudioTracks()[0]]);
  live.arrive(new FakeTrack('audio'));
  expect(tracks()).toHaveLength(3);
  // Changer de fond ne recommence pas la découpe : la vidéo en cours ne se coupe pas
  choose({ kind: 'color', color: '#ffffff' });
  await settle();
  expect(cutouts.openCutout).toHaveBeenCalledOnce();
});

it('gives the original stream back when it is turned off', async () => {
  const { shown, stream, choose } = setup();
  choose({ kind: 'blur' });
  await settle();
  choose({ kind: 'none' });
  expect([shown.value === stream.value, close.mock.calls.length]).toEqual([true, 1]);
});

it('stops with the camera or the link, even while loading', async () => {
  const { shown, stream, filming, choose } = setup();
  choose({ kind: 'blur' });
  stream.value = null;
  await settle();
  expect([shown.value, vi.mocked(cutouts.openCutout).mock.calls.length]).toEqual([null, 0]);
  stream.value = new LiveStream([new FakeTrack('video')]) as unknown as MediaStream;
  await settle();
  expect(cutouts.openCutout).toHaveBeenCalledOnce();
  filming.value = false;
  expect(close).toHaveBeenCalledOnce();
});

it('changes the background of a photo, or keeps the photo and says so', async () => {
  const image = {} as ImageBitmap;
  const drawn = {} as HTMLCanvasElement;
  const cut = vi.spyOn(cutouts, 'cutPhoto').mockResolvedValueOnce(drawn).mockRejectedValueOnce(new Error('lost'));
  const { forPhoto, choose, failed } = setup();
  expect(forPhoto()).toBeUndefined();
  choose({ kind: 'color', color: '#ffffff' });
  const replace = forPhoto()!;
  // Le fond du moment de la photo, même s'il change juste après
  choose({ kind: 'blur' });
  expect(await replace(image)).toBe(drawn);
  expect(cut.mock.calls[0]?.[2]).toEqual({ kind: 'color', color: '#ffffff' });
  expect([await replace(image), failed.value]).toEqual([image, true]);
});

it('shows the normal picture if the calculation breaks on the way', async () => {
  const { shown, stream, failed, choose } = setup();
  choose({ kind: 'blur' });
  await settle();
  fail();
  expect([shown.value === stream.value, failed.value]).toEqual([true, true]);
});
