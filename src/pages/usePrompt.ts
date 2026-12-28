/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 17:24
 * @ Description: Texte à lire, partagé et commandé par les deux appareils
 */
import { computed, readonly, ref } from 'vue';
import type { Message, Prompt, PromptPlace } from '../link/messages';
import type { SoundChoice } from './useSound';

/** L'appareil sur lequel tourne ce code. */
type Role = 'source' | 'viewer';

const START: Prompt = { text: '', place: 'source', running: false, speed: 130, size: 32, restarts: 0, version: 0 };

/**
 * Garde le même texte sur les deux appareils. Chacun peut tout changer ; le dernier changement gagne.
 * @param role - l'appareil d'ici
 * @param send - envoie un message à l'autre appareil
 * @returns le texte et ses réglages, et de quoi les changer
 */
export function usePrompt(role: Role, send: (message: Message) => void) {
  const prompt = ref<Prompt>({ ...START });
  const other: Role = role === 'source' ? 'viewer' : 'source';

  // true si le texte s'affiche sur cet appareil
  const shown = computed(() => prompt.value.text !== '' && [role, 'both'].includes(prompt.value.place));

  // Le même choix, vu d'ici : « cet appareil » n'est pas le même des deux côtés
  const where = computed<SoundChoice>(() => {
    const { place } = prompt.value;
    if (place === 'both' || place === 'none') return place;
    return place === role ? 'here' : 'there';
  });

  /** Envoie l'état complet : un message perdu est rattrapé par le suivant. */
  function sync(): void {
    // Rien n'a encore été écrit ici : ne pas effacer le texte de l'autre
    if (prompt.value.version > 0) send({ type: 'prompt', ...prompt.value });
  }

  /**
   * Change le texte ou un réglage, ici et sur l'autre appareil.
   * @param change - seulement ce qui change
   */
  function update(change: Partial<Omit<Prompt, 'version'>>): void {
    prompt.value = { ...prompt.value, ...change, version: prompt.value.version + 1 };
    sync();
  }

  /**
   * Applique un changement fait sur l'autre appareil.
   * @param message - l'état reçu, déjà vérifié
   */
  function receive({ type: _type, ...next }: Extract<Message, { type: 'prompt' }>): void {
    const mine = prompt.value.version;
    // Changé des deux côtés au même moment : l'appareil qui affiche l'emporte, pour finir pareils
    if (next.version > mine || (next.version === mine && role === 'source')) prompt.value = next;
  }

  /**
   * Choisit où le texte s'affiche.
   * @param choice - vu de cet appareil
   */
  function setWhere(choice: SoundChoice): void {
    const place: PromptPlace = choice === 'here' ? role : choice === 'there' ? other : choice;
    update({ place });
  }

  return {
    prompt: readonly(prompt),
    shown,
    where,
    sync,
    receive,
    setWhere,
    update,
    toggle: () => update({ running: !prompt.value.running }),
    /** Revient au début et attend : le temps de se remettre en place. */
    restart: () => update({ running: false, restarts: prompt.value.restarts + 1 }),
  };
}
