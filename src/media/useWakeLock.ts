/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 16:37
 * @ Description: Garde l'écran allumé pendant qu'on filme
 */
import { onScopeDispose } from 'vue';

/**
 * Un écran éteint coupe la caméra et le micro : on le garde allumé.
 * Sans effet si l'appareil refuse ou ne connaît pas cette fonction.
 * @param needed - dit si quelque chose tourne en ce moment
 * @returns de quoi garder l'écran allumé et le rendre
 */
export function useWakeLock(needed: () => boolean) {
  let lock: WakeLockSentinel | null = null;

  /** Demande à garder l'écran allumé. */
  async function keep(): Promise<void> {
    const taken = (await navigator.wakeLock?.request('screen').catch(() => null)) ?? null;
    // Tout a pu s'arrêter pendant l'attente : on rend l'écran aussitôt
    if (needed()) lock = taken;
    else void taken?.release();
  }

  /** Laisse l'écran s'éteindre normalement. */
  function release(): void {
    void lock?.release();
    lock = null;
  }

  // Le navigateur rend l'écran quand la page est cachée : on le redemande au retour
  const onVisible = (): void => {
    if (document.visibilityState === 'visible' && needed()) void keep();
  };
  document.addEventListener('visibilitychange', onVisible);
  onScopeDispose(() => {
    document.removeEventListener('visibilitychange', onVisible);
    release();
  });

  return { keep, release };
}
