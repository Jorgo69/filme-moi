# src

Le code du site : une seule page, qui affiche ou filme selon le lien.

## Fichiers

| Fichier | Rôle | Auteur | Date |
|---|---|---|---|
| `main.ts` | Démarre l'application | Ibra Le Jorgo | 28/12/2026 |
| `App.vue` | Choisit le rôle : afficher ou filmer | Ibra Le Jorgo | 28/12/2026 |
| `styles.css` | Couleurs et règles communes | Ibra Le Jorgo | 28/12/2026 |
| `env.d.ts` | Types ajoutés par Vite | Ibra Le Jorgo | 28/12/2026 |
| `link/` | Invitation, messages et liaison directe | Ibra Le Jorgo | 28/12/2026 |
| `media/` | Caméra et micro de l'appareil | Ibra Le Jorgo | 28/12/2026 |
| `pages/` | Les deux pages et leur logique | Ibra Le Jorgo | 28/12/2026 |
| `components/` | Design system | Ibra Le Jorgo | 28/12/2026 |
| `pwa/` | Installation comme une application | Ibra Le Jorgo | 28/12/2026 |
| `storage.ts` | Garde un réglage dans le navigateur | Ibra Le Jorgo | 28/12/2026 |
| `i18n/` | Textes, une langue par fichier | Ibra Le Jorgo | 28/12/2026 |

## Historique

- **28/12/2026** : étape 1, QR code, image et son en direct, plein écran.
- **28/12/2026** : base commune, deux appareils égaux au lieu de « ordi » et « téléphone ».
- **28/12/2026** : installation comme une application.
- **28/12/2026** : réglages de l’image et quatre langues.

## Décisions

- Pas de routeur : deux pages seulement, choisies par la fin du lien.
- La logique est dans des fichiers `.ts` testables, les `.vue` ne font que l’affichage.
