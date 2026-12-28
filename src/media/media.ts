/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 15:05
 * @ Description: Ouvre, change et ferme la caméra et le micro de l'appareil
 * @ Modified by: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Modified time: Lundi 28 Décembre 2026 16:22
 */
import type { Camera, Facing } from '../link/messages';

/** Pourquoi la caméra ou le micro ne s'ouvre pas, en mots que l'interface sait expliquer. */
export type MediaProblem = 'denied' | 'missing' | 'busy' | 'insecure' | 'unknown';

/** Erreur de caméra ou de micro avec une cause affichable. */
export class MediaError extends Error {
  /** @param problem - la cause, traduite ensuite par l'interface */
  constructor(readonly problem: MediaProblem) {
    super(`media: ${problem}`);
    this.name = 'MediaError';
  }
}

// Le navigateur retire l'écho et le bruit de fond
const AUDIO_WANTED: MediaTrackConstraints = { echoCancellation: true, noiseSuppression: true };

/**
 * Réglages demandés à la caméra.
 * 720p : assez net, et la plupart des téléphones le tiennent sans ralentir.
 * « ideal » et non « exact » : un appareil plus simple donne ce qu'il peut au lieu d'échouer.
 * @param facing - caméra avant ou arrière
 * @returns les contraintes vidéo du navigateur
 */
function videoWanted(facing: Facing): MediaTrackConstraints {
  return {
    facingMode: { ideal: facing },
    width: { ideal: 1280 },
    height: { ideal: 720 },
    frameRate: { ideal: 30 },
  };
}

/**
 * Traduit une erreur du navigateur en cause simple.
 * @param error - l'erreur levée par getUserMedia
 * @returns la cause à expliquer à la personne
 */
export function toMediaProblem(error: unknown): MediaProblem {
  if (error instanceof MediaError) return error.problem;
  const name = error instanceof Error ? error.name : '';
  if (name === 'NotAllowedError' || name === 'SecurityError') return 'denied';
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return 'missing';
  if (name === 'NotReadableError' || name === 'AbortError') return 'busy';
  return 'unknown';
}

/**
 * Appelle le navigateur en gérant les erreurs au même endroit.
 * @param constraints - ce qu'on demande (image, son)
 * @returns le flux ouvert
 * @throws MediaError avec une cause affichable
 */
async function request(constraints: MediaStreamConstraints): Promise<MediaStream> {
  // Absent quand la page n'est pas en HTTPS
  if (!navigator.mediaDevices) throw new MediaError('insecure');
  try {
    return await navigator.mediaDevices.getUserMedia(constraints);
  } catch (error) {
    throw new MediaError(toMediaProblem(error));
  }
}

/**
 * Ouvre ce qu'il faut pour démarrer.
 * Caméra et micro sont demandés ensemble, pour une seule autorisation.
 * @param camera - la caméra voulue, ou `off` pour le son seul
 * @returns le flux, sans piste son si l'appareil n'a pas de micro
 * @throws MediaError si la personne refuse ou si rien n'est disponible
 */
export async function openMedia(camera: Camera): Promise<MediaStream> {
  if (camera === 'off') return request({ audio: AUDIO_WANTED });
  try {
    return await request({ video: videoWanted(camera), audio: AUDIO_WANTED });
  } catch (error) {
    // Le navigateur refuse tout s'il manque le micro : on réessaie avec l'image seule
    if (toMediaProblem(error) === 'missing') return request({ video: videoWanted(camera) });
    throw error;
  }
}

/**
 * Ouvre une caméra seule, quand le son tourne déjà.
 * @param facing - caméra avant ou arrière
 * @returns la piste image
 * @throws MediaError si elle ne s'ouvre pas
 */
export async function openCamera(facing: Facing): Promise<MediaStreamTrack> {
  const track = (await request({ video: videoWanted(facing) })).getVideoTracks()[0];
  if (!track) throw new MediaError('missing');
  return track;
}

/**
 * Ouvre le micro seul, quand l'image tourne déjà.
 * @returns la piste son
 * @throws MediaError s'il ne s'ouvre pas
 */
export async function openMic(): Promise<MediaStreamTrack> {
  const track = (await request({ audio: AUDIO_WANTED })).getAudioTracks()[0];
  if (!track) throw new MediaError('missing');
  return track;
}

/**
 * Passe de la caméra avant à l'arrière, sans toucher au son.
 * @param stream - le flux en cours, modifié sur place
 * @param from - la caméra actuelle, rouverte si la nouvelle échoue
 * @param to - la caméra voulue
 * @returns l'ancienne piste, la nouvelle, et la caméra réellement ouverte
 * @throws MediaError si aucune des deux caméras ne s'ouvre
 */
export async function switchCamera(
  stream: MediaStream,
  from: Facing,
  to: Facing,
): Promise<{ before: MediaStreamTrack; after: MediaStreamTrack; facing: Facing }> {
  const before = stream.getVideoTracks()[0];
  if (!before) throw new MediaError('missing');

  // Android refuse souvent d'ouvrir une deuxième caméra tant que la première tourne
  before.stop();

  let facing = to;
  const after = await openCamera(to).catch(() => {
    // Mieux vaut revenir à la caméra d'avant que laisser une image noire
    facing = from;
    return openCamera(from);
  });
  stream.removeTrack(before);
  stream.addTrack(after);

  return { before, after, facing };
}

/**
 * Dit si l'appareil a une caméra avant et une arrière.
 * @param track - la piste image en cours
 * @returns true sur un téléphone ; un ordi n'indique pas le sens de sa caméra
 */
export function canFlip(track: MediaStreamTrack | undefined): boolean {
  return track?.getSettings().facingMode !== undefined;
}

/**
 * Coupe tout, pour que le voyant de la caméra et du micro s'éteigne.
 * @param stream - le flux à fermer
 */
export function closeMedia(stream: MediaStream): void {
  for (const track of stream.getTracks()) track.stop();
}
