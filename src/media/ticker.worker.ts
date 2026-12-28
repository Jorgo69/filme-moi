/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 20:45
 * @ Description: Donne le rythme des images, même quand l'onglet est caché
 */
// Dans la page, le navigateur ralentit les minuteurs d'un onglet caché à un par seconde. Pas ici.
setInterval(() => postMessage(null), 1000 / 30);
