# src/i18n

Les textes du site.

## Fichiers

| Fichier | Rôle | Auteur | Date |
|---|---|---|---|
| `index.ts` | Choix de la langue, phrases composées | Ibra Le Jorgo | 28/12/2026 |
| `ar.ts` | Arabe | Karam Rabie | 02/01/2027 |
| `en.ts` | Anglais, le modèle | Ibra Le Jorgo | 28/12/2026 |
| `fr.ts` | Français | Ibra Le Jorgo | 28/12/2026 |
| `es.ts` | Espagnol | Ibra Le Jorgo | 28/12/2026 |
| `pt.ts` | Portugais (Brésil) | Ibra Le Jorgo | 28/12/2026 |

## Historique

- **28/12/2026** : création.
- **28/12/2026** : espagnol, portugais, un fichier par langue, et choix de la langue.
- **02/01/2027** : arabe, lu de droite à gauche (`dir` dans `LANGUAGES`).

## Décisions

- Pas de bibliothèque : peu de textes.
- L’anglais sert de modèle, TypeScript refuse une traduction oubliée.
- Changer de langue ne recharge pas la page : la liaison et le QR code restent.
- Pour ajouter une langue : copier `fr.ts`, traduire, et ajouter une ligne dans `LANGUAGES`.
- L’espagnol et le portugais n’ont pas été relus par une personne dont c’est la langue.
