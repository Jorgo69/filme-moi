/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 19:58
 * @ Description: Dit si l'application peut être installée, et comment
 */
import { onScopeDispose, readonly, ref, shallowRef } from 'vue';

/** Évènement de Chrome, Edge et Brave, absent des types officiels. */
interface InstallEvent extends Event {
  prompt(): Promise<unknown>;
}

/** `button` : le navigateur sait installer. `share` : iPhone, à faire à la main. `none` : rien à proposer. */
export type InstallWay = 'button' | 'share' | 'none';

/**
 * Suit la possibilité d'installer. À appeler dès l'ouverture : l'évènement ne passe qu'une fois.
 * @returns la façon d'installer et l'action du bouton
 */
export function useInstall() {
  const event = shallowRef<InstallEvent | null>(null);
  // Cette propriété n'existe que chez Apple : false dans Safari, true une fois l'application installée
  const byHand = 'standalone' in navigator && navigator.standalone === false;
  const way = ref<InstallWay>(byHand ? 'share' : 'none');

  /** Garde l'évènement pour notre bouton, à la place du bandeau du navigateur. */
  function keep(offer: Event): void {
    offer.preventDefault();
    event.value = offer as InstallEvent;
    way.value = 'button';
  }

  /** Retire le bouton : installé, ou demande déjà utilisée. */
  function clear(): void {
    event.value = null;
    way.value = 'none';
  }

  /** Ouvre la demande du navigateur. Elle ne sert qu'une fois ; en cas de refus, il en enverra une autre. */
  async function install(): Promise<void> {
    const offer = event.value;
    clear();
    // Un échec laisse simplement le site ouvert dans le navigateur
    await offer?.prompt().catch(() => undefined);
  }

  window.addEventListener('beforeinstallprompt', keep);
  window.addEventListener('appinstalled', clear);
  onScopeDispose(() => {
    window.removeEventListener('beforeinstallprompt', keep);
    window.removeEventListener('appinstalled', clear);
  });

  return { way: readonly(way), install };
}
