/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 15:05
 * @ Description: Liaison directe entre les deux appareils, au-dessus de Trystero
 * @ Modified by: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Modified time: Lundi 28 Décembre 2026 17:12
 */
import { joinRoom } from 'trystero';
import type { Invite } from './invite';
import { type Message, parseMessage } from './messages';

/** Pourquoi la liaison a échoué, en mots que l'interface sait expliquer. */
export type LinkProblem = 'full' | 'blocked' | 'offline';

/** Ce que la page veut savoir de la liaison. */
export interface LinkEvents {
  onJoin: () => void;
  onLeave: () => void;
  onStream?: (stream: MediaStream) => void;
  onMessage: (message: Message) => void;
  /** Donnée brute : à vérifier avant de s'en servir. */
  onPhoto?: (data: unknown) => void;
  onProblem: (problem: LinkProblem) => void;
}

/** Ce que la page peut faire avec la liaison. */
export interface Link {
  send: (message: Message) => Promise<void>;
  sendPhoto: (photo: Uint8Array<ArrayBuffer>) => Promise<void>;
  sendStream: (stream: MediaStream) => Promise<void>;
  removeStream: (stream: MediaStream) => void;
  replaceTrack: (before: MediaStreamTrack, after: MediaStreamTrack) => Promise<void>;
  close: () => Promise<void>;
}

// Nom unique : les relais publics sont partagés avec les autres applications
const APP_ID = 'jorgo69/filme-moi';

// Un appareil qui filme et un qui affiche, jamais plus
const MAX_DEVICES = 2;

/**
 * Ouvre la liaison entre les deux appareils, ordis ou téléphones.
 * Des relais publics servent seulement à se trouver ; ils voient des données chiffrées.
 * L'image, le son et les messages passent ensuite directement d'un appareil à l'autre.
 * @param invite - la salle et le secret partagés par le QR code ou le lien
 * @param events - les réactions de la page
 * @returns de quoi envoyer, remplacer une piste et fermer
 */
export function openLink(invite: Invite, events: LinkEvents): Link {
  const room = joinRoom(
    // identity « none » : rien n'est gardé dans le navigateur après la fermeture
    { appId: APP_ID, password: invite.secret, maxUsers: MAX_DEVICES, identity: 'none' },
    invite.room,
  );
  const channel = room.makeAction<Message>('message');
  // À part : une photo est longue à envoyer et ne doit pas retarder les boutons
  const photos = room.makeAction<Uint8Array<ArrayBuffer>>('photo');

  room.onUserJoin(() => events.onJoin());
  room.onUserLeave(() => events.onLeave());
  room.onPeerStream((stream) => events.onStream?.(stream));
  channel.onMessage((data) => {
    const message = parseMessage(data);
    if (message) events.onMessage(message);
  });

  photos.onMessage((data) => events.onPhoto?.(data));

  room.onError((error) => {
    // Déjà relié : l'erreur concerne un intrus ou un relais, pas notre liaison
    if (Object.keys(room.getPeers()).length > 0) return;
    if (error.code === 'room-full') events.onProblem('full');
    else if (error.code === 'peer-connect-failed') events.onProblem('blocked');
    else if (error.code === 'relay-failed') events.onProblem('offline');
  });

  return {
    send: (message) => channel.send(message),
    sendPhoto: (photo) => photos.send(photo),
    sendStream: (stream) => room.addStream(stream),
    removeStream: (stream) => room.removeStream(stream),
    replaceTrack: (before, after) => room.replaceTrack(before, after),
    close: () => room.leave(),
  };
}
