/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 16:39
 * @ Description: Vérifie le choix du son, le micro de l'appareil qui affiche et le niveau
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { effectScope, ref } from 'vue';
import * as media from '../../src/media/media';
import { levelOf, useLevel } from '../../src/media/useLevel';
import { useOwnMic } from '../../src/media/useOwnMic';
import { SOUND_CHOICES, useSound } from '../../src/pages/useSound';
import { FakeStream, FakeTrack, fakeStream } from './fakes';

/** Crée une fausse piste son présentée comme une vraie. */
const audio = () => new FakeTrack('audio') as unknown as MediaStreamTrack & FakeTrack;

beforeEach(() => vi.stubGlobal('MediaStream', FakeStream));
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('useSound', () => {
  /** Deux micros simulés qui obéissent tout de suite. */
  function twoMics(here: boolean, there: boolean) {
    const [mine, theirs] = [ref(here), ref(there)];
    const setMine = vi.fn((on: boolean) => (mine.value = on));
    const askTheirs = vi.fn((on: boolean) => (theirs.value = on));
    return { ...useSound({ mine, theirs, setMine, askTheirs }), setMine, askTheirs };
  }

  it.each([[true, false, 'here'], [false, true, 'there'], [true, true, 'both'], [false, false, 'none']] as const)(
    'mine %s and theirs %s is %s',
    (here, there, expected) => expect(twoMics(here, there).choice.value).toBe(expected),
  );

  it('reaches every choice from every other one', () => {
    for (const from of SOUND_CHOICES) {
      for (const to of SOUND_CHOICES) {
        const mics = twoMics(from === 'here' || from === 'both', from === 'there' || from === 'both');
        mics.choose(to);
        expect(mics.choice.value).toBe(to);
      }
    }
  });

  it('touches only the microphone that must change', () => {
    const mics = twoMics(false, true);
    mics.choose('both');
    expect(mics.setMine).toHaveBeenCalledExactlyOnceWith(true);
    expect(mics.askTheirs).not.toHaveBeenCalled();
  });
});

describe('useOwnMic', () => {
  /** Prépare le micro et une piste qui s'ouvrira. */
  function ownMic() {
    const track = audio();
    const open = vi.spyOn(media, 'openMic').mockResolvedValue(track);
    const onChange = vi.fn();
    return { mic: effectScope().run(() => useOwnMic(onChange))!, track, open, onChange };
  }

  it('is closed until the person opens it', async () => {
    const { mic, open, onChange } = ownMic();
    expect(open).not.toHaveBeenCalled();
    await mic.set(true);
    expect([mic.on.value, onChange.mock.calls.length]).toEqual([true, 1]);
  });

  it('never opens from a distance before the person agrees', async () => {
    const { mic, open } = ownMic();
    mic.obey(true);
    expect([mic.asked.value, open.mock.calls.length]).toEqual([true, 0]);

    await mic.set(true);
    await mic.set(false);
    mic.obey(true);
    await vi.waitFor(() => expect(mic.on.value).toBe(true));
  });

  it('releases the microphone when closed', async () => {
    const { mic, track } = ownMic();
    await mic.set(true);
    mic.obey(false);
    expect([track.stopped, mic.on.value, mic.stream.value]).toEqual([true, false, null]);
  });

  it('asks again after the link is cut', async () => {
    const { mic, open } = ownMic();
    await mic.set(true);
    mic.reset();
    mic.obey(true);
    expect([mic.asked.value, open.mock.calls.length]).toEqual([true, 1]);
  });

  it('explains a refusal', async () => {
    const { mic, open } = ownMic();
    open.mockRejectedValue(new media.MediaError('denied'));
    await mic.set(true);
    expect([mic.on.value, mic.problem.value]).toEqual([false, 'denied']);
  });

  it('closes a microphone that opens too late', async () => {
    const { mic, track, onChange } = ownMic();
    const pending = mic.set(true);
    mic.reset();
    await pending;
    expect([track.stopped, mic.on.value, onChange.mock.calls.length]).toEqual([true, false, 0]);
  });

  it('notices when the system takes the microphone back', async () => {
    const { mic, track } = ownMic();
    await mic.set(true);
    track.dispatchEvent(new Event('ended'));
    expect(mic.on.value).toBe(false);
  });
});

describe('level', () => {
  it('goes from silence to loud without passing 1', () => {
    expect(levelOf(new Float32Array(8))).toBe(0);
    expect(levelOf(new Float32Array(8).fill(0.1))).toBeCloseTo(0.5);
    expect(levelOf(new Float32Array(8).fill(1))).toBe(1);
  });

  it('measures an open microphone and frees everything after', () => {
    vi.useFakeTimers();
    const close = vi.fn();
    vi.stubGlobal('AudioContext', class {
      state = 'running';
      close = close;
      createAnalyser = () => ({ fftSize: 4, getFloatTimeDomainData: (samples: Float32Array) => samples.fill(0.1) });
      createMediaStreamSource = () => ({ connect: () => {} });
    });
    const stream = Object.assign(fakeStream(), { addEventListener: vi.fn(), removeEventListener: vi.fn() });
    const scope = effectScope();
    const level = scope.run(() => useLevel(ref(stream) as never, ref(true)))!;
    vi.advanceTimersByTime(100);
    expect(level.value).toBeCloseTo(0.5);
    scope.stop();
    expect([close.mock.calls.length, level.value]).toEqual([1, 0]);
  });
});
