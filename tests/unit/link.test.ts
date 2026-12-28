/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 15:08
 * @ Description: Vérifie les réglages de sécurité et les évènements de la liaison
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { openLink } from '../../src/link/link';

const { room, handlers, joinRoom } = vi.hoisted(() => {
  const handlers: Record<string, (value?: unknown) => void> = {};
  const listen = (name: string) => (handler: (value?: unknown) => void) => void (handlers[name] = handler);
  const room = {
    makeAction: (name: string) => ({ send: vi.fn(async () => {}), onMessage: listen(name) }),
    onUserJoin: listen('join'),
    onUserLeave: listen('leave'),
    onPeerStream: listen('stream'),
    onError: listen('error'),
    getPeers: vi.fn(() => ({})),
    addStream: vi.fn(async () => {}),
    removeStream: vi.fn(),
    replaceTrack: vi.fn(async () => {}),
    leave: vi.fn(async () => {}),
  };
  return { room, handlers, joinRoom: vi.fn((..._args: unknown[]) => room) };
});
vi.mock('trystero', () => ({ joinRoom }));

const invite = { room: 'r'.repeat(16), secret: 's'.repeat(32) };
const events = { onJoin: vi.fn(), onLeave: vi.fn(), onStream: vi.fn(), onMessage: vi.fn(), onPhoto: vi.fn(), onProblem: vi.fn() };

beforeEach(() => vi.clearAllMocks());

describe('openLink', () => {
  it('encrypts with the secret, for two devices, and stores nothing', () => {
    openLink(invite, events);
    expect(joinRoom).toHaveBeenCalledWith(expect.objectContaining({ password: invite.secret, maxUsers: 2, identity: 'none' }), invite.room);
  });

  it('drops a message that is not expected', () => {
    openLink(invite, events);
    handlers.message?.({ type: 'hack' });
    expect(events.onMessage).not.toHaveBeenCalled();
    handlers.message?.({ type: 'mic', on: true });
    expect(events.onMessage).toHaveBeenCalledWith({ type: 'mic', on: true });
  });

  it.each([['room-full', 'full'], ['peer-connect-failed', 'blocked'], ['relay-failed', 'offline']])('explains %s', (code, problem) => {
    openLink(invite, events);
    handlers.error?.({ code });
    expect(events.onProblem).toHaveBeenCalledWith(problem);
  });

  it('ignores errors once the devices are connected', () => {
    openLink(invite, events);
    room.getPeers.mockReturnValueOnce({ peer: {} });
    handlers.error?.({ code: 'relay-failed' });
    expect(events.onProblem).not.toHaveBeenCalled();
  });

  it('forwards the stream, the actions and the end', async () => {
    const link = openLink(invite, events);
    handlers.join?.();
    handlers.stream?.('stream');
    handlers.photo?.('photo');
    handlers.leave?.();
    await link.close();
    expect(events.onJoin).toHaveBeenCalledOnce();
    expect(events.onStream).toHaveBeenCalledWith('stream');
    expect(events.onPhoto).toHaveBeenCalledWith('photo');
    expect(events.onLeave).toHaveBeenCalledOnce();
    expect(room.leave).toHaveBeenCalledOnce();
  });
});
