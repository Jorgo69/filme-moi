/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 17:24
 * @ Description: Texte à lire, partagé et commandé par les deux appareils
 * @ Modified by: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Modified time: Lundi 28 Décembre 2026 20:45
 */
import { computed } from 'vue';
import type { Message, Prompt, PromptPlace } from '../link/messages';
import { type Role, useShared } from './useShared';
import type { SoundChoice } from './useSound';

const START: Prompt = { text: '', place: 'source', running: false, speed: 130, size: 32, restarts: 0, version: 0 };

/**
 * Garde le même texte sur les deux appareils. Chacun peut tout changer ; le dernier changement gagne.
 * @param role - l'appareil d'ici
 * @param send - envoie un message à l'autre appareil
 * @returns le texte et ses réglages, et de quoi les changer
 */
export function usePrompt(role: Role, send: (message: Message) => void) {
  const { state: prompt, sync, update, receive } = useShared(role, START, (next) => send({ type: 'prompt', ...next }));
  const other: Role = role === 'source' ? 'viewer' : 'source';

  // true si le texte s'affiche sur cet appareil
  const shown = computed(() => prompt.value.text !== '' && [role, 'both'].includes(prompt.value.place));

  // Le même choix, vu d'ici : « cet appareil » n'est pas le même des deux côtés
  const where = computed<SoundChoice>(() => {
    const { place } = prompt.value;
    if (place === 'both' || place === 'none') return place;
    return place === role ? 'here' : 'there';
  });

  /**
   * Choisit où le texte s'affiche.
   * @param choice - vu de cet appareil
   */
  function setWhere(choice: SoundChoice): void {
    const place: PromptPlace = choice === 'here' ? role : choice === 'there' ? other : choice;
    update({ place });
  }

  return {
    prompt,
    shown,
    where,
    sync,
    receive: ({ type: _type, ...next }: Extract<Message, { type: 'prompt' }>) => receive(next),
    setWhere,
    update,
    toggle: () => update({ running: !prompt.value.running }),
    /** Revient au début et attend : le temps de se remettre en place. */
    restart: () => update({ running: false, restarts: prompt.value.restarts + 1 }),
  };
}
