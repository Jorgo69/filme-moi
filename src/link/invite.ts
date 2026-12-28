/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 15:05
 * @ Description: Crée et lit les liens : celui qui fait filmer et celui d'OBS
 * @ Modified by: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Modified time: Lundi 28 Décembre 2026 18:41
 */
import { z } from 'zod';

/**
 * Une invitation relie deux appareils.
 * `room` sert à se trouver, `secret` chiffre la mise en relation.
 */
const inviteSchema = z.object({
  room: z.string().regex(/^[\w-]{16}$/),
  secret: z.string().regex(/^[\w-]{32}$/),
});

export type Invite = z.infer<typeof inviteSchema>;

/** `film` : le lien du QR code, pour filmer. `obs` : le lien d'OBS, pour regarder seulement. */
export type LinkKind = 'film' | 'obs';

// Tout est placé après le « # » : le navigateur n'envoie jamais cette partie au site
const PREFIX: Record<LinkKind, string> = { film: '#/t/', obs: '#/o/' };

/**
 * Tire des octets au hasard et les écrit en texte utilisable dans un lien.
 * @param bytes - nombre d'octets, multiple de 3 pour éviter le remplissage « = »
 * @returns le texte en base64url
 */
function randomText(bytes: number): string {
  const values = crypto.getRandomValues(new Uint8Array(bytes));
  return btoa(String.fromCharCode(...values)).replaceAll('+', '-').replaceAll('/', '_');
}

/**
 * Crée une invitation impossible à deviner.
 * @returns une salle (12 octets) et un secret (24 octets) tirés au hasard
 */
export function createInvite(): Invite {
  return { room: randomText(12), secret: randomText(24) };
}

/**
 * Construit le lien que l'autre appareil va ouvrir.
 * @param invite - l'invitation à partager
 * @param pageUrl - l'adresse de la page ouverte sur cet appareil
 * @param lanOrigin - l'adresse de cet appareil sur le wifi, si on est en développement
 * @param kind - à quoi sert le lien
 * @returns le lien complet à mettre dans le QR code
 */
export function inviteUrl(invite: Invite, pageUrl: string, lanOrigin: string | null, kind: LinkKind = 'film'): string {
  const page = new URL(pageUrl);
  // « localhost » désignerait l'autre appareil lui-même : on met l'adresse du wifi
  const origin = lanOrigin && page.hostname === 'localhost' ? lanOrigin : page.origin;

  return `${origin}${page.pathname}${PREFIX[kind]}${inviteCode(invite)}`;
}

/**
 * Écrit l'invitation en un seul mot, pour un lien ou pour la garder.
 * @param invite - l'invitation
 * @returns « salle.secret »
 */
export function inviteCode(invite: Invite): string {
  return `${invite.room}.${invite.secret}`;
}

/**
 * Relit une invitation écrite par `inviteCode`.
 * @param code - le texte à vérifier
 * @returns l'invitation, ou null si le texte est abîmé
 */
export function readCode(code: string): Invite | null {
  const [room, secret, extra] = code.split('.');
  const result = inviteSchema.safeParse({ room, secret });

  return result.success && extra === undefined ? result.data : null;
}

/**
 * Lit l'invitation dans l'adresse de la page.
 * @param hash - la partie de l'adresse après le « # »
 * @param kind - la sorte de lien attendue
 * @returns l'invitation, ou null si le lien est absent ou abîmé
 */
export function readInvite(hash: string, kind: LinkKind = 'film'): Invite | null {
  return hash.startsWith(PREFIX[kind]) ? readCode(hash.slice(PREFIX[kind].length)) : null;
}

/**
 * Dit à quoi sert l'adresse, même si le lien est abîmé.
 * @param hash - la partie de l'adresse après le « # »
 * @returns la sorte de lien, ou null pour la page ordinaire
 */
export function linkKind(hash: string): LinkKind | null {
  if (hash.startsWith(PREFIX.film)) return 'film';
  return hash.startsWith(PREFIX.obs) ? 'obs' : null;
}
