/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 20:30
 * @ Description: Lit ou garde un réglage dans le navigateur
 */

/**
 * Lit ou change ce qui est gardé. Le navigateur peut l'interdire :
 * le site marche alors quand même, mais oublie le réglage à la fermeture.
 * @param change - ce qu'on fait avec le stockage
 * @returns le résultat, ou null si c'est interdit
 */
export function withStorage<T>(change: (storage: Storage) => T): T | null {
  try {
    return change(window.localStorage);
  } catch {
    return null;
  }
}
