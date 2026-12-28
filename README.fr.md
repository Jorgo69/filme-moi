# Filme-moi

[English](README.md) · **[Ouvrir l'application](https://jorgo69.github.io/filme-moi/)**

Utilise un autre appareil comme caméra ou comme micro, dans le navigateur. Deux ordis, deux téléphones, ou un de chaque. Aucun compte, et rien d'obligatoire à installer.

1. Ouvre la page sur l'appareil qui affiche : un QR code et un lien apparaissent.
2. Scanne le code, ou ouvre le lien, sur l'autre appareil.
3. Choisis « Filmer » ou « Son seul », puis d'où vient le son : un appareil, l'autre, les deux ou aucun. Ça arrive en direct, avec les mêmes boutons des deux côtés.

## Comment ça marche

```
Appareil qui filme                       Appareil qui affiche
caméra → compression  ── WebRTC ──→  image → (traitements) → écran
                       liaison directe
```

- Le site sert seulement à charger la page.
- Des relais publics aident les deux appareils à se trouver, avec des données chiffrées ([Trystero](https://github.com/dmotz/trystero)). Internet est donc nécessaire au moment de se relier.
- L'image et le son ne passent jamais par ces relais. Eux et un service de Cloudflare voient seulement l'adresse internet des appareils.
- Le lien d'OBS a son propre secret et permet seulement de regarder. Il est gardé dans ton navigateur si tu t'en sers ; « Ne plus utiliser OBS » l'efface.
- Le QR code et le lien contiennent le secret : ne les montre pas en public.
- Personne ne peut ouvrir à distance une caméra ou un micro que tu n'as pas ouvert toi-même.

## Limites

- Ce n'est pas une webcam pour Zoom ou Meet : un site ne peut pas en créer une. La caméra virtuelle d'OBS, ou [OmniCam](https://github.com/Orest-Z/OmniCam), le peut.
- Prévu pour deux appareils sur le même wifi. Ailleurs, certains réseaux bloquent la liaison directe.
- OBS reçoit l'image depuis la page qui l'affiche : garde-la ouverte. Le bouton OBS apparaît seulement sur un écran large.
- Une vidéo, un son ou une photo reste dans la page jusqu'à ce que tu appuies sur « Sauver ». Fermer la page avant le fait perdre.
- Le texte à lire reste dans la page : il disparaît si on recharge l'appareil qui affiche.
- Pendant le développement, recharge la page pour voir un changement : la mise à jour automatique est coupée pour ne pas perdre de vidéo.

## Régler l'image

La luminosité, le contraste et le zoom se règlent depuis les deux appareils. Ils valent pour l'écran, les vidéos, les photos et OBS. Le zoom utilise la caméra quand elle le permet, c'est plus net ; sinon l'image est agrandie. Le premier réglage pendant un enregistrement ouvre un autre fichier ; les suivants restent dedans.

## Changer le fond

Dans les réglages de l'image, sur l'appareil qui affiche, choisis « Flou » ou « Uni ». Cela vaut pour l'écran, les vidéos, les photos et OBS.

- L'image est traitée sur ton appareil, jamais envoyée ailleurs. L'outil, environ 6 Mo, se charge la première fois, seulement si tu t'en sers.
- Il faut une carte graphique. Si l'appareil est trop lent, le fond normal revient et un message le dit.
- Les bords ne sont pas parfaits, surtout autour des cheveux et des mains qui bougent.

## Installer comme une application

Facultatif : ajoute une icône et ouvre sans les barres du navigateur.

- **Chrome, Edge, Brave :** appuie sur « Installer l'application » sur l'accueil.
- **iPhone, iPad :** appuie sur « Partager », puis « Sur l'écran d'accueil ».

L'application s'ouvre sans internet, mais il en faut un court instant pour relier deux appareils.

## Utiliser l'image dans OBS

1. Pendant le direct, appuie sur « Envoyer vers OBS » et copie le lien.
2. Dans OBS, ajoute une source « Navigateur web » et colle le lien dans « URL ». Largeur 1920, hauteur 1080.
3. Coche « Contrôler l'audio via OBS » pour avoir le son.

Les boutons et le texte à lire n'apparaissent jamais. Caméra éteinte, la source est transparente.

## Mise en ligne

Chaque envoi sur `main` lance les tests, puis publie le site sur https://jorgo69.github.io/filme-moi/. Un changement dans les guides seuls (`.md`, `docs/`) ne republie rien. Dans les réglages du dépôt, **Pages → Source** doit être sur **GitHub Actions**.

## Lancer

```bash
npm install
npm run dev
```

Ouvre `https://localhost:5443` sur l'ordi. Le certificat est local : le navigateur affiche un avertissement, normal pendant le développement. Si un pare-feu est actif, autorise le port 5443 sur ton réseau local.

| Commande | Rôle |
|---|---|
| `npm run types` | Vérifie les types |
| `npm test` | Tests rapides |
| `npm run test:e2e` | Essai complet (internet nécessaire) |
| `npm run build` | Prépare le site dans `dist/` |

## Contribuer

Toute aide est la bienvenue, en français ou en anglais : [CONTRIBUTING.fr.md](CONTRIBUTING.fr.md) explique comment installer, tester et proposer un changement ; [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) explique le fonctionnement.

## Fichiers

| Fichier | Rôle | Auteur | Date |
|---|---|---|---|
| `docs/` | Fonctionnement du code | Ibra Le Jorgo | 28/12/2026 |
| `.github/` | Tests et publication automatiques, modèles d'issues | Ibra Le Jorgo | 28/12/2026 |
| `src/` | Le code du site | Ibra Le Jorgo | 28/12/2026 |
| `public/` | Icônes et fiche de l'application | Ibra Le Jorgo | 28/12/2026 |
| `build/` | Fabrique l'ouverture sans internet | Ibra Le Jorgo | 28/12/2026 |
| `tests/` | Les tests | Ibra Le Jorgo | 28/12/2026 |
| `index.html` | Page unique | Ibra Le Jorgo | 28/12/2026 |
| `vite.config.ts` | Site, HTTPS local et tests | Ibra Le Jorgo | 28/12/2026 |
| `playwright.config.ts` | Essai complet | Ibra Le Jorgo | 28/12/2026 |

## Étapes

- [x] 1. QR code, image et son en direct, plein écran
- [x] 2. Deux appareils égaux, lien à copier, son seul
- [x] 3. Choix du son : un appareil, l'autre, les deux ou aucun
- [x] 4. Enregistrement vidéo et audio, depuis les deux côtés
- [x] 5. Photo
- [x] 6. Texte à lire pendant qu'on filme
- [x] 7. Mise en ligne
- [x] 8. Lien OBS
- [x] 9. Installation comme une application (PWA)
- [x] 10. Langues, luminosité, contraste et zoom
- [x] 11. Fond : flou ou uni

## Licence

[MIT](LICENSE), Ibra Le Jorgo. Le fond utilise MediaPipe, de Google ([Apache 2.0](public/mediapipe-license.txt)).
