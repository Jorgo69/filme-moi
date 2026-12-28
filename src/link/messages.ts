/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 15:05
 * @ Description: Messages échangés entre les deux appareils, vérifiés avec Zod
 * @ Modified by: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Modified time: Lundi 28 Décembre 2026 17:24
 */
import { z } from 'zod';

export const facingSchema = z.enum(['user', 'environment']);
export const cameraSchema = z.enum(['user', 'environment', 'off']);

/** `user` = caméra avant, `environment` = caméra arrière (noms du navigateur). */
export type Facing = z.infer<typeof facingSchema>;

/** Caméra ouverte, ou `off` quand on envoie seulement le son. */
export type Camera = z.infer<typeof cameraSchema>;

/** Longueur maximum du texte à lire : plus d'une heure de lecture. */
export const PROMPT_MAX = 60_000;
/** Vitesse en mots par minute, et taille des lettres en pixels. */
export const PROMPT_SPEED = { min: 60, max: 260 } as const;
export const PROMPT_SIZE = { min: 20, max: 72 } as const;

// Où le texte s'affiche : l'appareil qui filme, celui qui affiche, les deux ou aucun
const placeSchema = z.enum(['source', 'viewer', 'both', 'none']);
export type PromptPlace = z.infer<typeof placeSchema>;

// `restarts` compte les retours au début ; `version` grandit à chaque changement
const promptSchema = z.strictObject({
  text: z.string().max(PROMPT_MAX),
  place: placeSchema,
  running: z.boolean(),
  speed: z.number().min(PROMPT_SPEED.min).max(PROMPT_SPEED.max),
  size: z.number().min(PROMPT_SIZE.min).max(PROMPT_SIZE.max),
  restarts: z.int().nonnegative(),
  version: z.int().nonnegative(),
});

/** Le texte à lire et ses réglages, identiques sur les deux appareils. */
export type Prompt = z.infer<typeof promptSchema>;

/**
 * Tous les messages possibles. Pour en ajouter un, il suffit d'ajouter une ligne ici.
 * - `state` : l'appareil qui filme dit ce qu'il envoie vraiment
 * - `idle` : l'appareil qui filme a tout coupé, mais reste relié
 * - `viewer` : l'appareil qui affiche dit si son micro est ouvert, depuis combien de temps il
 *   enregistre (en ms, ou null), et s'il attend un appui pour enregistrer
 * - `record` : demande à l'appareil qui affiche d'enregistrer ou d'arrêter
 * - `photo` : demande une photo à l'appareil qui filme
 * - `prompt` : le texte à lire et ses réglages, changés par l'un ou l'autre
 * - `camera`, `mic` et `stop` : un appareil demande un changement à l'autre
 */
const messageSchema = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('state'), camera: cameraSchema, mic: z.boolean(), canFlip: z.boolean() }),
  z.strictObject({ type: z.literal('idle') }),
  z.strictObject({ type: z.literal('viewer'), mic: z.boolean(), recordedMs: z.int().nonnegative().nullable(), recordAsked: z.boolean() }),
  z.strictObject({ type: z.literal('record'), on: z.boolean() }),
  z.strictObject({ type: z.literal('photo') }),
  promptSchema.extend({ type: z.literal('prompt') }),
  z.strictObject({ type: z.literal('camera'), to: cameraSchema }),
  z.strictObject({ type: z.literal('mic'), on: z.boolean() }),
  z.strictObject({ type: z.literal('stop') }),
]);

export type Message = z.infer<typeof messageSchema>;

/**
 * Vérifie un message reçu : on ne fait jamais confiance à ce qui vient de l'autre appareil.
 * @param data - la donnée brute reçue
 * @returns le message, ou null s'il est inconnu ou mal formé
 */
export function parseMessage(data: unknown): Message | null {
  const result = messageSchema.safeParse(data);
  return result.success ? result.data : null;
}
