# src/pages

Les deux pages et leur logique.

## Fichiers

| Fichier | Rôle | Auteur | Date |
|---|---|---|---|
| `ViewerPage.vue` | Page de l’appareil qui affiche | Ibra Le Jorgo | 28/12/2026 |
| `useViewer.ts` | Logique de l’appareil qui affiche | Ibra Le Jorgo | 28/12/2026 |
| `SourcePage.vue` | Page de l’appareil qui filme | Ibra Le Jorgo | 28/12/2026 |
| `useSource.ts` | Logique de l’appareil qui filme | Ibra Le Jorgo | 28/12/2026 |
| `useSound.ts` | Choix du son : ici, l’autre, les deux, aucun | Ibra Le Jorgo | 28/12/2026 |
| `usePhoto.ts` | Photo à la demande des deux appareils | Ibra Le Jorgo | 28/12/2026 |
| `usePrompt.ts` | Texte à lire, partagé entre les deux appareils | Ibra Le Jorgo | 28/12/2026 |
| `usePromptScroll.ts` | Défilement à la vitesse de lecture | Ibra Le Jorgo | 28/12/2026 |
| `ObsPage.vue` | Page ouverte dans OBS : image et son seulement | Ibra Le Jorgo | 28/12/2026 |
| `useObsOutput.ts` | Logique de la page ouverte dans OBS | Ibra Le Jorgo | 28/12/2026 |
| `useObs.ts` | Renvoie l’image et le son vers OBS | Ibra Le Jorgo | 28/12/2026 |
| `useShared.ts` | Un réglage identique sur les deux appareils | Ibra Le Jorgo | 28/12/2026 |
| `usePicture.ts` | Réglages de l’image | Ibra Le Jorgo | 28/12/2026 |

## Historique

- **28/12/2026** : création.
- **28/12/2026** : rôles « affiche » et « filme », valables pour deux ordis, deux téléphones ou un de chaque.
- **28/12/2026** : choix du son des deux côtés.
- **28/12/2026** : enregistrement commandé depuis les deux appareils.
- **28/12/2026** : photo.
- **28/12/2026** : texte à lire.
- **28/12/2026** : lien OBS.
- **28/12/2026** : bouton « Installer » sur l’accueil.
- **28/12/2026** : réglages de l’image et choix de la langue.

## Décisions

- **L’appareil qui affiche renvoie l’image à OBS** par une liaison à part : le téléphone n’envoie rien de plus, et ce lien ne permet pas de commander.
- **Vitesse en mots par minute** : le rythme reste le même si on change la taille des lettres ou d’écran.
- **Texte partagé avec un numéro de version** : le dernier changement gagne, et un appareil qui revient retrouve le texte.
- **« Arrêter » garde la liaison.** Quitter puis revenir repassait par les relais publics, qui imposent parfois une minute d’attente.
- Le son est coupé au départ sur l’appareil qui affiche : côte à côte, ça sifflerait.
- La caméra ne démarre jamais sans appui de la personne. À distance, on peut seulement la demander.
- L’un demande, l’autre confirme : l’affichage suit toujours l’état réel.
