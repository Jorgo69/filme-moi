# Contribuer

[English](CONTRIBUTING.md)

Merci de ton aide. Les issues et les pull requests sont bienvenues en français ou en anglais, et les petites sont le meilleur moyen de commencer.

## Installer

Il faut Node 22.

```bash
git clone https://github.com/TON-NOM/filme-moi.git
cd filme-moi
npm install
npm run dev
```

Ouvre `https://localhost:5443` et accepte le certificat local.

**Pas de deuxième appareil ?** Copie le lien de la page et ouvre-le dans un autre onglet. Si ton ordi n'a pas de caméra, lance Chrome avec `--use-fake-device-for-media-stream --use-fake-ui-for-media-stream` : il joue une image de test et des bips.

Recharge la page pour voir un changement : la mise à jour automatique est coupée, car elle effacerait les enregistrements pas encore sauvés.

## Vérifier ton changement

| Commande | Rôle | Quand |
|---|---|---|
| `npm run types` | Vérifie les types | Toujours |
| `npm test` | Tests rapides, sans caméra ni réseau | Toujours |
| `npm run test:e2e` | Relie deux vraies pages ; internet nécessaire | Si tu touches à la liaison, à la caméra ou à l'enregistrement |

Pour la dernière, installe le navigateur une fois : `npx playwright install chromium`. GitHub lance les deux premières sur chaque pull request.

## Proposer

1. Pour une nouvelle fonction, ouvre d'abord une issue : personne ne travaille pour rien. Pour un bug ou une faute, passe directement à la pull request.
2. Crée une branche : `git switch -c fix/nom-court`.
3. Écris le message de commit sous la forme `type: ce qui change`, avec `feat`, `fix`, `docs`, `test` ou `refactor`.
4. Ouvre la pull request. Dis ce que tu as testé, et sur quels appareils.

## Règles du projet

- **Simple d'abord.** Chaque écran doit se comprendre sans aide.
- **Respect.** Un appareil peut demander à l'autre d'ouvrir sa caméra ou son micro ; seule la personne qui le tient peut accepter. Un changement qui casse ça est refusé.
- **Rien sur un serveur.** Pas de compte, pas de suivi, pas d'envoi.
- **Ne jamais faire confiance à l'autre appareil.** Tout ce qui est reçu est vérifié avant usage.
- **Toutes les langues.** Les textes sont dans `src/i18n/`, un fichier par langue ; TypeScript refuse une traduction oubliée. Pour une langue que tu ne parles pas, fais de ton mieux et dis-le.
- **Fichiers courts.** Moins de 300 lignes, avec un commentaire au-dessus de chaque fonction : ce qu'elle fait et pourquoi. En français ou en anglais.
- **README des dossiers.** Ajoute ton nouveau fichier au README de son dossier.
- **Nouvelle dépendance ?** Demande d'abord dans une issue.

Chaque fichier commence par son auteur. Garde cette ligne ; ajoute la tienne dessous avec `@ Modified by` si tu veux.

L'organisation du code : [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) (en anglais).
