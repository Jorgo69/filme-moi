/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 16:37
 * @ Description: Le choix du son, vu depuis l'appareil qu'on a en main
 */
import { computed, type Ref } from 'vue';

/** `here` : cet appareil. `there` : l'autre. `both` : les deux. `none` : aucun. */
export const SOUND_CHOICES = ['here', 'there', 'both', 'none'] as const;
export type SoundChoice = (typeof SOUND_CHOICES)[number];

/** Les deux micros, et comment changer chacun. */
interface TwoMics {
  mine: Readonly<Ref<boolean>>;
  theirs: Readonly<Ref<boolean>>;
  setMine: (on: boolean) => unknown;
  askTheirs: (on: boolean) => unknown;
}

/**
 * Réunit les deux micros en un seul choix.
 * Le choix affiché vient toujours de l'état réel : si l'autre refuse, rien ne change à l'écran.
 * @param mics - les deux micros
 * @returns le choix actuel et de quoi en changer
 */
export function useSound({ mine, theirs, setMine, askTheirs }: TwoMics) {
  const choice = computed<SoundChoice>(() => {
    if (mine.value) return theirs.value ? 'both' : 'here';
    return theirs.value ? 'there' : 'none';
  });

  /**
   * Applique un choix en touchant seulement au micro qui doit changer.
   * @param wanted - le choix voulu
   */
  function choose(wanted: SoundChoice): void {
    const wantMine = wanted === 'here' || wanted === 'both';
    const wantTheirs = wanted === 'there' || wanted === 'both';
    if (wantMine !== mine.value) setMine(wantMine);
    if (wantTheirs !== theirs.value) askTheirs(wantTheirs);
  }

  return { choice, choose };
}
