/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 20:45
 * @ Description: Redessine la vidéo avec ses réglages, pour l'enregistrer telle qu'on la voit
 * @ Modified by: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Modified time: Lundi 28 Décembre 2026 20:45
 */
import { type Look, paint } from './look';
import { redraw, type Redrawn } from './redraw';

/**
 * Redessine une piste avec ses réglages. Utilisé seulement si un réglage a été touché.
 * @param source - l'image reçue
 * @param look - donne les réglages du moment : ils peuvent changer en cours de route
 * @returns la nouvelle piste
 */
export function openPainter(source: MediaStreamTrack, look: () => Look): Redrawn {
  return redraw(source, (context, video, size) => paint(context, video, size, look()));
}
