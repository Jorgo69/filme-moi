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

## Historique

- **28/12/2026** : création.
- **28/12/2026** : dossier `camera/` renommé `media/`, ajout du son seul.
- **28/12/2026** : deux micros, niveau du son, capture séparée de la liaison.
- **28/12/2026** : enregistrement vidéo et audio.
- **28/12/2026** : photo ; liste des fichiers séparée de l'enregistrement.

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
