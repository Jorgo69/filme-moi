# tests/e2e

Deux appareils simulés, dans deux sessions séparées (Playwright).

## Fichiers

| Fichier | Rôle | Auteur | Date |
|---|---|---|---|
| `live.spec.ts` | Ordi et téléphone, deux téléphones, son seul, lien à copier | Ibra Le Jorgo | 28/12/2026 |
| `record.spec.ts` | Enregistre puis rouvre le fichier sauvé | Ibra Le Jorgo | 28/12/2026 |
| `helpers.ts` | Gestes communs aux essais | Ibra Le Jorgo | 28/12/2026 |
| `photo.spec.ts` | Photo depuis les deux appareils | Ibra Le Jorgo | 28/12/2026 |
| `prompt.spec.ts` | Texte écrit sur un appareil, lu sur l’autre | Ibra Le Jorgo | 28/12/2026 |
| `obs.spec.ts` | Troisième page reliée comme OBS | Ibra Le Jorgo | 28/12/2026 |
| `install.spec.ts` | Site installable, ouvert sans internet | Ibra Le Jorgo | 28/12/2026 |
| `picture.spec.ts` | Réglages dans la photo et la vidéo, choix de la langue | Ibra Le Jorgo | 28/12/2026 |
| `layout.spec.ts` | Aucun bouton caché : petites fenêtres et texte agrandi | Ibra Le Jorgo | 28/12/2026 |
| `background.spec.ts` | Fond changé à l’écran, dans la vidéo et dans OBS | Ibra Le Jorgo | 28/12/2026 |

## Historique

- **28/12/2026** : création, 2 tests réussis.
- **28/12/2026** : 3 essais, lancés sur le site construit (port 5444).
- **28/12/2026** : 4 essais : ajout du choix du son et de plusieurs arrêts et relances de suite.
- **28/12/2026** : 7 essais : ajout de l'enregistrement.
- **28/12/2026** : 8 essais : ajout de la photo.
- **28/12/2026** : 9 essais : ajout du texte à lire.
- **28/12/2026** : site testé dans un sous-dossier avec sa protection, comme en ligne.
- **28/12/2026** : 10 essais : ajout d’OBS. Vérifié aussi une fois dans le vrai OBS 33.0.3 (Linux), avec une fausse caméra.
- **28/12/2026** : 13 essais : ajout de l’installation.
- **28/12/2026** : 20 essais : ajout des réglages de l’image, des langues et des petites fenêtres.
- **28/12/2026** : 22 essais : ajout du fond.

## Décisions

- **Internet est nécessaire** : le test passe par les vrais relais de Trystero.
- La caméra est celle, fausse, de Chromium. Un vrai téléphone reste à tester à la main.
