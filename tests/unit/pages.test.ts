/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 15:08
 * @ Description: Vérifie la logique des deux appareils, sans vraie caméra ni réseau
 * @ Modified by: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Modified time: Lundi 28 Décembre 2026 16:24
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { effectScope } from 'vue';
import type { LinkEvents } from '../../src/link/link';
import type { Camera } from '../../src/link/messages';
import * as media from '../../src/media/media';
import * as photos from '../../src/media/photo';
import { useSource } from '../../src/pages/useSource';
import { useViewer } from '../../src/pages/useViewer';
import { FakeStream, FakeTrack, fakeStream } from './fakes';

const mocks = vi.hoisted(() => ({
  link: {
    send: vi.fn(async (_message: unknown) => {}),
    sendPhoto: vi.fn(async (_photo: unknown) => {}),
    sendStream: vi.fn(async () => {}),
    removeStream: vi.fn(async () => {}),
    replaceTrack: vi.fn(async () => {}),
    close: vi.fn(async () => {}),
  },
  events: { current: null as LinkEvents | null },
}));
vi.mock('../../src/link/link', () => ({
  openLink: (_invite: unknown, events: LinkEvents) => {
    mocks.events.current = events;
    return mocks.link;
  },
}));
vi.stubGlobal('__LAN_ORIGIN__', null);

const invite = { room: 'r'.repeat(16), secret: 's'.repeat(32) };
/** Raccourci : les réactions données par la page à la liaison. */
const events = (): LinkEvents => mocks.events.current!;
/** Crée une fausse piste présentée comme une vraie. */
const track = (kind: 'video' | 'audio') => new FakeTrack(kind) as unknown as MediaStreamTrack & FakeTrack;
/** Laisse finir les changements lancés par un message reçu. */
const settle = () => new Promise((resolve) => setTimeout(resolve));

beforeEach(() => {
  vi.restoreAllMocks();
  for (const spy of Object.values(mocks.link)) spy.mockReset().mockResolvedValue(undefined);
});

describe('useViewer', () => {
  it('goes from waiting to live, then back when the other device leaves', () => {
    const viewer = effectScope().run(useViewer)!;
    expect(viewer.status.value).toBe('waiting');
    events().onJoin();
    expect(viewer.status.value).toBe('linked');
    events().onStream?.(fakeStream());
    expect(viewer.status.value).toBe('live');
    events().onLeave();
    expect([viewer.status.value, viewer.stream.value]).toEqual(['waiting', null]);
  });

  it('asks for the opposite of what the other device reports', () => {
    const viewer = effectScope().run(useViewer)!;
    events().onMessage({ type: 'state', camera: 'environment', mic: false, canFlip: true });
    mocks.link.send.mockClear();
    viewer.flip();
    viewer.choose('there');
    viewer.toggleCamera();
    viewer.stop();
    expect(mocks.link.send.mock.calls.flat()).toEqual([
      { type: 'camera', to: 'user' },
      { type: 'mic', on: true },
      { type: 'camera', to: 'off' },
      { type: 'stop' },
    ]);
  });

  it('asks for a photo, and keeps only a real one', () => {
    const viewer = effectScope().run(useViewer)!;
    viewer.takePhoto();
    expect(mocks.link.send).toHaveBeenLastCalledWith({ type: 'photo' });
    events().onPhoto?.(new Uint8Array([1, 2, 3]));
    expect([viewer.photoCount.value, viewer.takes.list.value.length]).toEqual([0, 0]);
    events().onPhoto?.(new Uint8Array([0xff, 0xd8, 0xff, 0]));
    expect([viewer.photoCount.value, viewer.takes.list.value]).toMatchObject([1, [{ kind: 'photo', seconds: null, bytes: 4 }]]);
  });

  it('stays connected when the other device pauses', () => {
    const viewer = effectScope().run(useViewer)!;
    events().onJoin();
    events().onStream?.(fakeStream());
    events().onMessage({ type: 'idle' });
    expect([viewer.status.value, viewer.stream.value]).toEqual(['linked', null]);
  });

  it('only shows a request for its own microphone', () => {
    const open = vi.spyOn(media, 'openMic');
    const viewer = effectScope().run(useViewer)!;
    events().onMessage({ type: 'mic', on: true });
    expect([viewer.own.asked.value, open.mock.calls.length]).toEqual([true, 0]);
  });

  it('tells the other device about its microphone, and closes it when alone', async () => {
    const mine = track('audio');
    vi.stubGlobal('MediaStream', FakeStream);
    vi.spyOn(media, 'openMic').mockResolvedValue(mine);
    const viewer = effectScope().run(useViewer)!;
    events().onJoin();
    expect(mocks.link.send).toHaveBeenLastCalledWith({ type: 'viewer', mic: false, recordedMs: null, recordAsked: false });
    viewer.choose('both');
    await settle();
    expect(mocks.link.send).toHaveBeenLastCalledWith({ type: 'viewer', mic: true, recordedMs: null, recordAsked: false });
    expect(viewer.choice.value).toBe('both');
    events().onLeave();
    expect(mine.stopped).toBe(true);
  });

  it('closes the link with the page', () => {
    const scope = effectScope();
    scope.run(useViewer);
    scope.stop();
    expect(mocks.link.close).toHaveBeenCalledOnce();
  });
});

describe('useSource', () => {
  /** Démarre un appareil relié à l'autre. */
  async function live(camera: Camera = 'user', withMic = true) {
    const tracks = [...(camera === 'off' ? [] : [track('video')]), ...(withMic ? [track('audio')] : [])];
    const stream = new FakeStream(tracks) as unknown as MediaStream & FakeStream;
    vi.spyOn(media, 'openMedia').mockResolvedValue(stream);
    const source = effectScope().run(() => useSource(invite))!;
    await source.start(camera);
    events().onJoin();
    return { source, stream };
  }

  it('says what it sends, then sends it', async () => {
    const { source, stream } = await live();
    expect(source.status.value).toBe('live');
    expect(mocks.link.send).toHaveBeenCalledWith({ type: 'state', camera: 'user', mic: true, canFlip: true });
    expect(mocks.link.sendStream).toHaveBeenCalledWith(stream);
  });

  it('tells the truth on a device without a microphone', async () => {
    const { source } = await live('user', false);
    expect(source.mic.value).toBe(false);
  });

  it('explains a refusal and stays ready', async () => {
    vi.spyOn(media, 'openMedia').mockRejectedValue(new media.MediaError('denied'));
    const source = effectScope().run(() => useSource(invite))!;
    await source.start('user');
    expect([source.status.value, source.problem.value]).toEqual(['idle', 'denied']);
  });

  it.each(['here', 'from the other device'])('turns everything off when stopped %s', async (where) => {
    const { source, stream } = await live();
    if (where === 'here') source.stop();
    else events().onMessage({ type: 'stop' });
    expect(stream.getTracks().every((one) => (one as unknown as FakeTrack).stopped)).toBe(true);
    expect(mocks.link.removeStream).toHaveBeenCalledWith(stream);
    expect(mocks.link.send).toHaveBeenLastCalledWith({ type: 'idle' });
    expect(source.status.value).toBe('idle');
    // La liaison reste ouverte pour pouvoir relancer tout de suite
    expect(mocks.link.close).not.toHaveBeenCalled();
    await source.start('user');
    expect(source.status.value).toBe('live');
  });

  it('cannot be started from a distance', async () => {
    const { source } = await live();
    source.stop();
    const open = vi.spyOn(media, 'openCamera');
    events().onMessage({ type: 'camera', to: 'user' });
    events().onMessage({ type: 'mic', on: true });
    await settle();
    expect([source.status.value, source.cameraAsked.value, source.micAsked.value, open.mock.calls.length]).toEqual(['idle', false, false, 0]);
  });

  it('obeys for the microphone', async () => {
    const { source, stream } = await live();
    events().onMessage({ type: 'mic', on: false });
    await settle();
    expect(source.mic.value).toBe(false);
    expect(stream.getAudioTracks()[0]?.enabled).toBe(false);
  });

  it('never opens a camera from a distance when the person chose sound only', async () => {
    const { source } = await live('off');
    const open = vi.spyOn(media, 'openCamera').mockResolvedValue(track('video'));
    events().onMessage({ type: 'camera', to: 'user' });
    await settle();
    expect(open).not.toHaveBeenCalled();
    expect(source.cameraAsked.value).toBe(true);

    await source.toggleCamera();
    expect([source.camera.value, source.cameraAsked.value]).toEqual(['user', false]);
  });

  it('never opens a microphone from a distance when there was none', async () => {
    const { source } = await live('user', false);
    const open = vi.spyOn(media, 'openMic').mockResolvedValue(track('audio'));
    events().onMessage({ type: 'mic', on: true });
    // Éteindre la seule image ouvrirait aussi le micro
    events().onMessage({ type: 'camera', to: 'off' });
    await settle();
    expect([source.micAsked.value, source.camera.value, open.mock.calls.length]).toEqual([true, 'user', 0]);
    source.choose('here');
    await settle();
    expect([source.micAsked.value, source.choice.value]).toEqual([false, 'here']);
  });

  it('follows and asks for the microphone of the other device', async () => {
    const { source } = await live();
    source.choose('both');
    expect(mocks.link.send).toHaveBeenLastCalledWith({ type: 'mic', on: true });
    expect(source.choice.value).toBe('here');
    events().onMessage({ type: 'viewer', mic: true, recordedMs: null, recordAsked: false });
    expect(source.choice.value).toBe('both');
  });

  it('shows and commands the recording made by the other device', async () => {
    const { source } = await live();
    source.toggleRecord();
    expect(mocks.link.send).toHaveBeenLastCalledWith({ type: 'record', on: true });
    events().onMessage({ type: 'viewer', mic: false, recordedMs: null, recordAsked: true });
    expect([source.recordingSince.value, source.recordWaiting.value]).toEqual([null, true]);
    events().onMessage({ type: 'viewer', mic: false, recordedMs: 5000, recordAsked: false });
    expect(Date.now() - source.recordingSince.value!).toBeGreaterThanOrEqual(5000);
    source.toggleRecord();
    expect(mocks.link.send).toHaveBeenLastCalledWith({ type: 'record', on: false });
    events().onLeave();
    expect(source.recordingSince.value).toBeNull();
  });

  it('takes a photo from either device, one at a time', async () => {
    const { source } = await live();
    const take = vi.spyOn(photos, 'takePhoto').mockResolvedValue(new Uint8Array([7]));
    events().onMessage({ type: 'photo' });
    events().onMessage({ type: 'photo' });
    await settle();
    expect([take.mock.calls.length, source.photo.count.value]).toEqual([1, 1]);
    expect(mocks.link.sendPhoto).toHaveBeenCalledExactlyOnceWith(new Uint8Array([7]));

    take.mockRejectedValueOnce(new Error('photo'));
    await source.photo.take();
    expect([source.photo.failed.value, source.photo.count.value]).toEqual([true, 1]);
    await source.photo.take();
    expect([source.photo.failed.value, source.photo.count.value]).toEqual([false, 2]);
  });

  it('never opens the camera for a photo', async () => {
    const { source } = await live('off');
    const [take, open] = [vi.spyOn(photos, 'takePhoto'), vi.spyOn(media, 'openCamera')];
    events().onMessage({ type: 'photo' });
    await settle();
    expect([take.mock.calls.length, open.mock.calls.length, source.photo.count.value]).toEqual([0, 0, 0]);
  });

  it('goes to sound only and back', async () => {
    const { source, stream } = await live();
    const film = stream.getVideoTracks()[0];
    events().onMessage({ type: 'camera', to: 'off' });
    await settle();
    expect(film).toMatchObject({ stopped: true });
    expect([source.camera.value, stream.getVideoTracks().length]).toEqual(['off', 0]);

    vi.spyOn(media, 'openCamera').mockResolvedValue(track('video'));
    events().onMessage({ type: 'camera', to: 'user' });
    await settle();
    expect([source.camera.value, stream.getVideoTracks().length]).toEqual(['user', 1]);
  });

  it('opens the microphone before removing the only picture', async () => {
    const { source, stream } = await live('user', false);
    vi.spyOn(media, 'openMic').mockResolvedValue(track('audio'));
    await source.toggleCamera();
    expect([source.mic.value, stream.getTracks().length]).toEqual([true, 1]);
  });

  it('keeps filming when the microphone is refused', async () => {
    const { source } = await live('user', false);
    vi.spyOn(media, 'openMic').mockRejectedValue(new media.MediaError('denied'));
    source.choose('here');
    await settle();
    expect([source.status.value, source.problem.value, source.mic.value]).toEqual(['live', 'denied', false]);
  });

  it('swaps the camera without cutting the link', async () => {
    const { source } = await live();
    const [before, after] = [track('video'), track('video')];
    vi.spyOn(media, 'switchCamera').mockResolvedValue({ before, after, facing: 'environment' });
    await source.flip();
    expect(mocks.link.replaceTrack).toHaveBeenCalledWith(before, after);
    expect(mocks.link.send).toHaveBeenLastCalledWith({ type: 'state', camera: 'environment', mic: true, canFlip: true });
  });

  it('stops when no camera comes back', async () => {
    const { source } = await live();
    vi.spyOn(media, 'switchCamera').mockRejectedValue(new media.MediaError('busy'));
    await source.flip();
    expect([source.status.value, source.problem.value]).toEqual(['idle', 'busy']);
  });

  it('closes a camera that opens after the stop button', async () => {
    const { source } = await live('off');
    const late = track('video');
    let open = (_track: MediaStreamTrack): void => {};
    vi.spyOn(media, 'openCamera').mockReturnValue(new Promise((resolve) => (open = resolve)));
    const pending = source.toggleCamera();
    source.stop();
    open(late);
    await pending;
    expect(late.stopped).toBe(true);
  });

  it('stops when the system takes the camera back', async () => {
    const { source, stream } = await live();
    stream.getVideoTracks()[0]?.dispatchEvent(new Event('ended'));
    expect([source.status.value, source.problem.value]).toEqual(['idle', 'busy']);
  });

  it('stays ready when the other device goes away', async () => {
    const { source } = await live();
    events().onLeave();
    expect([source.status.value, source.stream.value === null]).toEqual(['linking', false]);
  });

  it('says when another device is already there', async () => {
    const { source } = await live();
    events().onProblem('full');
    expect([source.status.value, source.problem.value]).toEqual(['idle', 'full']);
    expect(mocks.link.close).toHaveBeenCalledOnce();
  });
});
