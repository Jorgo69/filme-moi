/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 17:24
 * @ Description: Fait défiler le texte à la vitesse de lecture
 */
import { onScopeDispose, type Ref, watch } from 'vue';

/** Ce qui commande le défilement. */
interface ScrollInput {
  /** La zone qui défile. */
  box: Readonly<Ref<HTMLElement | null>>;
  /** Le texte seul, sans l'espace vide à la fin. */
  content: Readonly<Ref<HTMLElement | null>>;
  text: () => string;
  /** Mots par minute. */
  speed: () => number;
  running: () => boolean;
  restarts: () => number;
}

/**
 * Convertit une vitesse de lecture en vitesse à l'écran.
 * Se baser sur les mots donne le même rythme quelle que soit la taille des lettres ou de l'écran.
 * @param text - le texte affiché
 * @param height - sa hauteur en pixels
 * @param wordsPerMinute - la vitesse de lecture
 * @returns des pixels par seconde
 */
export function scrollSpeed(text: string, height: number, wordsPerMinute: number): number {
  const words = text.split(/\s+/).filter(Boolean).length;
  return words === 0 ? 0 : (height * wordsPerMinute) / 60 / words;
}

/**
 * Fait défiler le texte tant que `running` est vrai.
 * La personne peut aussi le bouger au doigt : le défilement repart de là.
 * @param input - la zone et les réglages
 */
export function usePromptScroll({ box, content, text, speed, running, restarts }: ScrollInput): void {
  let frame = 0;
  let last = 0;
  // Gardée à part : certains navigateurs arrondissent scrollTop, et un texte lent resterait immobile
  let position = 0;

  /** Avance un peu à chaque image de l'écran. */
  function step(now: number): void {
    const [area, words] = [box.value, content.value];
    if (area && words) {
      // Bougé à la main depuis la dernière image
      if (Math.abs(area.scrollTop - position) > 2) position = area.scrollTop;
      // Page cachée puis revenue : on ne rattrape pas le temps passé
      const seconds = Math.min(0.1, (now - last) / 1000);
      position = Math.min(area.scrollHeight - area.clientHeight, position + scrollSpeed(text(), words.offsetHeight, speed()) * seconds);
      area.scrollTop = position;
    }
    last = now;
    frame = requestAnimationFrame(step);
  }

  /** Revient au début du texte. */
  function toTop(): void {
    position = 0;
    if (box.value) box.value.scrollTop = 0;
  }

  watch(
    running,
    (on) => {
      cancelAnimationFrame(frame);
      if (!on) return;
      const area = box.value;
      // Déjà à la fin : lancer veut dire relire
      if (area && area.scrollTop > 0 && area.scrollTop >= area.scrollHeight - area.clientHeight - 2) toTop();
      last = performance.now();
      frame = requestAnimationFrame(step);
    },
    { immediate: true },
  );
  watch([restarts, text], toTop);
  onScopeDispose(() => cancelAnimationFrame(frame));
}
