/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 20:45
 * @ Description: Choix du fond : l'écran, l'enregistrement et OBS reçoivent l'image déjà découpée
 */
import { computed, onScopeDispose, readonly, ref, type Ref, shallowRef, watch } from 'vue';
import { type Background, cutPhoto, openCutout } from './cutout';
import type { ReplaceBackground } from './photo';
import type { Redrawn } from './redraw';
import type { Segmenter } from './segmenter';

/** Ce qu'on découpe. */
interface BackgroundInput {
  /** Le flux reçu ; null quand plus rien n'arrive. */
  stream: Readonly<Ref<MediaStream | null>>;
  filming: Readonly<Ref<boolean>>;
}

// Un seul outil pour toute la page : son démarrage prend une seconde ou deux
let loading: Promise<Segmenter> | null = null;

/** Charge l'outil la première fois. Après un échec, le prochain appui réessaie. */
function load(): Promise<Segmenter> {
  loading ??= import('./segmenter')
    .then(({ openSegmenter }) => openSegmenter())
    .catch((error: unknown) => {
      loading = null;
      throw error;
    });
  return loading;
}

/**
 * Change le fond de l'image reçue. Sans fond choisi, rien n'est chargé ni calculé.
 * @param input - le flux reçu
 * @returns le flux à montrer, l'état et de quoi choisir
 */
export function useBackground({ stream, filming }: BackgroundInput) {
  const background = ref<Background>({ kind: 'none', color: '#2f4858' });
  const busy = ref(false);
  const failed = ref(false);
  // Le flux découpé, tant qu'il y en a un
  const cut = shallowRef<MediaStream | null>(null);
  const on = computed(() => background.value.kind !== 'none');

  let cutout: Redrawn | null = null;
  // Un choix plus récent annule celui qui attend encore
  let turn = 0;

  /** Revient à l'image d'origine. */
  function clear(): void {
    turn += 1;
    cutout?.close();
    cutout = null;
    cut.value = null;
    busy.value = false;
  }

  /** Arrête la découpe et le dit : mieux vaut un direct sans fond que pas de direct. */
  function fail(): void {
    background.value = { ...background.value, kind: 'none' };
    clear();
    failed.value = true;
  }

  /** Réunit l'image découpée et les sons reçus. */
  function compose(): void {
    // Un nouveau flux à chaque fois : c'est ce qui prévient l'écran, l'enregistrement et OBS
    if (cutout && stream.value) cut.value = new MediaStream([cutout.track, ...stream.value.getAudioTracks()]);
  }

  /** Découpe l'image en cours, si un fond est choisi. */
  async function start(): Promise<void> {
    clear();
    const track = stream.value?.getVideoTracks()[0];
    if (!on.value || !filming.value || !track) return;
    const mine = turn;
    busy.value = true;
    try {
      const segment = await load();
      if (mine !== turn) return;
      cutout = openCutout(track, segment, () => background.value, fail);
      compose();
      busy.value = false;
    } catch {
      if (mine === turn) fail();
    }
  }

  /**
   * Prépare le changement de fond d'une photo, avec le fond choisi à cet instant.
   * @returns de quoi changer le fond, ou rien si le fond est normal
   */
  function forPhoto(): ReplaceBackground | undefined {
    if (!on.value) return undefined;
    const wanted = { ...background.value };
    return async (image) => {
      try {
        return await cutPhoto(image, await load(), wanted);
      } catch {
        // La photo est gardée telle quelle, mais on le dit
        failed.value = true;
        return image;
      }
    };
  }

  // Tout de suite : l'écran ne doit jamais garder la découpe d'un flux déjà parti
  watch([stream, filming, on], () => void start(), { flush: 'sync' });
  // Une piste peut arriver ou partir sans que le flux lui-même change
  watch(
    stream,
    (current, _before, onCleanup) => {
      const follow = ({ track }: MediaStreamTrackEvent): void => (track.kind === 'video' ? void start() : compose());
      current?.addEventListener('addtrack', follow);
      current?.addEventListener('removetrack', follow);
      onCleanup(() => {
        current?.removeEventListener('addtrack', follow);
        current?.removeEventListener('removetrack', follow);
      });
    },
    { immediate: true },
  );
  onScopeDispose(clear);

  return {
    /** Le flux à montrer, à enregistrer et à envoyer à OBS. */
    shown: computed(() => cut.value ?? stream.value),
    background: readonly(background),
    busy: readonly(busy),
    failed: readonly(failed),
    forPhoto,
    /**
     * Change le fond.
     * @param change - seulement ce qui change
     */
    choose: (change: Partial<Background>): void => {
      failed.value = false;
      background.value = { ...background.value, ...change };
    },
  };
}
