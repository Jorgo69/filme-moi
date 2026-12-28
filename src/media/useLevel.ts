/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 16:37
 * @ Description: Mesure le volume d'un micro, pour montrer qu'il capte vraiment
 */
import { onScopeDispose, readonly, ref, type Ref, watch } from 'vue';

// 10 mesures par seconde : assez vivant à l'œil, presque rien pour le processeur
const PERIOD_MS = 100;

/**
 * Transforme des échantillons en niveau visible.
 * @param samples - valeurs du son entre -1 et 1
 * @returns un niveau entre 0 (silence) et 1 (fort)
 */
export function levelOf(samples: Float32Array): number {
  let sum = 0;
  for (const sample of samples) sum += sample * sample;
  const rms = Math.sqrt(sum / samples.length);
  // Une voix normale reste autour de 0,1 : on agrandit pour que la barre bouge bien
  return Math.min(1, rms * 5);
}

/**
 * Suit le volume d'un flux, sans le jouer.
 * @param stream - le flux à mesurer
 * @param on - true si ce micro est ouvert ; sinon le niveau reste à 0
 * @returns le niveau entre 0 et 1
 */
export function useLevel(stream: Ref<MediaStream | null>, on: Ref<boolean>) {
  const level = ref(0);
  let stop = (): void => {};

  /** Branche la mesure sur la piste son actuelle. */
  function start(): void {
    stop();
    const current = stream.value;
    if (!current || !on.value) return;

    // Le son peut arriver après l'image : on se rebranche dès qu'une piste s'ajoute
    current.addEventListener('addtrack', start);
    stop = () => current.removeEventListener('addtrack', start);
    if (current.getAudioTracks().length === 0) return;

    const context = new AudioContext();
    const analyser = context.createAnalyser();
    const samples = new Float32Array(analyser.fftSize);
    context.createMediaStreamSource(current).connect(analyser);
    const timer = setInterval(() => {
      // Le navigateur bloque l'audio avant le premier appui sur la page
      if (context.state === 'suspended') void context.resume();
      analyser.getFloatTimeDomainData(samples);
      level.value = levelOf(samples);
    }, PERIOD_MS);

    stop = () => {
      current.removeEventListener('addtrack', start);
      clearInterval(timer);
      void context.close();
      level.value = 0;
      // Fermer deux fois le même son provoque une erreur
      stop = () => {};
    };
  }

  watch([stream, on], start, { immediate: true });
  onScopeDispose(() => stop());

  return readonly(level);
}
