/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 17:12
 * @ Description: Prend la photo sur l'appareil qui filme et l'envoie à l'autre
 */
import { readonly, ref } from 'vue';
import { takePhoto } from '../media/photo';

/** Ce dont la photo a besoin. */
interface PhotoInput {
  /** La caméra ouverte, s'il y en a une. */
  camera: () => MediaStreamTrack | undefined;
  /** Envoie la photo à l'autre appareil. */
  send: (photo: Uint8Array<ArrayBuffer>) => Promise<void> | undefined;
}

/**
 * Prend une photo à la demande de l'un ou l'autre appareil.
 * @param input - la caméra et l'envoi
 * @returns le nombre de photos prises (pour le flash), l'échec éventuel et l'action
 */
export function usePhoto({ camera, send }: PhotoInput) {
  const count = ref(0);
  const failed = ref(false);
  let busy = false;

  /** Prend une photo. Sans caméra ouverte, ne fait rien : une photo n'allume jamais la caméra. */
  async function take(): Promise<void> {
    const track = camera();
    if (!track || busy) return;
    busy = true;
    failed.value = false;
    try {
      const photo = await takePhoto(track);
      // Le flash part même si l'autre l'a demandée : la personne filmée doit toujours le voir
      count.value += 1;
      await send(photo);
    } catch {
      failed.value = true;
    } finally {
      busy = false;
    }
  }

  return { count: readonly(count), failed: readonly(failed), take };
}
