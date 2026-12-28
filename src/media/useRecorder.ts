/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 16:49
 * @ Description: Enregistre ce que l'appareil qui affiche reçoit, avec le son choisi
 * @ Modified by: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Modified time: Lundi 28 Décembre 2026 20:45
 */
import { computed, onScopeDispose, readonly, ref, type Ref, watch } from 'vue';
import { isNeutral, type Look } from './look';
import { openPainter } from './painter';
import { type Mixer, openMixer, pickFormat } from './recording';
import type { Redrawn } from './redraw';
import type { NewTake } from './useTakes';

/** `unsupported` : le navigateur ne sait pas enregistrer. `failed` : coupé par une erreur. */
export type RecordProblem = 'unsupported' | 'failed';

/** Ce qu'on enregistre. */
interface RecorderInput {
  /** Le flux reçu de l'autre appareil ; null quand plus rien n'arrive. */
  stream: Readonly<Ref<MediaStream | null>>;
  /** Le micro de cet appareil. */
  own: Readonly<Ref<MediaStream | null>>;
  /** true si l'autre appareil envoie une image. */
  filming: Readonly<Ref<boolean>>;
  /** Les réglages de l'image. */
  look: Readonly<Ref<Look>>;
  /** Reçoit chaque fichier terminé. */
  onFile: (take: NewTake) => void;
}

/** Le morceau en cours : un fichier par morceau. */
interface Part {
  recorder: MediaRecorder;
  video: MediaStreamTrack | undefined;
  // Seulement si l'image a des réglages
  painter: Redrawn | null;
}

// Une netteté proche d'une vidéo de téléphone, environ 45 Mo par minute
const VIDEO_BITS = 6_000_000;
// Un morceau par seconde : si une erreur coupe tout, on garde ce qui précède
const CHUNK_MS = 1000;

/**
 * Enregistre sur cet appareil. Rien n'est envoyé ailleurs.
 * Un fichier ne peut pas gagner ou perdre l'image en route : si la caméra
 * s'allume ou s'éteint, on ferme le fichier et un autre commence aussitôt.
 * De même au premier réglage de l'image ; les réglages suivants restent dans le même fichier.
 * @param input - les flux à enregistrer
 * @returns l'état et les actions
 */
export function useRecorder({ stream, own, filming, look, onFile }: RecorderInput) {
  // Heure de départ, ou null si rien n'enregistre
  const startedAt = ref<number | null>(null);
  const asked = ref(false);
  const problem = ref<RecordProblem | null>(null);

  let mixer: Mixer | null = null;
  let part: Part | null = null;
  // Une fois un réglage touché, on redessine jusqu'à la fin : changer encore couperait le fichier
  let painted = false;
  let starting = false;
  let disposed = false;

  /** L'image à enregistrer maintenant, s'il y en a une. */
  function currentVideo(): MediaStreamTrack | undefined {
    if (!filming.value) return undefined;
    return stream.value?.getVideoTracks().find((track) => track.readyState !== 'ended');
  }

  /**
   * Commence un fichier.
   * @returns false si ce navigateur ne peut pas
   */
  function openPart(): boolean {
    const video = currentVideo();
    const format = pickFormat(video !== undefined);
    if (!format || !mixer) return false;

    painted ||= !isNeutral(look.value);
    const painter = video && painted ? openPainter(video, () => look.value) : null;
    const picture = painter?.track ?? video;
    const recorder = new MediaRecorder(new MediaStream([...(picture ? [picture] : []), mixer.track]), {
      mimeType: format,
      videoBitsPerSecond: VIDEO_BITS,
    });
    const mine: Part = { recorder, video, painter };
    const chunks: Blob[] = [];
    const began = Date.now();

    recorder.addEventListener('dataavailable', (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    });
    recorder.addEventListener('stop', () => {
      painter?.close();
      // Arrêté sans qu'on le demande : on garde le début et on le dit
      if (part === mine) {
        part = null;
        problem.value = 'failed';
        stop();
      }
      if (chunks.length === 0 || disposed) return;
      onFile({
        file: new Blob(chunks, { type: format }),
        kind: video ? 'video' : 'audio',
        seconds: (Date.now() - began) / 1000,
        date: new Date(began),
      });
    });

    recorder.start(CHUNK_MS);
    part = mine;
    return true;
  }

  /** Ferme le fichier en cours ; il arrive ensuite dans la liste. */
  function closePart(): void {
    const closing = part;
    // Vidé avant : l'évènement « stop » sait ainsi que l'arrêt est voulu
    part = null;
    if (closing && closing.recorder.state !== 'inactive') closing.recorder.stop();
  }

  /** Arrête d'enregistrer. */
  function stop(): void {
    asked.value = false;
    closePart();
    mixer?.close();
    mixer = null;
    startedAt.value = null;
  }

  /** Commence à enregistrer, à la demande de l'un ou l'autre appareil. */
  async function start(): Promise<void> {
    if (starting || startedAt.value !== null || !stream.value) return;
    problem.value = null;
    if (!pickFormat(filming.value)) {
      problem.value = 'unsupported';
      return;
    }

    starting = true;
    const opened = openMixer();
    const ready = await opened.ready();
    starting = false;
    // La liaison a pu se couper pendant l'attente
    if (!ready || !stream.value || disposed) {
      opened.close();
      // Le son reste bloqué tant que personne n'a touché cette page : il faut un appui ici
      asked.value = !ready && stream.value !== null;
      return;
    }

    asked.value = false;
    painted = false;
    mixer = opened;
    mixer.use([stream.value, own.value]);
    try {
      if (!openPart()) throw new Error('format');
      startedAt.value = Date.now();
    } catch {
      stop();
      problem.value = 'failed';
    }
  }

  /** Suit les changements en cours de route : micro, caméra, fin de la liaison. */
  function follow(): void {
    if (!stream.value) {
      asked.value = false;
      if (startedAt.value !== null) stop();
      return;
    }
    if (startedAt.value === null) return;
    mixer?.use([stream.value, own.value]);
    const adjusted = part?.video && !part.painter && !isNeutral(look.value);
    if (part?.video === currentVideo() && !adjusted) return;
    closePart();
    try {
      if (!openPart()) throw new Error('format');
    } catch {
      stop();
      problem.value = 'failed';
    }
  }

  watch([stream, own, filming, look], follow);
  // Une piste peut arriver après le flux, sans que le flux lui-même change
  watch(
    stream,
    (current, _before, onCleanup) => {
      current?.addEventListener('addtrack', follow);
      onCleanup(() => current?.removeEventListener('addtrack', follow));
    },
    { immediate: true },
  );

  onScopeDispose(() => {
    disposed = true;
    stop();
  });

  return {
    startedAt: readonly(startedAt),
    recording: computed(() => startedAt.value !== null),
    asked: readonly(asked),
    problem: readonly(problem),
    start,
    stop,
  };
}
