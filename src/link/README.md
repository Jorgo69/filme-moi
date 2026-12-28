# src/link

Tout ce qui relie les deux appareils.

## Fichiers

| Fichier | Rôle | Auteur | Date |
|---|---|---|---|
| `invite.ts` | Crée et lit le lien d'invitation | Ibra Le Jorgo | 28/12/2026 |
| `messages.ts` | Messages autorisés, vérifiés avec Zod | Ibra Le Jorgo | 28/12/2026 |
| `link.ts` | Liaison directe au-dessus de Trystero | Ibra Le Jorgo | 28/12/2026 |
| `keepLink.ts` | Liaison qui se relance seule, pour OBS | Ibra Le Jorgo | 28/12/2026 |

## Historique

- **28/12/2026** : création, essayée entre deux navigateurs séparés.
- **28/12/2026** : messages `camera`, `mic`, `stop` et `state` valables dans les deux sens.
- **28/12/2026** : messages `viewer` (micro de l'appareil qui affiche) et `idle` (rien n'est envoyé, mais on reste relié).
- **28/12/2026** : message `record`, et durée d'enregistrement dans `viewer`.
- **28/12/2026** : message `photo`, et un canal à part pour envoyer la photo.
- **28/12/2026** : message `prompt` : le texte à lire et ses réglages.
- **28/12/2026** : lien OBS (`#/o/`), avec sa propre salle et son propre secret.

## Décisions

- **Trystero** : évite d’avoir un serveur. Des relais publics servent à se trouver, avec des données chiffrées.
- **Secret après le `#`** : le navigateur n’envoie jamais cette partie au site.
- **2 appareils maximum** et aucune identité gardée dans le navigateur.
- `link.ts` est le seul fichier qui connaît Trystero : on peut changer d’outil sans toucher au reste.
