/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 16:50
 * @ Description: Vérifie l'enregistrement : morceaux, refus, erreurs, mémoire
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { effectScope, ref, shallowRef } from 'vue';
import { clock, fileName, pickFormat } from '../../src/media/recording';
import { useClock } from '../../src/media/useClock';
import { useRecorder } from '../../src/media/useRecorder';
import { useTakes } from '../../src/media/useTakes';
import { type Look, NEUTRAL } from '../../src/media/look';
import * as painters from '../../src/media/painter';
import { FakeTrack } from './fakes';

/** Faux flux qui peut aussi prévenir d'une nouvelle piste. */
class LiveStream extends EventTarget {
  constructor(readonly tracks: FakeTrack[]) {
    super();
  }
  getVideoTracks = () => this.tracks.filter((track) => track.kind === 'video');
  getAudioTracks = () => this.tracks.filter((track) => track.kind === 'audio');
}

/** Faux enregistreur : donne un morceau de données à l'arrêt. */
class FakeRecorder extends EventTarget {
  static all: FakeRecorder[] = [];
  static isTypeSupported = (type: string): boolean => type === 'video/mp4' || type === 'audio/webm';
  state = 'inactive';
  constructor(readonly stream: LiveStream, readonly options: { mimeType: string }) {
    super();
    FakeRecorder.all.push(this);
  }
  start = () => void (this.state = 'recording');
  stop = () => {
    this.state = 'inactive';
    this.dispatchEvent(Object.assign(new Event('dataavailable'), { data: new Blob(['abc']) }));
    this.dispatchEvent(new Event('stop'));
  };
}

let allowed = true;
const scopes: ReturnType<typeof effectScope>[] = [];
const connect = vi.fn();
const silence = vi.fn();
const live = (...kinds: ('video' | 'audio')[]) => new LiveStream(kinds.map((kind) => new FakeTrack(kind)));

beforeEach(() => {
  allowed = true;
  FakeRecorder.all = [];
  connect.mockClear();
  silence.mockClear();
  vi.useFakeTimers();
  vi.stubGlobal('MediaStream', LiveStream);
  vi.stubGlobal('MediaRecorder', FakeRecorder);
  vi.stubGlobal('AudioContext', class {
    state = 'suspended';
    // Bloqué, le navigateur ne répond jamais
    resume = () => (allowed ? Promise.resolve(void (this.state = 'running')) : new Promise(() => {}));
    close = async () => {};
    createMediaStreamDestination = () => ({ stream: live('audio') });
    createConstantSource = () => ({ offset: { value: 1 }, connect: silence, start: silence });
    createMediaStreamSource = (stream: unknown) => ({ connect: () => connect(stream), disconnect: () => {} });
  });
});
afterEach(() => {
  for (const scope of scopes.splice(0)) scope.stop();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

/** Prépare un enregistreur branché sur un direct. */
function setup(stream: LiveStream | null = live('video', 'audio')) {
  const input = { stream: shallowRef(stream), own: shallowRef<LiveStream | null>(null), filming: ref(true), look: shallowRef<Look>(NEUTRAL) };
  const scope = effectScope();
  scopes.push(scope);
  return scope.run(() => {
    const takes = useTakes((): boolean => recorder.recording.value);
    const recorder = useRecorder({ ...input, onFile: takes.add } as never);
    return { ...input, recorder, takes };
  })!;
}
/** Laisse Vue et les promesses finir. */
const settle = () => vi.advanceTimersByTimeAsync(1000);

describe('recording tools', () => {
  it('picks a format that exists', () => {
    expect([pickFormat(true), pickFormat(false)]).toEqual(['video/mp4', 'audio/webm']);
    vi.stubGlobal('MediaRecorder', undefined);
    expect(pickFormat(true)).toBeNull();
  });

  it('names files by date and kind', () => {
    const date = new Date(2026, 0, 2, 3, 4, 5);
    expect(fileName(date, 'video/mp4;codecs=vp9')).toBe('filme-moi 2026-01-02 03h04m05.mp4');
    expect(fileName(date, 'audio/mp4')).toMatch(/\.m4a$/);
    expect(fileName(date, 'image/jpeg')).toMatch(/\.jpg$/);
    expect(fileName(date, 'audio/webm')).toMatch(/\.webm$/);
  });

  it('writes durations like a camera', () => {
    expect([clock(0), clock(67.9), clock(3723)]).toEqual(['0:00', '1:07', '1:02:03']);
  });

  it('counts from the start', async () => {
    const start = ref<number | null>(null);
    const time = effectScope().run(() => useClock(start))!;
    expect(time.value).toBeNull();
    start.value = Date.now();
    await vi.advanceTimersByTimeAsync(2000);
    expect(time.value).toBe('0:02');
  });
});

describe('useRecorder', () => {
  it('records picture and sound, then keeps the file', async () => {
    const { recorder, takes } = setup();
    await recorder.start();
    expect(recorder.recording.value).toBe(true);
    expect(FakeRecorder.all[0]!.stream.tracks.map((track) => track.kind)).toEqual(['video', 'audio']);
    vi.advanceTimersByTime(3000);
    recorder.stop();
    expect(takes.list.value).toMatchObject([{ kind: 'video', seconds: 3, bytes: 3, saved: false }]);
    expect(recorder.problem.value).toBeNull();
  });

  it('gives a sound track even without any microphone', async () => {
    // Sans ce silence, le navigateur attend le son et la vidéo ne commence qu'à la fin
    await setup(live('video')).recorder.start();
    expect([connect.mock.calls.length, silence.mock.calls.length]).toEqual([0, 2]);
  });

  it('does nothing without a live stream, and never records twice', async () => {
    const nothing = setup(null).recorder;
    await nothing.start();
    expect(nothing.recording.value).toBe(false);
    const { recorder } = setup();
    await Promise.all([recorder.start(), recorder.start()]);
    expect(FakeRecorder.all).toHaveLength(1);
  });

  it('asks for a press when the browser blocks the sound', async () => {
    allowed = false;
    const { recorder } = setup();
    void recorder.start();
    await settle();
    expect([recorder.recording.value, recorder.asked.value]).toEqual([false, true]);
    allowed = true;
    await recorder.start();
    expect([recorder.recording.value, recorder.asked.value]).toEqual([true, false]);
  });

  it('mixes a microphone opened on the way, without a new file', async () => {
    const { recorder, own } = setup();
    await recorder.start();
    connect.mockClear();
    own.value = live('audio');
    await settle();
    expect([connect.mock.calls.length, FakeRecorder.all.length]).toEqual([2, 1]);
  });

  it('starts another file when the camera goes off and comes back', async () => {
    const { recorder, filming, takes } = setup();
    await recorder.start();
    const start = recorder.startedAt.value;
    filming.value = false;
    await settle();
    filming.value = true;
    await settle();
    recorder.stop();
    expect(takes.list.value.map((take) => take.kind)).toEqual(['video', 'audio', 'video']);
    expect([start !== null, recorder.recording.value]).toEqual([true, false]);
  });

  it('follows a picture that arrives after the sound', async () => {
    const { recorder, stream, takes } = setup(live('audio'));
    await recorder.start();
    stream.value!.tracks.push(new FakeTrack('video'));
    stream.value!.dispatchEvent(new Event('addtrack'));
    recorder.stop();
    expect(takes.list.value.map((take) => take.kind)).toEqual(['audio', 'video']);
  });

  it('keeps the file when the link is cut', async () => {
    const { recorder, stream, takes } = setup();
    await recorder.start();
    stream.value = null;
    await settle();
    expect([recorder.recording.value, takes.list.value.length]).toEqual([false, 1]);
  });

  it('keeps the beginning and says so when the browser cuts', async () => {
    const { recorder, takes } = setup();
    await recorder.start();
    FakeRecorder.all[0]!.stop();
    expect([recorder.recording.value, takes.list.value.length, recorder.problem.value]).toEqual([false, 1, 'failed']);
  });

  it('redraws the picture only once it is adjusted, then keeps one file', async () => {
    const painted = new FakeTrack('video');
    const close = vi.fn();
    const open = vi.spyOn(painters, 'openPainter').mockReturnValue({ track: painted as never, close });
    const { recorder, look, takes } = setup();
    await recorder.start();
    expect(open).not.toHaveBeenCalled();
    for (const zoom of [2, 3, 1]) {
      look.value = { ...NEUTRAL, zoom };
      await settle();
    }
    // Un fichier avant le réglage, un après ; revenir à la normale n'en crée pas un troisième
    expect([FakeRecorder.all.length, open.mock.calls.length]).toEqual([2, 1]);
    expect(FakeRecorder.all[1]!.stream.tracks[0]).toBe(painted);
    recorder.stop();
    expect([takes.list.value.length, close.mock.calls.length]).toEqual([2, 1]);
    // Le suivant repart de l'image d'origine
    await recorder.start();
    expect(open).toHaveBeenCalledOnce();
  });

  it('explains a browser that cannot record', async () => {
    vi.stubGlobal('MediaRecorder', undefined);
    const { recorder } = setup();
    await recorder.start();
    expect(recorder.problem.value).toBe('unsupported');
  });

  it('warns before losing a file, and frees the memory', async () => {
    const free = vi.spyOn(URL, 'revokeObjectURL');
    const { recorder, takes } = setup();
    const leaving = () => !window.dispatchEvent(new Event('beforeunload', { cancelable: true }));
    expect(leaving()).toBe(false);
    await recorder.start();
    expect(leaving()).toBe(true);
    recorder.stop();
    expect(leaving()).toBe(true);
    const [take] = takes.list.value;
    takes.markSaved(take!.id);
    expect(leaving()).toBe(false);
    takes.remove(take!.id);
    expect([takes.list.value.length, free.mock.calls.length]).toEqual([0, 1]);
  });
});
