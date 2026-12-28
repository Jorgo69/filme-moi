/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 16:49
 * @ Description: Compte le temps depuis un départ, pour le voyant REC
 */
import { computed, onScopeDispose, ref, type Ref, watch } from 'vue';
import { clock } from './recording';

// Deux fois par seconde : l'affichage ne saute jamais une seconde
const PERIOD_MS = 500;

/**
 * Suit le temps écoulé.
 * @param startedAt - l'heure de départ, ou null si rien ne tourne
 * @returns ex. « 0:07 », ou null
 */
export function useClock(startedAt: Readonly<Ref<number | null>>) {
  const now = ref(Date.now());
  let timer: ReturnType<typeof setInterval> | undefined;

  watch(
    startedAt,
    (start) => {
      clearInterval(timer);
      now.value = Date.now();
      if (start !== null) timer = setInterval(() => (now.value = Date.now()), PERIOD_MS);
    },
    { immediate: true },
  );
  onScopeDispose(() => clearInterval(timer));

  return computed(() => (startedAt.value === null ? null : clock(Math.max(0, now.value - startedAt.value) / 1000)));
}
