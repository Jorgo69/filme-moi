# .github/workflows

Tâches lancées automatiquement par GitHub.

## Fichiers

| Fichier | Rôle | Auteur | Date |
|---|---|---|---|
| `deploy.yml` | Teste, construit et publie le site à chaque envoi sur `main` | Ibra Le Jorgo | 28/12/2026 |
| `tests.yml` | Teste chaque pull request, sans publier | Ibra Le Jorgo | 28/12/2026 |

## Historique

- **28/12/2026** : première version.
- **28/12/2026** : les guides seuls ne republient plus le site.

## Décisions

- Les essais dans le navigateur restent sur l'ordi : ils dépendent de relais publics, une panne chez eux bloquerait la mise en ligne.
- Pas de README directement dans `.github/` : GitHub l'afficherait à la place de celui du projet.
