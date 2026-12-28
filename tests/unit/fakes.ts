/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 15:08
 * @ Description: Fausses pistes et faux flux pour tester sans caméra
 */

/** Fausse piste : retient si elle est arrêtée, comme une vraie. */
export class FakeTrack extends EventTarget {
  enabled = true;
  stopped = false;

  /** @param kind - image ou son */
  constructor(readonly kind: 'video' | 'audio') {
    super();
  }

  /** Réglages d'une caméra de téléphone. */
  getSettings = (): MediaTrackSettings => ({ facingMode: 'user' });

  /** Arrête la piste. Comme dans un vrai navigateur, aucun évènement n'est émis. */
  stop(): void {
    this.stopped = true;
  }
}

/** Faux flux avec le minimum utilisé par l'application. */
export class FakeStream {
  /** @param tracks - les pistes de départ */
  constructor(private tracks: FakeTrack[]) {}

  getTracks = (): FakeTrack[] => [...this.tracks];
  getVideoTracks = (): FakeTrack[] => this.tracks.filter((track) => track.kind === 'video');
  getAudioTracks = (): FakeTrack[] => this.tracks.filter((track) => track.kind === 'audio');
  addTrack = (track: FakeTrack): void => void this.tracks.push(track);
  removeTrack = (track: FakeTrack): void => {
    this.tracks = this.tracks.filter((one) => one !== track);
  };
}

/**
 * Crée un flux image + son.
 * @returns le faux flux, présenté comme un vrai à TypeScript
 */
export function fakeStream(): MediaStream & FakeStream {
  return new FakeStream([new FakeTrack('video'), new FakeTrack('audio')]) as unknown as MediaStream & FakeStream;
}
