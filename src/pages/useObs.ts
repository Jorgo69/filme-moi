/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 18:40
 * @ Description: Renvoie l'image et le son vers OBS, par une liaison séparée qui permet seulement de regarder
 * @ Modified by: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Modified time: Lundi 28 Décembre 2026 20:45
 */
import { computed, onScopeDispose, readonly, ref, type Ref, shallowRef, watch } from 'vue';
import { createInvite, type Invite, inviteCode, inviteUrl, readCode } from '../link/invite';
import { type KeptLink, keepLink } from '../link/keepLink';
import type { LinkProblem } from '../link/link';
import type { Camera } from '../link/messages';
import type { Look } from '../media/look';
import { withStorage } from '../storage';

// Le lien reste le même d'une fois à l'autre : on le colle une seule fois dans OBS
const STORAGE_KEY = 'filme-moi:obs';

/** Ce qu'on renvoie. */
interface ObsInput {
  /** Le flux reçu de l'appareil qui filme ; null quand plus rien n'arrive. */
  stream: Readonly<Ref<MediaStream | null>>;
  /** Le micro de cet appareil. */
  own: Readonly<Ref<MediaStream | null>>;
  camera: Readonly<Ref<Camera>>;
  /** Les réglages de l'image : OBS les applique lui-même. */
  look: Readonly<Ref<Look>>;
}

/**
 * Prépare le lien pour OBS. Rien n'est créé ni gardé avant que la personne le demande.
 * Le secret est différent de celui du QR code, et rien de ce qu'OBS envoie n'est écouté :
 * ce lien permet de regarder, jamais de filmer ni de commander.
 * @param input - ce que cet appareil reçoit et son propre micro
 * @returns l'état et les actions du menu OBS
 */
export function useObs({ stream, own, camera, look }: ObsInput) {
  const invite = shallowRef<Invite | null>(readCode(withStorage((storage) => storage.getItem(STORAGE_KEY)) ?? ''));
  const connected = ref(false);
  const problem = ref<LinkProblem | null>(null);

  let kept: KeptLink | null = null;
  // Les flux qu'OBS reçoit en ce moment
  let sent: MediaStream[] = [];

  /** Donne à OBS l'état, puis les flux : il sait ainsi quoi montrer avant de recevoir l'image. */
  function sync(): void {
    const link = kept?.current();
    if (!link || !connected.value) return;
    const wanted = [stream.value, own.value].filter((one) => one !== null);

    // Un envoi raté veut dire que la liaison vient de couper : onLeave s'en occupe
    const quiet = (sending: Promise<void>): void => void sending.catch(() => undefined);
    quiet(link.send(stream.value ? { type: 'state', camera: camera.value, mic: true, canFlip: false } : { type: 'idle' }));
    quiet(link.send({ type: 'picture', ...look.value, version: 0 }));
    for (const old of sent) if (!wanted.includes(old)) link.removeStream(old);
    // Trystero ajoute ou retire seulement les pistes qui ont changé
    for (const one of wanted) quiet(link.sendStream(one));
    sent = wanted;
  }

  /** Cherche OBS, une fois qu'il y a un lien et quelque chose à montrer. */
  function open(): void {
    if (kept || !invite.value || !stream.value) return;
    kept = keepLink(invite.value, {
      onJoin: () => {
        problem.value = null;
        connected.value = true;
        sent = [];
        sync();
      },
      onLeave: () => (connected.value = false),
      // Regarder seulement : un message venu de ce lien n'a aucun effet
      onMessage: () => undefined,
      onProblem: (value) => (problem.value = value),
    });
  }

  /** Quitte OBS. */
  function close(): void {
    kept?.close();
    kept = null;
    sent = [];
    connected.value = false;
    problem.value = null;
  }

  /** Change de lien : l'ancien ne montre plus rien. */
  function renew(): void {
    close();
    const created = createInvite();
    invite.value = created;
    withStorage((storage) => storage.setItem(STORAGE_KEY, inviteCode(created)));
    open();
  }

  /** Arrête d'utiliser OBS et efface le lien gardé. */
  function forget(): void {
    close();
    invite.value = null;
    withStorage((storage) => storage.removeItem(STORAGE_KEY));
  }

  /**
   * Donne le lien à coller dans OBS, et le crée la première fois.
   * @returns l'adresse complète
   */
  function url(): string {
    if (!invite.value) renew();
    // Pas d'adresse du wifi ici : OBS est le plus souvent sur ce même ordi
    return inviteUrl(invite.value!, window.location.href, null, 'obs');
  }

  watch(
    [stream, own, camera],
    () => {
      open();
      sync();
    },
    { immediate: true },
  );
  // Seulement les réglages : les flux n'ont pas bougé
  watch(look, () => {
    if (connected.value) kept?.current()?.send({ type: 'picture', ...look.value, version: 0 }).catch(() => undefined);
  });
  // Une piste peut arriver ou partir sans que le flux lui-même change
  watch(
    stream,
    (current, _before, onCleanup) => {
      for (const name of ['addtrack', 'removetrack']) {
        current?.addEventListener(name, sync);
        onCleanup(() => current?.removeEventListener(name, sync));
      }
    },
    { immediate: true },
  );
  onScopeDispose(close);

  return {
    ready: computed(() => invite.value !== null),
    connected: readonly(connected),
    problem: readonly(problem),
    url,
    renew,
    forget,
    close,
  };
}
