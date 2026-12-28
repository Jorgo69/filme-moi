/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 20:45
 * @ Description: Réglages de l'image, partagés et commandés par les deux appareils
 */
import { computed, ref } from 'vue';
import type { Message, Picture } from '../link/messages';
import { type Look, NEUTRAL } from '../media/look';
import { type Role, useShared } from './useShared';

/**
 * Garde les mêmes réglages sur les deux appareils.
 * @param role - l'appareil d'ici
 * @param send - envoie un message à l'autre appareil
 * @returns les réglages, ce qu'il reste à faire à l'écran, et de quoi les changer
 */
export function usePicture(role: Role, send: (message: Message) => void) {
  const { state, sync, update, receive } = useShared<Picture>(role, { ...NEUTRAL, version: 0 }, (next) => send({ type: 'picture', ...next }));

  // La part du zoom déjà faite par la caméra
  const lens = ref(1);
  // Le reste se fait à l'écran : la caméra zoome 2 fois sur 3 demandées, l'écran fait 1,5
  const look = computed<Look>(() => ({
    brightness: state.value.brightness,
    contrast: state.value.contrast,
    zoom: Math.max(1, state.value.zoom / lens.value),
  }));

  return {
    picture: state,
    look,
    sync,
    update,
    receive: ({ type: _type, ...next }: Extract<Message, { type: 'picture' }>) => receive(next),
    reset: () => update(NEUTRAL),
    /**
     * Note ce que la caméra a fait.
     * @param zoom - 1 si elle ne zoome pas
     */
    setLens: (zoom: number) => void (lens.value = zoom),
    lens,
  };
}
