/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 16:37
 * @ Description: Le micro de l'appareil qui affiche : ouvert seulement si la personne accepte
 */
import { onScopeDispose, readonly, ref, shallowRef } from 'vue';
import { closeMedia, type MediaProblem, openMic, toMediaProblem } from './media';

/**
 * Gère un micro seul, fermé au départ.
 * @param onChange - appelé quand le micro s'ouvre ou se ferme vraiment
 * @returns l'état du micro et les actions
 */
export function useOwnMic(onChange: () => void) {
  const stream = shallowRef<MediaStream | null>(null);
  const on = ref(false);
  const asked = ref(false);
  const problem = ref<MediaProblem | null>(null);

  // Passe à true quand la personne ouvre elle-même le micro sur cet appareil
  let accepted = false;
  // Change à chaque demande : une ouverture trop tardive est reconnue et refermée
  let turn = 0;

  /** Ferme le micro ; le voyant du navigateur s'éteint. */
  function close(): void {
    turn += 1;
    if (stream.value) closeMedia(stream.value);
    stream.value = null;
    if (!on.value) return;
    on.value = false;
    onChange();
  }

  /**
   * Ouvre ou ferme le micro, à la demande de la personne devant cet appareil.
   * @param wanted - true pour ouvrir
   */
  async function set(wanted: boolean): Promise<void> {
    asked.value = false;
    problem.value = null;
    if (!wanted) return close();
    if (on.value) return;

    turn += 1;
    const mine = turn;
    try {
      const track = await openMic();
      if (mine !== turn) return track.stop();
      accepted = true;
      // Le système peut reprendre le micro (appel, autre application)
      track.addEventListener('ended', close, { once: true });
      stream.value = new MediaStream([track]);
      on.value = true;
      onChange();
    } catch (error) {
      if (mine === turn) problem.value = toMediaProblem(error);
    }
  }

  /**
   * Répond à une demande venue de l'autre appareil.
   * @param wanted - true si l'autre veut ce micro
   */
  function obey(wanted: boolean): void {
    // Respect : personne ne peut écouter à distance un micro jamais ouvert ici
    if (wanted && !accepted) asked.value = true;
    else void set(wanted);
  }

  /** Oublie tout quand la liaison se coupe : l'accord ne vaut que pour cette fois. */
  function reset(): void {
    close();
    accepted = false;
    asked.value = false;
    problem.value = null;
  }

  onScopeDispose(reset);

  return { stream, on: readonly(on), asked: readonly(asked), problem: readonly(problem), set, obey, reset };
}
