# src/media

Ouvre, change et ferme la caméra et le micro de l'appareil.

## Fichiers

| Fichier | Rôle | Auteur | Date |
|---|---|---|---|
| `media.ts` | Caméra, micro et explication des erreurs | Ibra Le Jorgo | 28/12/2026 |
| `useCapture.ts` | Caméra et micro de l’appareil qui filme | Ibra Le Jorgo | 28/12/2026 |
| `useOwnMic.ts` | Micro de l’appareil qui affiche | Ibra Le Jorgo | 28/12/2026 |
| `useLevel.ts` | Volume d’un micro | Ibra Le Jorgo | 28/12/2026 |
| `useWakeLock.ts` | Écran allumé pendant qu’on filme | Ibra Le Jorgo | 28/12/2026 |
| `useRecorder.ts` | Enregistre ce que l’appareil qui affiche reçoit | Ibra Le Jorgo | 28/12/2026 |
| `recording.ts` | Format, nom de fichier, durée, mélange des sons | Ibra Le Jorgo | 28/12/2026 |
| `useClock.ts` | Temps écoulé du voyant REC | Ibra Le Jorgo | 28/12/2026 |
| `photo.ts` | Prend une photo, vérifie une photo reçue | Ibra Le Jorgo | 28/12/2026 |
| `useTakes.ts` | Vidéos, sons et photos à sauver | Ibra Le Jorgo | 28/12/2026 |
| `look.ts` | Luminosité, contraste et zoom, à l’écran et dans un fichier | Ibra Le Jorgo | 28/12/2026 |
| `painter.ts` | Redessine la vidéo pour l’enregistrer avec ses réglages | Ibra Le Jorgo | 28/12/2026 |
| `ticker.worker.ts` | Rythme des images, même onglet caché | Ibra Le Jorgo | 28/12/2026 |
| `lens.ts` | Vrai zoom de la caméra | Ibra Le Jorgo | 28/12/2026 |
| `useLens.ts` | Suit le zoom voulu | Ibra Le Jorgo | 28/12/2026 |
| `redraw.ts` | Redessine une vidéo image par image | Ibra Le Jorgo | 28/12/2026 |
| `segmenter.ts` | Charge l’outil qui sépare la personne du fond | Ibra Le Jorgo | 28/12/2026 |
| `cutout.ts` | Fond flou ou uni derrière la personne | Ibra Le Jorgo | 28/12/2026 |
| `useBackground.ts` | Choix du fond | Ibra Le Jorgo | 28/12/2026 |

## Historique

- **28/12/2026** : création.
- **28/12/2026** : dossier `camera/` renommé `media/`, ajout du son seul.
- **28/12/2026** : deux micros, niveau du son, capture séparée de la liaison.
- **28/12/2026** : enregistrement vidéo et audio.
- **28/12/2026** : photo ; liste des fichiers séparée de l'enregistrement.
- **28/12/2026** : luminosité, contraste et zoom.
- **28/12/2026** : fond flou ou uni, à l’écran, dans les vidéos et les photos ; une vidéo sans aucun micro commence maintenant tout de suite.

## Décisions

- **La photo est prise sur l’appareil qui filme**, puis envoyée : l’image du direct est réduite par le wifi.
- **L’appareil qui affiche enregistre** : il reçoit déjà l’image et les deux sons.
- **Un fichier par morceau** : un fichier ne peut pas gagner ou perdre l’image en route. Allumer ou éteindre la caméra ferme le fichier et en ouvre un autre.
- **MP4 avant WebM** : le WebM du navigateur n’a pas de durée, on ne peut pas y avancer.
- L’accord pour un micro ou une caméra s’arrête quand on coupe tout ou quand la liaison se perd.
- **720p à 30 images/s** demandés, sans l’exiger : un téléphone simple donne ce qu’il peut.
- Sans micro sur l’appareil, on filme sans son au lieu d’échouer.
- Le bouton avant/arrière apparaît seulement si l’appareil indique le sens de sa caméra.
- L’ancienne caméra est coupée avant d’ouvrir la nouvelle, sinon Android refuse souvent.
- **L’image est redessinée seulement pour l’enregistrer, et seulement si un réglage a été touché.** À l’écran et dans OBS, la carte graphique suffit. Le téléphone n’a rien à calculer.
- **Vrai zoom d’abord**, plus net ; l’écran agrandit seulement ce qui manque.
- Mélanges de couleurs plutôt que `context.filter`, inconnu de Safari. Écart mesuré avec l’écran : 4 sur 255 au plus.
- Mesuré sur une puce Intel HD 530 : 30 images/s en 720p, onglet visible ou caché, 0,7 ms par image.
- **Fond : MediaPipe, version légère de 2023**, servie par ce site et chargée seulement à la demande (6 Mo). Huit images lentes de suite l’arrêtent : sans carte graphique, la page se bloquerait.
- Pas de limite dans `captureStream()` : « 30 » jetait une image sur cinq.
