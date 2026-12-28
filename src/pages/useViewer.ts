/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 15:06
 * @ Description: Logique de l'appareil qui affiche : attendre l'autre, recevoir, commander
 * @ Modified by: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Modified time: Lundi 28 Décembre 2026 20:45
 */
import { computed, onScopeDispose, readonly, ref, shallowRef, watch } from 'vue';
import { createInvite, inviteUrl } from '../link/invite';
import { type LinkProblem, openLink } from '../link/link';
import type { Camera } from '../link/messages';
import { adjustPhoto, readPhoto } from '../media/photo';
import { useBackground } from '../media/useBackground';
import { useOwnMic } from '../media/useOwnMic';
import { useRecorder } from '../media/useRecorder';
import { useTakes } from '../media/useTakes';
import { useWakeLock } from '../media/useWakeLock';
import { useObs } from './useObs';
import { usePicture } from './usePicture';
import { usePrompt } from './usePrompt';
import { useSound } from './useSound';

/** `waiting` : QR code affiché. `linked` : relié, mais rien n'est envoyé. `live` : en direct. */
export type ViewerStatus = 'waiting' | 'linked' | 'live';

/**
 * Pilote l'appareil qui affiche (ordi ou téléphone).
 * La même invitation sert tant que la page est ouverte : si l'autre appareil se coupe, il peut revenir.
 * @returns l'état à afficher et les actions des boutons
 */
export function useViewer() {
  const invite = createInvite();
  const status = ref<ViewerStatus>('waiting');
  const problem = ref<LinkProblem | null>(null);
  const stream = shallowRef<MediaStream | null>(null);
  const camera = ref<Camera>('user');
  const theirMic = ref(true);
  const canFlip = ref(false);

  const own = useOwnMic(sendState);
  const filming = computed(() => camera.value !== 'off');
  const takes = useTakes(() => recorder.recording.value);
  const picture = usePicture('viewer', ask);
  const background = useBackground({ stream, filming });
  const recorder = useRecorder({ stream: background.shown, own: own.stream, filming, look: picture.look, onFile: takes.add });
  // Compte les photos reçues : chaque nouvelle photo fait un flash
  const photoCount = ref(0);
  const prompt = usePrompt('viewer', ask);
  const obs = useObs({ stream: background.shown, own: own.stream, camera, look: picture.look });
  const wakeLock = useWakeLock(() => recorder.recording.value);

  const link = openLink(invite, {
    onJoin: () => {
      problem.value = null;
      status.value = 'linked';
      sendState();
      prompt.sync();
      picture.sync();
    },
    onLeave: () => pause('waiting'),
    onStream: (received) => {
      stream.value = received;
      status.value = 'live';
    },
    onMessage: (message) => {
      // Deux demandes sont acceptées ici : le micro de cet appareil, et l'enregistrement
      if (message.type === 'mic') own.obey(message.on);
      if (message.type === 'prompt') prompt.receive(message);
      if (message.type === 'picture') picture.receive(message);
      if (message.type === 'lens') picture.setLens(message.zoom);
      if (message.type === 'record') record(message.on);
      if (message.type === 'idle') pause('linked');
      if (message.type !== 'state') return;
      camera.value = message.camera;
      theirMic.value = message.mic;
      canFlip.value = message.canFlip;
    },
    onPhoto: (data) => {
      const file = readPhoto(data);
      if (!file) return;
      photoCount.value += 1;
      const date = new Date();
      void adjustPhoto(file, picture.look.value, background.forPhoto()).then((adjusted) => takes.add({ file: adjusted, kind: 'photo', seconds: null, date }));
    },
    onProblem: (value) => {
      problem.value = value;
    },
  });

  /**
   * Plus rien n'arrive : on vide l'écran, et ce micro n'a plus de raison de rester ouvert.
   * @param next - `linked` si l'autre appareil est encore là, sinon `waiting`
   */
  function pause(next: 'linked' | 'waiting'): void {
    stream.value = null;
    status.value = next;
    picture.setLens(1);
    own.reset();
  }

  /**
   * Envoie une demande ou un état. L'affichage change seulement quand l'autre appareil confirme.
   * @param message - la demande à envoyer
   */
  function ask(message: Parameters<typeof link.send>[0]): void {
    // Un envoi raté veut dire que la liaison vient de couper : onLeave s'en occupe
    link.send(message).catch(() => undefined);
  }

  /** Dit à l'autre appareil si le micro d'ici est ouvert et si on enregistre. */
  function sendState(): void {
    const start = recorder.startedAt.value;
    ask({
      type: 'viewer',
      mic: own.on.value,
      // Une durée et pas une heure : les deux horloges ne sont pas toujours d'accord
      recordedMs: start === null ? null : Math.max(0, Date.now() - start),
      recordAsked: recorder.asked.value,
    });
  }

  /**
   * Enregistre ou arrête, à la demande de l'un ou l'autre appareil.
   * @param on - true pour enregistrer
   */
  function record(on: boolean): void {
    if (on) void recorder.start();
    else recorder.stop();
  }

  watch([recorder.startedAt, recorder.asked], sendState);
  // Un écran éteint couperait l'enregistrement
  watch(recorder.recording, (on) => (on ? void wakeLock.keep() : wakeLock.release()));

  const sound = useSound({ mine: own.on, theirs: theirMic, setMine: own.set, askTheirs: (on) => ask({ type: 'mic', on }) });

  // Quitter proprement : l'autre appareil le voit tout de suite au lieu d'attendre une coupure
  const close = (): void => {
    obs.close();
    void link.close();
  };
  window.addEventListener('pagehide', close);
  onScopeDispose(() => {
    window.removeEventListener('pagehide', close);
    close();
  });

  return {
    url: inviteUrl(invite, window.location.href, __LAN_ORIGIN__),
    status: readonly(status),
    problem: readonly(problem),
    stream,
    filming,
    recorder,
    takes,
    prompt,
    picture,
    background,
    obs,
    photoCount: readonly(photoCount),
    takePhoto: () => ask({ type: 'photo' }),
    theirMic: readonly(theirMic),
    own,
    choice: sound.choice,
    choose: sound.choose,
    canFlip: readonly(canFlip),
    toggleRecord: () => record(!recorder.recording.value),
    toggleCamera: () => ask({ type: 'camera', to: camera.value === 'off' ? 'user' : 'off' }),
    flip: () => ask({ type: 'camera', to: camera.value === 'user' ? 'environment' : 'user' }),
    stop: () => ask({ type: 'stop' }),
  };
}
