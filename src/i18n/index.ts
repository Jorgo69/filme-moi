/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 15:06
 * @ Description: Choix de la langue : celle de la personne, sinon celle du navigateur
 * @ Modified by: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Modified time: Lundi 28 Décembre 2026 20:30
 * @ Modified by: Karam Rabie (Ka2410)
 */
import { reactive, readonly, ref } from 'vue';
import type { SoundChoice } from '../pages/useSound';
import { withStorage } from '../storage';
import { ar } from './ar';
import { en, type Texts } from './en';
import { es } from './es';
import { fr } from './fr';
import { pt } from './pt';

/** Les langues, avec leur nom écrit dans la langue elle-même. Pour en ajouter une : un fichier et une ligne ici. */
export const LANGUAGES = {
  ar: { name: 'العربية', texts: ar, dir: 'rtl' },
  en: { name: 'English', texts: en, dir: 'ltr' },
  es: { name: 'Español', texts: es, dir: 'ltr' },
  fr: { name: 'Français', texts: fr, dir: 'ltr' },
  pt: { name: 'Português', texts: pt, dir: 'ltr' },
} as const;
export type Language = keyof typeof LANGUAGES;

const STORAGE_KEY = 'filme-moi:language';

/**
 * Trouve une langue connue.
 * @param code - la langue du navigateur ou celle gardée, ex. « fr-BJ »
 * @returns la langue, ou l'anglais si on ne la connaît pas
 */
export function languageFor(code: string): Language {
  const short = code.toLowerCase().split('-')[0]!;
  return Object.hasOwn(LANGUAGES, short) ? (short as Language) : 'en';
}

const current = ref<Language>('en');

/** La langue affichée. */
export const language = readonly(current);

/** Les textes affichés. Changer de langue met la page à jour sans la recharger : la liaison continue. */
export const t: Texts = reactive({ ...en });

/**
 * Affiche une langue.
 * @param next - la langue voulue
 */
function show(next: Language): void {
  current.value = next;
  Object.assign(t, LANGUAGES[next].texts);
  // Pour les lecteurs d'écran, et le sens de lecture (l'arabe se lit de droite à gauche)
  document.documentElement.lang = next;
  document.documentElement.dir = LANGUAGES[next].dir;
}

/**
 * Change de langue et retient ce choix sur cet appareil.
 * @param next - la langue choisie par la personne
 */
export function setLanguage(next: Language): void {
  show(next);
  withStorage((storage) => storage.setItem(STORAGE_KEY, next));
}

show(languageFor(withStorage((storage) => storage.getItem(STORAGE_KEY)) ?? navigator.language));

/**
 * Dit en clair ce qui tourne en ce moment.
 * @param texts - la langue choisie
 * @param camera - true si une caméra filme
 * @param sound - d'où vient le son, vu de cet appareil
 * @returns ex. « En direct · caméra · son des deux »
 */
export function liveLabel(texts: Texts, camera: boolean, sound: SoundChoice): string {
  return [texts.live, ...(camera ? [texts.liveCamera] : []), texts.liveSound[sound]].join(' · ');
}

/**
 * Écrit la taille d'un fichier.
 * @param texts - la langue choisie
 * @param bytes - la taille
 * @returns ex. « 12,4 Mo »
 */
export function sizeLabel(texts: Texts, bytes: number): string {
  if (bytes < 1_000_000) return `${Math.max(1, Math.round(bytes / 1000))} ${texts.units.kilo}`;
  return `${(bytes / 1_000_000).toFixed(1).replace('.', texts.units.decimal)} ${texts.units.mega}`;
}
