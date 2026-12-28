/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 15:08
 * @ Description: Vérifie l'ouverture, le changement et l'arrêt de la caméra
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { canFlip, closeMedia, openMedia, openMic, switchCamera, toMediaProblem } from '../../src/media/media';
import { fakeStream } from './fakes';

/** Remplace la caméra du navigateur par une fausse. */
function useFakeCamera(getUserMedia: () => Promise<MediaStream>) {
  const spy = vi.fn(getUserMedia);
  vi.stubGlobal('navigator', { mediaDevices: { getUserMedia: spy } });
  return spy;
}

/** Fabrique une erreur comme celles du navigateur. */
function browserError(name: string): Error {
  return Object.assign(new Error(name), { name });
}

afterEach(() => vi.unstubAllGlobals());

describe('openMedia', () => {
  it('asks for picture and sound at once', async () => {
    const spy = useFakeCamera(async () => fakeStream());
    await openMedia('environment');
    expect(spy).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ video: expect.objectContaining({ facingMode: { ideal: 'environment' } }), audio: expect.anything() }),
    );
  });

  it('asks only for the microphone in sound only mode', async () => {
    const spy = useFakeCamera(async () => fakeStream());
    await openMedia('off');
    expect(spy).toHaveBeenCalledExactlyOnceWith({ audio: expect.anything() });
  });

  it('films without sound on a device that has no microphone', async () => {
    const spy = useFakeCamera(async () => fakeStream());
    spy.mockRejectedValueOnce(browserError('NotFoundError'));
    await openMedia('user');
    expect(spy).toHaveBeenLastCalledWith({ video: expect.anything() });
  });

  it('opens the microphone alone', async () => {
    useFakeCamera(async () => fakeStream());
    expect((await openMic()).kind).toBe('audio');
  });

  it('explains a refusal', async () => {
    useFakeCamera(() => Promise.reject(browserError('NotAllowedError')));
    await expect(openMedia('user')).rejects.toMatchObject({ problem: 'denied' });
  });

  it('explains a page without https', async () => {
    vi.stubGlobal('navigator', {});
    await expect(openMedia('user')).rejects.toMatchObject({ problem: 'insecure' });
  });

  it.each([
    ['NotFoundError', 'missing'],
    ['NotReadableError', 'busy'],
    ['Other', 'unknown'],
  ])('turns %s into %s', (name, problem) => expect(toMediaProblem(browserError(name))).toBe(problem));
});

describe('switchCamera', () => {
  it('stops the old camera before opening the new one', async () => {
    const stream = fakeStream();
    const old = stream.getVideoTracks()[0];
    useFakeCamera(async () => {
      expect(old).toMatchObject({ stopped: true });
      return fakeStream();
    });
    const result = await switchCamera(stream, 'user', 'environment');
    expect(result.facing).toBe('environment');
    expect(stream.getVideoTracks()).toEqual([result.after]);
    expect(stream.getAudioTracks()).toHaveLength(1);
  });

  it('comes back to the first camera when the other one fails', async () => {
    const spy = useFakeCamera(async () => fakeStream());
    spy.mockRejectedValueOnce(browserError('NotFoundError'));
    expect((await switchCamera(fakeStream(), 'user', 'environment')).facing).toBe('user');
  });
});

it('offers front and back only when the device tells them apart', () => {
  const track = (facingMode?: string) => ({ getSettings: () => ({ facingMode }) }) as unknown as MediaStreamTrack;
  expect([canFlip(track('user')), canFlip(track()), canFlip(undefined)]).toEqual([true, false, false]);
});

it('closeMedia stops picture and sound', () => {
  const stream = fakeStream();
  closeMedia(stream);
  expect(stream.getTracks().every((track) => (track as unknown as { stopped: boolean }).stopped)).toBe(true);
});
