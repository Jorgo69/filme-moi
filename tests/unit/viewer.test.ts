/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 21:35
 * @ Description: Vérifie la logique de l'appareil qui affiche, sans vraie caméra ni réseau
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { effectScope } from 'vue';
import type { LinkEvents } from '../../src/link/link';
import * as media from '../../src/media/media';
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

  it('asks for a photo, and keeps only a real one', async () => {
    const viewer = effectScope().run(useViewer)!;
    viewer.takePhoto();
    expect(mocks.link.send).toHaveBeenLastCalledWith({ type: 'photo' });
    events().onPhoto?.(new Uint8Array([1, 2, 3]));
    expect([viewer.photoCount.value, viewer.takes.list.value.length]).toEqual([0, 0]);
    events().onPhoto?.(new Uint8Array([0xff, 0xd8, 0xff, 0]));
    await settle();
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
