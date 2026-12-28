/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 18:40
 * @ Description: Liaison qui se relance toute seule après un échec, pour OBS
 */
import type { Invite } from './invite';
import { type Link, type LinkEvents, openLink } from './link';

// Assez long pour laisser partir une ancienne page qui occupe encore la place
const RETRY_MS = 5000;

/** Une liaison qu'on garde ouverte ; `current` est null pendant l'attente entre deux essais. */
export interface KeptLink {
  current: () => Link | null;
  close: () => void;
}

/**
 * Ouvre une liaison et recommence tant qu'elle échoue.
 * Dans OBS, personne n'est là pour recharger la page : elle doit se débrouiller seule.
 * @param invite - la salle et le secret
 * @param events - les réactions de la page ; `onProblem` est prévenu à chaque échec
 * @returns la liaison du moment, et de quoi fermer pour de bon
 */
export function keepLink(invite: Invite, events: LinkEvents): KeptLink {
  let link: Link | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let closed = false;

  /** Essaie une fois. */
  function open(): void {
    timer = undefined;
    if (closed) return;
    link = openLink(invite, {
      ...events,
      onProblem: (problem) => {
        // Plusieurs relais peuvent échouer en même temps : un seul nouvel essai suffit
        if (closed || timer !== undefined) return;
        events.onProblem(problem);
        void link?.close().catch(() => undefined);
        link = null;
        timer = setTimeout(open, RETRY_MS);
      },
    });
  }

  open();

  return {
    current: () => link,
    close: () => {
      closed = true;
      clearTimeout(timer);
      void link?.close().catch(() => undefined);
      link = null;
    },
  };
}
