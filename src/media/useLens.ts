/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 20:45
 * @ Description: Suit le zoom voulu et le demande à la caméra, un changement à la fois
 */
import { onScopeDispose, watch } from 'vue';
import { zoomCamera } from './lens';

// La caméra met du temps à bouger : on attend que le doigt s'arrête. L'écran, lui, agrandit tout de suite
const WAIT_MS = 250;

/** Ce dont le zoom a besoin. */
interface LensInput {
  /** La caméra ouverte, s'il y en a une. */
  camera: () => MediaStreamTrack | undefined;
  /** Le zoom voulu. */
  wanted: () => number;
  /** Reçoit le zoom vraiment fait par la caméra. */
  onZoom: (zoom: number) => void;
}

/**
 * Garde la caméra au zoom voulu.
 * @param input - la caméra, le zoom et la réaction
 * @returns de quoi recommencer, quand la caméra a changé
 */
export function useLens({ camera, wanted, onZoom }: LensInput) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let running = false;
  let again = false;

  /** Applique le zoom. Une demande arrivée pendant l'attente est faite juste après. */
  async function apply(): Promise<void> {
    if (running) {
      again = true;
      return;
    }
    running = true;
    do {
      again = false;
      const track = camera();
      // Un refus n'est pas grave : l'image sera seulement agrandie
      const zoom = track ? await zoomCamera(track, wanted()).catch(() => 1) : 1;
      if (track === camera()) onZoom(zoom);
      else again = true;
    } while (again);
    running = false;
  }

  watch(wanted, () => {
    clearTimeout(timer);
    timer = setTimeout(() => void apply(), WAIT_MS);
  });
  onScopeDispose(() => clearTimeout(timer));

  return { apply };
}
