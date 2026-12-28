/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 16:43
 * @ Description: Caméra et micro de l'appareil qui filme : ouvrir, changer, couper
 */
import { readonly, ref, shallowRef } from 'vue';
import type { Camera } from '../link/messages';
import { canFlip, closeMedia, type MediaProblem, openCamera, openMedia, openMic, switchCamera, toMediaProblem } from './media';

/** Ce que l'appelant doit savoir pour tenir l'autre appareil à jour. */
interface CaptureEvents {
  /** Une piste a été ajoutée ou retirée. */
  onTracks: () => Promise<void> | undefined;
  /** Une caméra en remplace une autre. */
  onReplace: (before: MediaStreamTrack, after: MediaStreamTrack) => Promise<void> | undefined;
  /** L'état a pu changer. */
  onChange: () => void;
  /** Plus rien ne peut continuer (caméra reprise par le système, par exemple). */
  onLost: (problem: MediaProblem) => void;
}

/**
 * Gère un seul flux, avec une image, un son, ou les deux.
 * Ne connaît pas la liaison : il prévient seulement de ce qui change.
 * @param events - les réactions de l'appelant
 * @returns l'état réel et les actions
 */
export function useCapture(events: CaptureEvents) {
  const stream = shallowRef<MediaStream | null>(null);
  const camera = ref<Camera>('user');
  const mic = ref(true);
  const flippable = ref(false);
  const busy = ref(false);
  const problem = ref<MediaProblem | null>(null);

  /** Surveille une piste : le système peut la reprendre (appel, autre application). */
  function watchTrack(track: MediaStreamTrack): void {
    track.addEventListener('ended', () => events.onLost('busy'), { once: true });
  }

  /**
   * Ouvre la caméra ou le micro.
   * @param wanted - la caméra voulue, ou `off` pour le son seul
   * @throws MediaError si la personne refuse ou si rien n'est disponible
   */
  async function open(wanted: Camera): Promise<void> {
    problem.value = null;
    const opened = await openMedia(wanted);
    camera.value = wanted;
    // Un appareil sans micro envoie l'image seule
    mic.value = opened.getAudioTracks().length > 0;
    flippable.value = canFlip(opened.getVideoTracks()[0]);
    opened.getTracks().forEach(watchTrack);
    stream.value = opened;
  }

  /** Coupe tout ; les voyants s'éteignent. */
  function close(): void {
    if (stream.value) closeMedia(stream.value);
    stream.value = null;
    problem.value = null;
  }

  /**
   * Fait un changement à la fois : deux demandes rapides bloqueraient la caméra.
   * En cas d'échec, ce qui tourne déjà continue et la cause est affichée.
   * @param action - le changement, qui reçoit le flux en cours
   */
  async function change(action: (current: MediaStream) => Promise<void>): Promise<void> {
    const current = stream.value;
    if (!current || busy.value) return;
    busy.value = true;
    problem.value = null;
    try {
      await action(current);
    } catch (error) {
      problem.value = toMediaProblem(error);
    } finally {
      busy.value = false;
      // La personne a pu appuyer sur « Arrêter » pendant l'attente : on referme ce qui vient de s'ouvrir
      if (stream.value !== current) closeMedia(current);
      else events.onChange();
    }
  }

  /**
   * Ajoute une piste ouverte en cours de route.
   * @param current - le flux en cours
   * @param track - la nouvelle piste
   */
  function add(current: MediaStream, track: MediaStreamTrack): void {
    current.addTrack(track);
    watchTrack(track);
  }

  /** Éteint la caméra et garde le son. */
  async function cameraOff(current: MediaStream): Promise<void> {
    // Sans image ni son il n'y aurait plus rien à envoyer : on ouvre d'abord le micro
    if (current.getAudioTracks().length === 0) {
      add(current, await openMic());
      mic.value = true;
    }
    for (const track of current.getVideoTracks()) {
      track.stop();
      current.removeTrack(track);
    }
    camera.value = 'off';
    await events.onTracks();
  }

  /**
   * Change de caméra, l'éteint ou l'allume.
   * @param to - la caméra voulue, ou `off` pour garder le son seul
   */
  function setCamera(to: Camera): Promise<void> {
    return change(async (current) => {
      const from = camera.value;
      if (to === from) return;
      if (to === 'off') return cameraOff(current);
      if (from === 'off') {
        const track = await openCamera(to);
        add(current, track);
        flippable.value = canFlip(track);
        camera.value = to;
        await events.onTracks();
        return;
      }

      const result = await switchCamera(current, from, to).catch((error: unknown) => {
        // Aucune caméra ne revient : mieux vaut tout arrêter que montrer une image figée
        events.onLost(toMediaProblem(error));
        return null;
      });
      if (!result) return;
      watchTrack(result.after);
      camera.value = result.facing;
      await events.onReplace(result.before, result.after);
    });
  }

  /**
   * Coupe ou remet le micro, sans couper la liaison.
   * @param on - true pour envoyer le son
   */
  function setMic(on: boolean): Promise<void> {
    return change(async (current) => {
      if (on && current.getAudioTracks().length === 0) {
        add(current, await openMic());
        await events.onTracks();
      }
      for (const track of current.getAudioTracks()) track.enabled = on;
      mic.value = on;
    });
  }

  return {
    stream,
    camera: readonly(camera),
    mic: readonly(mic),
    canFlip: readonly(flippable),
    busy: readonly(busy),
    problem: readonly(problem),
    open,
    close,
    setCamera,
    setMic,
  };
}
