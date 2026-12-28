/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 20:45
 * @ Description: Le vrai zoom de la caméra, plus net qu'une image agrandie
 */

// Absent des types officiels, mais connu de Chrome sur Android et de Safari sur iPhone
type ZoomRange = { zoom?: { min: number; max: number } };
type ZoomValue = { zoom?: number };

// Le zoom de départ de chaque caméra : un téléphone compte à partir de 1, d'autres appareils à partir de 100
const starts = new WeakMap<MediaStreamTrack, number>();

/**
 * Zoome avec la caméra, autant qu'elle le peut.
 * @param track - la caméra ouverte
 * @param wanted - le zoom voulu, 1 = tel qu'à l'ouverture
 * @returns le zoom vraiment fait ; 1 si cette caméra ne sait pas zoomer
 */
export async function zoomCamera(track: MediaStreamTrack, wanted: number): Promise<number> {
  const range = (track.getCapabilities?.() as ZoomRange | undefined)?.zoom;
  const now = (track.getSettings() as ZoomValue).zoom;
  if (!range || now === undefined || now <= 0) return 1;

  const start = starts.get(track) ?? now;
  starts.set(track, start);
  const value = Math.max(start, Math.min(range.max, start * wanted));
  // Rien à changer : ne pas déranger la caméra
  if (Math.abs(value - now) > start / 100) {
    const zoom = { advanced: [{ zoom: value } as MediaTrackConstraintSet] };
    // Garder aussi la taille d'image demandée. Chrome refuse les deux ensemble, et la garde tout seul
    await track.applyConstraints({ ...track.getConstraints(), ...zoom }).catch(() => track.applyConstraints(zoom));
  }
  return Math.max(1, ((track.getSettings() as ZoomValue).zoom ?? start) / start);
}
