# tests/unit

Tests rapides de la logique (Vitest).

## Fichiers

| Fichier | Rôle | Auteur | Date |
|---|---|---|---|
| `invite.test.ts` | Lien d’invitation | Ibra Le Jorgo | 28/12/2026 |
| `messages.test.ts` | Messages acceptés et refusés | Ibra Le Jorgo | 28/12/2026 |
| `media.test.ts` | Caméra et erreurs | Ibra Le Jorgo | 28/12/2026 |
| `link.test.ts` | Réglages de sécurité de la liaison | Ibra Le Jorgo | 28/12/2026 |
| `viewer.test.ts` | Logique de l’appareil qui affiche | Ibra Le Jorgo | 28/12/2026 |
| `source.test.ts` | Logique de l’appareil qui filme | Ibra Le Jorgo | 28/12/2026 |
| `i18n.test.ts` | Choix de la langue | Ibra Le Jorgo | 28/12/2026 |
| `fakes.ts` | Fausses pistes et faux flux | Ibra Le Jorgo | 28/12/2026 |
| `sound.test.ts` | Choix du son, micro et niveau | Ibra Le Jorgo | 28/12/2026 |
| `recorder.test.ts` | Enregistrement : morceaux, refus, erreurs | Ibra Le Jorgo | 28/12/2026 |
| `photo.test.ts` | Vérification d’une photo reçue | Ibra Le Jorgo | 28/12/2026 |
| `prompt.test.ts` | Texte à lire : partage, conflits, défilement | Ibra Le Jorgo | 28/12/2026 |
| `obs.test.ts` | Lien OBS : secret à part, regarder seulement, nouvel essai | Ibra Le Jorgo | 28/12/2026 |
| `install.test.ts` | Installation et ouverture sans internet | Ibra Le Jorgo | 28/12/2026 |
| `picture.test.ts` | Réglages de l’image et zoom de la caméra | Ibra Le Jorgo | 28/12/2026 |
| `background.test.ts` | Choix du fond | Ibra Le Jorgo | 28/12/2026 |

## Historique

- **28/12/2026** : 52 tests, 92 % des lignes couvertes.
- **28/12/2026** : 68 tests, 96 % des lignes couvertes.
- **28/12/2026** : 90 tests.
- **28/12/2026** : 108 tests.
- **28/12/2026** : 114 tests.
- **28/12/2026** : 121 tests.
- **28/12/2026** : 134 tests.
- **28/12/2026** : 147 tests.
- **28/12/2026** : 165 tests.
- **28/12/2026** : 172 tests.

## Décisions

- La caméra et Trystero sont remplacés par des faux ici ; le vrai trajet est vérifié dans `e2e/`.
