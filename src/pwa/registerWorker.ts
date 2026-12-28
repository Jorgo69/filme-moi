/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 19:58
 * @ Description: Active l'ouverture sans internet
 */

/**
 * Demande au navigateur de garder une copie du site.
 * En cas de refus (navigation privée, vieux navigateur), le site marche comme avant.
 * @returns true si c'est accepté
 */
export async function registerWorker(): Promise<boolean> {
  // Absent sur une page non sécurisée, malgré ce que disent les types
  if (!('serviceWorker' in navigator)) return false;
  try {
    await navigator.serviceWorker.register('./sw.js');
    return true;
  } catch {
    return false;
  }
}
