/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 15:06
 * @ Description: Logique de l'appareil qui filme : envoyer, garder la liaison, demander l'accord
 * @ Modified by: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Modified time: Lundi 28 Décembre 2026 20:45
 */
import { computed, onScopeDispose, readonly, ref } from 'vue';
import type { Invite } from '../link/invite';
import { type Link, type LinkProblem, openLink } from '../link/link';
import { type Camera, type Message, PICTURE } from '../link/messages';
import { type MediaProblem, toMediaProblem } from '../media/media';
import { useCapture } from '../media/useCapture';
import { useLens } from '../media/useLens';
import { useWakeLock } from '../media/useWakeLock';
import { usePhoto } from './usePhoto';
import { usePicture } from './usePicture';
import { usePrompt } from './usePrompt';
import { useSound } from './useSound';

/** `idle` : rien ne tourne. `asking` : autorisation. `linking` : on cherche l'autre. `live` : ça envoie. */
export type SourceStatus = 'idle' | 'asking' | 'linking' | 'live';

/**
 * Pilote l'appareil qui filme (téléphone ou ordi).
 * @param invite - la salle et le secret lus dans le lien
 * @returns l'état à afficher et les actions des boutons
 */
export function useSource(invite: Invite) {
  const status = ref<SourceStatus>('idle');
  const stopReason = ref<MediaProblem | LinkProblem | null>(null);
  // Ce que l'autre appareil demande et que la personne n'a pas encore ouvert elle-même
  const cameraAsked = ref(false);
  const micAsked = ref(false);
  // Micro de l'appareil qui affiche, tel qu'il le déclare
  const theirMic = ref(false);

  // Début de l'enregistrement fait par l'autre appareil, à l'heure d'ici ; null s'il n'enregistre pas
  const recordingSince = ref<number | null>(null);
  // L'autre appareil attend que quelqu'un appuie dessus pour enregistrer
  const recordWaiting = ref(false);

  let cameraAccepted = false;
  let micAccepted = false;
  // La liaison reste ouverte après « Arrêter » : relancer est immédiat, sans repasser par internet
  let link: Link | null = null;
  let joined = false;

  const capture = useCapture({
    onTracks: sync,
    onReplace: (before, after) => (status.value === 'live' ? link?.replaceTrack(before, after) : undefined),
    onChange: noteAndSendState,
    onLost: (problem) => stop(problem),
  });
  const photo = usePhoto({
    camera: () => (status.value === 'live' ? capture.stream.value?.getVideoTracks()[0] : undefined),
    send: (file) => link?.sendPhoto(file),
  });
  const prompt = usePrompt('source', send);
  const picture = usePicture('source', send);
  const lens = useLens({
    camera: () => capture.stream.value?.getVideoTracks()[0],
    wanted: () => picture.picture.value.zoom,
    onZoom: (zoom) => {
      const before = picture.lens.value;
      const now = Math.min(zoom, PICTURE.zoom.max);
      picture.setLens(now);
      // Une caméra sans zoom n'a rien à annoncer
      if (now !== 1 || before !== 1) send({ type: 'lens', zoom: now });
    },
  });
  const wakeLock = useWakeLock(() => capture.stream.value !== null);

  /**
   * Envoie un message.
   * @param message - une demande ou un état
   */
  function send(message: Message): void {
    // Un envoi raté veut dire que la liaison vient de couper : onLeave s'en occupe
    if (joined) link?.send(message).catch(() => undefined);
  }

  /** Retient ce que la personne a ouvert, puis dit à l'autre appareil ce qui est envoyé. */
  function noteAndSendState(): void {
    if (capture.camera.value !== 'off') {
      cameraAccepted = true;
      cameraAsked.value = false;
    }
    if (capture.mic.value) {
      micAccepted = true;
      micAsked.value = false;
    }
    send({ type: 'state', camera: capture.camera.value, mic: capture.mic.value, canFlip: capture.canFlip.value });
    // Une caméra qui vient de s'ouvrir n'a pas encore de zoom
    void lens.apply();
  }

  /** Envoie les pistes actuelles : Trystero ajoute ou retire seulement ce qui a changé. */
  async function sync(): Promise<void> {
    if (status.value === 'live' && capture.stream.value) await link?.sendStream(capture.stream.value);
  }

  /** Commence à envoyer. L'état part en premier : l'autre écran sait quoi afficher avant l'image. */
  function goLive(): void {
    status.value = 'live';
    noteAndSendState();
    void sync();
  }

  /**
   * Coupe la caméra et le micro, mais garde la liaison pour pouvoir relancer.
   * @param reason - la cause à afficher, ou null si quelqu'un a appuyé sur « Arrêter »
   */
  function stop(reason: MediaProblem | LinkProblem | null = null): void {
    if (joined && capture.stream.value) link?.removeStream(capture.stream.value);
    capture.close();
    wakeLock.release();
    // L'accord vaut seulement jusqu'à l'arrêt
    cameraAccepted = false;
    micAccepted = false;
    cameraAsked.value = false;
    micAsked.value = false;
    stopReason.value = reason;
    status.value = 'idle';
    send({ type: 'idle' });
  }

  /** Oublie l'état de l'autre appareil : il n'est plus là. */
  function forgetOther(): void {
    joined = false;
    theirMic.value = false;
    recordingSince.value = null;
    recordWaiting.value = false;
  }

  /** Quitte vraiment l'autre appareil. */
  function disconnect(): void {
    void link?.close();
    link = null;
    forgetOther();
  }

  /**
   * Cherche l'autre appareil. Une seule fois par page, sauf en cas d'échec.
   * @returns la liaison
   */
  function connect(): Link {
    return openLink(invite, {
      onJoin: () => {
        joined = true;
        stopReason.value = null;
        prompt.sync();
        picture.sync();
        if (capture.stream.value) goLive();
        else send({ type: 'idle' });
      },
      // L'autre appareil peut revenir : on garde tout prêt
      onLeave: () => {
        forgetOther();
        if (status.value === 'live') status.value = 'linking';
      },
      onMessage: obey,
      onProblem: (problem) => {
        stop(problem);
        disconnect();
      },
    });
  }

  /**
   * Ouvre la caméra ou le micro, puis cherche l'autre appareil s'il n'est pas déjà relié.
   * @param wanted - la caméra voulue, ou `off` pour le son seul
   */
  async function start(wanted: Camera): Promise<void> {
    if (status.value !== 'idle') return;
    stopReason.value = null;
    status.value = 'asking';
    try {
      await capture.open(wanted);
    } catch (error) {
      stop(toMediaProblem(error));
      return;
    }
    void wakeLock.keep();
    if (joined) return goLive();
    status.value = 'linking';
    link ??= connect();
  }

  /**
   * Applique une demande de l'autre appareil.
   * Respect : personne ne peut ouvrir à distance une caméra ou un micro jamais ouvert ici.
   * @param message - un message déjà vérifié
   */
  function obey(message: Message): void {
    if (message.type === 'prompt') prompt.receive(message);
    else if (message.type === 'picture') picture.receive(message);
    else if (message.type === 'viewer') {
      theirMic.value = message.mic;
      recordingSince.value = message.recordedMs === null ? null : Date.now() - message.recordedMs;
      recordWaiting.value = message.recordAsked;
    }
    // Rien ne tourne : personne ne peut démarrer quelque chose à distance
    else if (!capture.stream.value) return;
    else if (message.type === 'stop') stop();
    else if (message.type === 'photo') void photo.take();
    else if (message.type === 'mic') {
      if (message.on && !micAccepted) micAsked.value = true;
      else void capture.setMic(message.on);
    } else if (message.type === 'camera') {
      if (message.to !== 'off' && !cameraAccepted) cameraAsked.value = true;
      // Éteindre la seule image ouvrirait le micro : il faut aussi l'accord de la personne
      else if (message.to === 'off' && !micAccepted) micAsked.value = true;
      else void capture.setCamera(message.to);
    }
  }

  const sound = useSound({
    mine: capture.mic,
    theirs: theirMic,
    setMine: capture.setMic,
    askTheirs: (on) => send({ type: 'mic', on }),
  });

  const leave = (): void => {
    stop();
    disconnect();
  };
  window.addEventListener('pagehide', leave);
  onScopeDispose(() => {
    window.removeEventListener('pagehide', leave);
    leave();
  });

  return {
    status: readonly(status),
    problem: computed(() => capture.problem.value ?? stopReason.value),
    stream: capture.stream,
    camera: capture.camera,
    mic: capture.mic,
    canFlip: capture.canFlip,
    busy: capture.busy,
    cameraAsked: readonly(cameraAsked),
    micAsked: readonly(micAsked),
    recordingSince: readonly(recordingSince),
    recordWaiting: readonly(recordWaiting),
    // C'est l'autre appareil qui enregistre : il reçoit l'image et les deux sons
    toggleRecord: () => send({ type: 'record', on: recordingSince.value === null }),
    photo,
    prompt,
    picture,
    choice: sound.choice,
    choose: sound.choose,
    start,
    stop: () => stop(),
    toggleCamera: () => capture.setCamera(capture.camera.value === 'off' ? 'user' : 'off'),
    flip: () => capture.setCamera(capture.camera.value === 'user' ? 'environment' : 'user'),
  };
}
