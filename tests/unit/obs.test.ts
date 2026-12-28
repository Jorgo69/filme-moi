/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 18:41
 * @ Description: Vérifie le lien OBS : secret à part, regarder seulement, nouvel essai
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { effectScope, nextTick, ref, shallowRef } from 'vue';
import { readInvite } from '../../src/link/invite';
import type { LinkEvents } from '../../src/link/link';
import type { Camera } from '../../src/link/messages';
import { useObs } from '../../src/pages/useObs';
import { useObsOutput } from '../../src/pages/useObsOutput';
import { type Look, NEUTRAL } from '../../src/media/look';
import { fakeStream } from './fakes';

/** Une liaison ouverte par le code testé. */
interface Opened {
  invite: { room: string; secret: string };
  events: LinkEvents;
  link: Record<'send' | 'sendStream' | 'removeStream' | 'close', ReturnType<typeof vi.fn>>;
}
const opened = vi.hoisted(() => [] as Opened[]);
vi.mock('../../src/link/link', () => ({
  openLink: (invite: Opened['invite'], events: LinkEvents) => {
    const spy = () => vi.fn(async () => {});
    const link = { send: spy(), sendStream: spy(), removeStream: vi.fn(), close: spy() };
    opened.push({ invite, events, link });
    return link;
  },
}));

const KEY = 'filme-moi:obs';
const last = (): Opened => opened.at(-1)!;
/** Un faux flux qui accepte les évènements, comme un vrai. */
const stream = () => Object.assign(new EventTarget(), fakeStream()) as unknown as MediaStream;

/** Prépare l'appareil qui affiche. */
function setup() {
  const input = { stream: shallowRef<MediaStream | null>(null), own: shallowRef<MediaStream | null>(null), camera: ref<Camera>('user'), look: shallowRef<Look>(NEUTRAL) };
  const scope = effectScope();
  return { ...input, scope, obs: scope.run(() => useObs(input))! };
}

beforeEach(() => {
  opened.length = 0;
  localStorage.clear();
});
afterEach(() => vi.useRealTimers());

describe('useObs', () => {
  it('creates, stores and opens nothing until someone asks', async () => {
    const { stream: input, obs } = setup();
    input.value = stream();
    await nextTick();
    expect([opened.length, localStorage.length, obs.ready.value]).toEqual([0, 0, false]);
  });

  it('gives the same link next time, with its own secret', async () => {
    const first = setup().obs.url();
    const again = setup();
    again.stream.value = stream();
    await nextTick();
    expect(again.obs.url()).toBe(first);
    expect(readInvite(new URL(first).hash, 'obs')).toEqual(last().invite);
  });

  it('ignores a damaged stored link', () => {
    localStorage.setItem(KEY, 'hack');
    expect(setup().obs.ready.value).toBe(false);
  });

  it('works without storage', () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('no', 'SecurityError');
    });
    const { obs } = setup();
    expect(obs.url()).toBe(obs.url());
    vi.restoreAllMocks();
  });

  it('sends the state first, then the picture and both sounds', async () => {
    const { stream: input, own, camera, obs } = setup();
    obs.url();
    input.value = stream();
    await nextTick();
    expect(last().link.sendStream).not.toHaveBeenCalled();
    last().events.onJoin();
    expect(obs.connected.value).toBe(true);
    expect(last().link.sendStream).toHaveBeenCalledWith(input.value);

    const mic = (own.value = stream());
    camera.value = 'off';
    await nextTick();
    expect(last().link.sendStream).toHaveBeenCalledWith(mic);
    expect(last().link.send).toHaveBeenCalledWith(expect.objectContaining({ type: 'state', camera: 'off' }));
    own.value = null;
    await nextTick();
    expect(last().link.removeStream).toHaveBeenCalledWith(mic);
  });

  it('sends the picture settings without touching the streams', async () => {
    const { stream: input, look, obs } = setup();
    obs.url();
    input.value = stream();
    await nextTick();
    last().events.onJoin();
    last().link.sendStream.mockClear();
    look.value = { brightness: 1.2, contrast: 1, zoom: 2 };
    await nextTick();
    expect(last().link.send).toHaveBeenLastCalledWith({ type: 'picture', brightness: 1.2, contrast: 1, zoom: 2, version: 0 });
    expect(last().link.sendStream).not.toHaveBeenCalled();
  });

  it('follows a track added to the same stream', async () => {
    const { stream: input, obs } = setup();
    obs.url();
    input.value = stream();
    await nextTick();
    last().events.onJoin();
    last().link.sendStream.mockClear();
    input.value.dispatchEvent(new Event('addtrack'));
    expect(last().link.sendStream).toHaveBeenCalledOnce();
  });

  it('keeps the link but empties the picture when filming stops', async () => {
    const { stream: input, obs } = setup();
    obs.url();
    const before = (input.value = stream());
    await nextTick();
    last().events.onJoin();
    input.value = null;
    await nextTick();
    expect(last().link.removeStream).toHaveBeenCalledWith(before);
    expect(last().link.send).toHaveBeenCalledWith({ type: 'idle' });
    expect(last().link.close).not.toHaveBeenCalled();
  });

  it('cuts the old link when a new one is made, and erases it on demand', async () => {
    const { stream: input, obs } = setup();
    const old = obs.url();
    input.value = stream();
    await nextTick();
    const { link } = last();
    obs.renew();
    expect(link.close).toHaveBeenCalledOnce();
    expect(obs.url()).not.toBe(old);
    expect(opened).toHaveLength(2);
    obs.forget();
    expect([last().link.close.mock.calls.length, localStorage.getItem(KEY), obs.ready.value]).toEqual([1, null, false]);
  });

  it('tries again after a problem, but not once closed', async () => {
    vi.useFakeTimers();
    const { stream: input, obs, scope } = setup();
    obs.url();
    input.value = stream();
    await nextTick();
    last().events.onProblem('full');
    last().events.onProblem('full');
    expect(obs.problem.value).toBe('full');
    vi.advanceTimersByTime(5000);
    expect(opened).toHaveLength(2);
    last().events.onJoin();
    expect(obs.problem.value).toBe(null);
    last().events.onProblem('offline');
    scope.stop();
    vi.advanceTimersByTime(20_000);
    expect(opened).toHaveLength(2);
  });
});

describe('useObsOutput', () => {
  const invite = { room: 'r'.repeat(16), secret: 's'.repeat(32) };

  it('shows the picture only while a camera films', () => {
    const output = effectScope().run(() => useObsOutput(invite))!;
    const one = stream();
    last().events.onStream?.(one);
    last().events.onStream?.(one);
    expect([output.streams.value.length, output.filming.value]).toEqual([1, false]);
    last().events.onMessage({ type: 'state', camera: 'user', mic: true, canFlip: false });
    expect(output.filming.value).toBe(true);
    last().events.onMessage({ type: 'state', camera: 'off', mic: true, canFlip: false });
    expect([output.streams.value.length, output.filming.value]).toEqual([1, false]);
    last().events.onMessage({ type: 'idle' });
    expect(output.streams.value).toEqual([]);
  });

  it('drops a stream once its tracks are gone', () => {
    const output = effectScope().run(() => useObsOutput(invite))!;
    const mic = stream();
    last().events.onStream?.(mic);
    for (const track of mic.getTracks()) mic.removeTrack(track);
    mic.dispatchEvent(new Event('removetrack'));
    expect(output.streams.value).toEqual([]);
  });

  it('never sends anything', () => {
    effectScope().run(() => useObsOutput(invite));
    last().events.onJoin();
    expect([last().link.send.mock.calls, last().link.sendStream.mock.calls]).toEqual([[], []]);
  });
});
