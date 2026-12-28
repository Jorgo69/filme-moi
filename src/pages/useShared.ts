/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 20:45
 * @ Description: Un réglage identique sur les deux appareils : chacun peut le changer
 */
import { readonly, type Ref, ref } from 'vue';

/** L'appareil sur lequel tourne ce code. */
export type Role = 'source' | 'viewer';

/**
 * Garde les mêmes valeurs des deux côtés. Le dernier changement gagne.
 * @param role - l'appareil d'ici
 * @param start - les valeurs de départ ; `version` grandit à chaque changement
 * @param send - envoie l'état complet à l'autre appareil
 * @returns les valeurs, et de quoi les changer, les envoyer et les recevoir
 */
export function useShared<T extends { version: number }>(role: Role, start: T, send: (state: T) => void) {
  const state = ref({ ...start }) as Ref<T>;

  /** Envoie l'état complet : un message perdu est rattrapé par le suivant. */
  function sync(): void {
    // Rien n'a encore été changé ici : ne pas effacer ce que l'autre a fait
    if (state.value.version > 0) send(state.value);
  }

  /**
   * Change des valeurs, ici et sur l'autre appareil.
   * @param change - seulement ce qui change
   */
  function update(change: Partial<Omit<T, 'version'>>): void {
    state.value = { ...state.value, ...change, version: state.value.version + 1 };
    sync();
  }

  /**
   * Applique un changement fait sur l'autre appareil.
   * @param next - l'état reçu, déjà vérifié
   */
  function receive(next: T): void {
    const mine = state.value.version;
    // Changé des deux côtés au même moment : l'appareil qui affiche l'emporte, pour finir pareils
    if (next.version > mine || (next.version === mine && role === 'source')) state.value = next;
  }

  return { state: readonly(state) as Readonly<Ref<T>>, sync, update, receive };
}
