# src/components

Le design system : des composants simples.

## Fichiers

| Fichier | Rôle | Auteur | Date |
|---|---|---|---|
| `UiButton.vue` | Bouton principal | Ibra Le Jorgo | 28/12/2026 |
| `UiIconButton.vue` | Bouton icône | Ibra Le Jorgo | 28/12/2026 |
| `StatusBadge.vue` | État de la liaison | Ibra Le Jorgo | 28/12/2026 |
| `QrCard.vue` | QR code | Ibra Le Jorgo | 28/12/2026 |
| `VideoStage.vue` | Image en direct | Ibra Le Jorgo | 28/12/2026 |
| `SoundStage.vue` | Remplace l’image en son seul | Ibra Le Jorgo | 28/12/2026 |
| `LiveControls.vue` | Boutons communs aux deux appareils | Ibra Le Jorgo | 28/12/2026 |
| `CopyLink.vue` | Copie le lien d’invitation | Ibra Le Jorgo | 28/12/2026 |
| `icons.ts` | Les seules icônes chargées | Ibra Le Jorgo | 28/12/2026 |
| `SoundMenu.vue` | Menu du son | Ibra Le Jorgo | 28/12/2026 |
| `LevelBar.vue` | Barre de volume | Ibra Le Jorgo | 28/12/2026 |
| `RecordButton.vue` | Bouton rouge | Ibra Le Jorgo | 28/12/2026 |
| `RecBadge.vue` | Voyant REC et durée | Ibra Le Jorgo | 28/12/2026 |
| `TakeList.vue` | Enregistrements à sauver | Ibra Le Jorgo | 28/12/2026 |
| `PhotoFlash.vue` | Éclair et mot « Photo prise » | Ibra Le Jorgo | 28/12/2026 |
| `UiMenu.vue` | Panneau commun aux menus, un seul ouvert à la fois | Ibra Le Jorgo | 28/12/2026 |
| `PromptMenu.vue` | Écrire et régler le texte à lire | Ibra Le Jorgo | 28/12/2026 |
| `PromptView.vue` | Le texte affiché en haut de l’écran | Ibra Le Jorgo | 28/12/2026 |
| `ObsMenu.vue` | Menu OBS : copier, changer ou effacer le lien | Ibra Le Jorgo | 28/12/2026 |
| `InstallApp.vue` | Bouton « Installer », ou explication sur iPhone | Ibra Le Jorgo | 28/12/2026 |
| `LanguageSelect.vue` | Choix de la langue | Ibra Le Jorgo | 28/12/2026 |
| `PictureMenu.vue` | Menu de l’image | Ibra Le Jorgo | 28/12/2026 |
| `UiRange.vue` | Curseur avec son nom | Ibra Le Jorgo | 28/12/2026 |
| `VideoFrame.vue` | Cadre qui colle à l’image | Ibra Le Jorgo | 28/12/2026 |
| `BackgroundChoice.vue` | Choix du fond | Ibra Le Jorgo | 28/12/2026 |

## Historique

- **28/12/2026** : création.
- **28/12/2026** : boutons communs, son seul et lien à copier. Icônes importées une par une : le paquet entier pesait 33 Mo en développement.
- **28/12/2026** : menu du son et niveaux.
- **28/12/2026** : enregistrement.
- **28/12/2026** : photo, liste plus compacte avec le plus récent en haut.
- **28/12/2026** : texte à lire.
- **28/12/2026** : menu OBS.
- **28/12/2026** : bouton « Installer ».
- **28/12/2026** : menu de l’image, choix de la langue. La hauteur des menus suit la place réelle.

## Décisions

- Une seule action principale par écran.
- Boutons de 56 px, faciles à toucher.
- QR code noir sur blanc, même avec un fond sombre : beaucoup de téléphones ne lisent pas l’inverse.
