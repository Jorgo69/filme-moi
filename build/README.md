# build

Ce qui sert à construire le site, pas à le faire tourner.

## Fichiers

| Fichier | Rôle | Auteur | Date |
|---|---|---|---|
| `offline.ts` | Plugin Vite : ajoute la liste des fichiers à `sw.js` | Ibra Le Jorgo | 28/12/2026 |
| `sw.js` | Service worker : ouvre le site sans internet | Ibra Le Jorgo | 28/12/2026 |

## Historique

- **28/12/2026** : création.

## Décisions

- **Internet d’abord** pour la page : la dernière version s’ouvre toujours, sans message de mise à jour. Une page déjà ouverte n’est jamais rechargée, une vidéo en cours ne risque rien.
- **L’adresse n’est jamais gardée** : elle peut contenir le secret d’un lien.
- Seules les copies `filme-moi-…` sont effacées : la mémoire est commune à tous les sites de `jorgo69.github.io`.
- Écrit à la main : une bibliothèque serait plus longue que ces quelques lignes. En JavaScript, car le navigateur lit `sw.js` à part du reste.
