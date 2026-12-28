/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 18:40
 * @ Description: Logique de la page ouverte dans OBS : recevoir et montrer, rien d'autre
 * @ Modified by: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Modified time: Lundi 28 Décembre 2026 20:45
 */
import { onScopeDispose, readonly, ref, shallowRef } from 'vue';
import type { Invite } from '../link/invite';
import { keepLink } from '../link/keepLink';
import { type Look, NEUTRAL } from '../media/look';

/**
 * Reçoit l'image et les sons à montrer dans OBS.
 * @param invite - la salle et le secret lus dans le lien OBS
 * @returns les flux à jouer, et si l'image doit se voir
 */
export function useObsOutput(invite: Invite) {
  // L'image et son micro d'un côté, le micro de l'ordi de l'autre : tout est joué ensemble
  const streams = shallowRef<MediaStream[]>([]);
  const filming = ref(false);
  const look = shallowRef<Look>(NEUTRAL);

  /** Oublie un flux dont toutes les pistes sont parties. */
  function prune(): void {
    streams.value = streams.value.filter((stream) => stream.getTracks().length > 0);
  }

  /** Plus rien n'arrive : l'image devient transparente. */
  function clear(): void {
    streams.value = [];
    filming.value = false;
  }

  const kept = keepLink(invite, {
    onJoin: () => undefined,
    onLeave: clear,
    onStream: (stream) => {
      if (streams.value.includes(stream)) return;
      stream.addEventListener('removetrack', prune);
      streams.value = [...streams.value, stream];
    },
    onMessage: (message) => {
      if (message.type === 'idle') clear();
      if (message.type === 'picture') look.value = message;
      // Sans ça, OBS garderait la dernière image quand la caméra s'éteint
      if (message.type === 'state') filming.value = message.camera !== 'off';
    },
    // Rien à l'écran : ce serait visible dans la vidéo. L'état se lit dans le menu OBS
    onProblem: () => undefined,
  });

  window.addEventListener('pagehide', kept.close);
  onScopeDispose(() => {
    window.removeEventListener('pagehide', kept.close);
    kept.close();
  });

  return { streams, filming: readonly(filming), look };
}
