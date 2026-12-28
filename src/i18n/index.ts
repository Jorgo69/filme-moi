/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 15:06
 * @ Description: Textes en français et en anglais, choisis selon le navigateur
 * @ Modified by: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Modified time: Lundi 28 Décembre 2026 19:58
 */
import type { LinkProblem } from '../link/link';
import type { MediaProblem } from '../media/media';
import type { RecordProblem } from '../media/useRecorder';
import type { TakeKind } from '../media/useTakes';
import type { SoundChoice } from '../pages/useSound';

const en = {
  tagline: 'Use another device as a camera or a microphone.',
  steps: ['Put both devices on the same Wi-Fi.', 'Scan this code, or open the link on the other device.', 'Choose video or sound only.'],
  qrLabel: 'QR code to connect the other device',
  copy: 'Copy the link',
  copied: 'Link copied',
  copyFailed: 'Copy failed. Scan the code instead.',
  privacy: 'Picture and sound go straight from one device to the other. Nothing is stored, except what you record and the OBS link if you use it. Public services help them find each other: they see your internet address, never the picture or the sound.',
  install: 'Install the app',
  installByHand: 'To install the app: press “Share”, then “Add to Home Screen”.',
  waiting: 'Waiting for the other device',
  linked: 'Device connected',
  live: 'Live',
  opening: 'Nothing is being sent. Choose video or sound on the other device.',
  soundOnly: 'Sound only',
  fullscreen: 'Full screen',
  soundOn: 'Listen here',
  soundOff: 'Mute here',
  flip: 'Front or back camera',
  cameraOn: 'Turn the camera on',
  cameraOff: 'Turn the camera off',
  soundMenu: 'Choose the sound',
  soundTitle: 'Where does the sound come from?',
  sound: { here: 'This device', there: 'The other device', both: 'Both', none: 'No sound' } as Record<SoundChoice, string>,
  echo: 'In the same room, voices may echo.',
  levelHere: 'Level of this microphone',
  levelThere: 'Level of the other microphone',
  sourceTitle: 'Choose what to send.',
  ready: 'Nothing is being sent',
  startVideo: 'Film',
  startAudio: 'Sound only',
  asking: 'Allow access when the browser asks',
  linking: 'Looking for the other device',
  stop: 'Stop',
  cameraAsked: 'The other device asks for your camera. Turn it on if you agree.',
  micAsked: 'The other device asks for your microphone. Choose it in the sound menu if you agree.',
  badLink: 'This link is not complete. Scan or copy it again from the other device.',
  record: 'Record',
  recordStop: 'Stop recording',
  recordingNow: 'Recording',
  recordAsked: 'The other device wants to record. Press the red button if you agree.',
  recordWaiting: 'Press the red button on the other device to allow recording.',
  promptMenu: 'Text to read',
  promptTitle: 'Text to read while filming',
  promptHint: 'Write or paste your text here',
  promptShow: 'Show this text',
  promptPlay: 'Scroll',
  promptPause: 'Pause',
  promptRestart: 'Back to the start',
  promptWhere: 'Where to show the text',
  promptPlaces: { here: 'This device', there: 'The other device', both: 'Both', none: 'Hidden' } as Record<SoundChoice, string>,
  promptSpeed: 'Speed',
  promptSize: 'Letter size',
  promptNotRecorded: 'The text never appears in the video.',
  obsMenu: 'Send to OBS',
  obsTitle: 'Use the picture in OBS',
  obsSteps: ['Copy the link.', 'In OBS, add a “Browser” source.', 'Paste the link in “URL”. Width 1920, height 1080.', 'Tick “Control audio via OBS”.'],
  obsWaiting: 'Waiting for OBS',
  obsLinked: 'OBS connected',
  obsNote: 'Keep this page open. The link stays the same next time. Anyone who has it can watch: do not show it.',
  obsRenew: 'New link',
  obsForget: 'Stop using OBS',
  obsCopyFailed: 'Copy failed. Try again.',
  obsProblems: {
    full: 'The OBS link is already in use elsewhere. Trying again.',
    blocked: 'OBS was found but could not connect. Trying again.',
    offline: 'No internet. It is needed for a moment, to connect OBS.',
  } as Record<LinkProblem, string>,
  takes: 'Recordings',
  photo: 'Take a photo',
  photoTaken: 'Photo taken',
  photoFailed: 'The photo failed. Try again.',
  takeKinds: { video: 'Video', audio: 'Sound', photo: 'Photo' } as Record<TakeKind, string>,
  takeSave: 'Save',
  takeSaveAgain: 'Save again',
  takeRemove: 'Remove',
  takeWarning: 'Not saved yet. Closing this page would lose it.',
  units: { kilo: 'KB', mega: 'MB', decimal: '.' },
  liveCamera: 'camera',
  liveSound: {
    here: 'sound from this device',
    there: 'sound from the other device',
    both: 'sound from both',
    none: 'no sound',
  } as Record<SoundChoice, string>,
  problems: {
    denied: 'Access is blocked. Allow the camera and the microphone in the site settings, then try again.',
    missing: 'No camera or microphone was found on this device.',
    busy: 'Another app is using the camera or the microphone. Close it, then try again.',
    insecure: 'The camera and the microphone only work on a secure page (https).',
    unknown: 'It did not start. Try again.',
    full: 'Another device is already connected.',
    blocked: 'The two devices found each other but could not connect. Check that they are on the same Wi-Fi.',
    offline: 'No internet. It is needed for a moment, to connect the two devices.',
    unsupported: 'This browser cannot record. Try an up-to-date Chrome, Firefox or Safari.',
    failed: 'Recording was cut. What came before is kept.',
  } satisfies Record<MediaProblem | LinkProblem | RecordProblem, string>,
};

/** L'anglais sert de modèle : TypeScript refuse une traduction oubliée. */
export type Texts = typeof en;

const fr: Texts = {
  tagline: 'Utilise un autre appareil comme caméra ou comme micro.',
  steps: ['Mets les deux appareils sur le même wifi.', 'Scanne ce code, ou ouvre le lien sur l’autre appareil.', 'Choisis la vidéo ou le son seul.'],
  qrLabel: 'QR code pour relier l’autre appareil',
  copy: 'Copier le lien',
  copied: 'Lien copié',
  copyFailed: 'La copie a échoué. Scanne le code.',
  privacy: 'L’image et le son vont directement d’un appareil à l’autre. Rien n’est gardé, sauf tes enregistrements et le lien OBS si tu t’en sers. Des services publics les aident à se trouver : ils voient ton adresse internet, jamais l’image ni le son.',
  install: 'Installer l’application',
  installByHand: 'Pour installer l’application : appuie sur « Partager », puis « Sur l’écran d’accueil ».',
  waiting: 'En attente de l’autre appareil',
  linked: 'Appareil relié',
  live: 'En direct',
  opening: 'Rien n’est envoyé. Choisis la vidéo ou le son sur l’autre appareil.',
  soundOnly: 'Son seul',
  fullscreen: 'Plein écran',
  soundOn: 'Écouter ici',
  soundOff: 'Couper le son ici',
  flip: 'Caméra avant ou arrière',
  cameraOn: 'Allumer la caméra',
  cameraOff: 'Éteindre la caméra',
  soundMenu: 'Choisir le son',
  soundTitle: 'D’où vient le son ?',
  sound: { here: 'Cet appareil', there: 'L’autre appareil', both: 'Les deux', none: 'Aucun' },
  echo: 'Dans la même pièce, les voix peuvent résonner.',
  levelHere: 'Niveau de ce micro',
  levelThere: 'Niveau de l’autre micro',
  sourceTitle: 'Choisis ce que tu envoies.',
  ready: 'Rien n’est envoyé',
  startVideo: 'Filmer',
  startAudio: 'Son seul',
  asking: 'Accepte la demande du navigateur',
  linking: 'Recherche de l’autre appareil',
  stop: 'Arrêter',
  cameraAsked: 'L’autre appareil demande ta caméra. Allume-la si tu es d’accord.',
  micAsked: 'L’autre appareil demande ton micro. Choisis-le dans le menu du son si tu es d’accord.',
  badLink: 'Ce lien est incomplet. Scanne-le ou copie-le à nouveau depuis l’autre appareil.',
  record: 'Enregistrer',
  recordStop: 'Finir l’enregistrement',
  recordingNow: 'Enregistrement en cours',
  recordAsked: 'L’autre appareil veut enregistrer. Appuie sur le bouton rouge si tu es d’accord.',
  recordWaiting: 'Appuie sur le bouton rouge de l’autre appareil pour autoriser l’enregistrement.',
  promptMenu: 'Texte à lire',
  promptTitle: 'Texte à lire pendant qu’on filme',
  promptHint: 'Écris ou colle ton texte ici',
  promptShow: 'Afficher ce texte',
  promptPlay: 'Défiler',
  promptPause: 'Pause',
  promptRestart: 'Revenir au début',
  promptWhere: 'Où afficher le texte',
  promptPlaces: { here: 'Cet appareil', there: 'L’autre appareil', both: 'Les deux', none: 'Caché' },
  promptSpeed: 'Vitesse',
  promptSize: 'Taille des lettres',
  promptNotRecorded: 'Le texte n’apparaît jamais dans la vidéo.',
  obsMenu: 'Envoyer vers OBS',
  obsTitle: 'Utiliser l’image dans OBS',
  obsSteps: ['Copie le lien.', 'Dans OBS, ajoute une source « Navigateur web ».', 'Colle le lien dans « URL ». Largeur 1920, hauteur 1080.', 'Coche « Contrôler l’audio via OBS ».'],
  obsWaiting: 'En attente d’OBS',
  obsLinked: 'OBS relié',
  obsNote: 'Garde cette page ouverte. Le lien reste le même la prochaine fois. Toute personne qui l’a peut regarder : ne le montre pas.',
  obsRenew: 'Nouveau lien',
  obsForget: 'Ne plus utiliser OBS',
  obsCopyFailed: 'La copie a échoué. Réessaie.',
  obsProblems: {
    full: 'Le lien OBS sert déjà ailleurs. Nouvel essai en cours.',
    blocked: 'OBS est trouvé mais n’arrive pas à se relier. Nouvel essai en cours.',
    offline: 'Pas d’internet. Il en faut un court instant pour relier OBS.',
  },
  takes: 'Enregistrements',
  photo: 'Prendre une photo',
  photoTaken: 'Photo prise',
  photoFailed: 'La photo a échoué. Réessaie.',
  takeKinds: { video: 'Vidéo', audio: 'Son', photo: 'Photo' },
  takeSave: 'Sauver',
  takeSaveAgain: 'Sauver encore',
  takeRemove: 'Retirer',
  takeWarning: 'Pas encore sauvé. Fermer cette page le ferait perdre.',
  units: { kilo: 'Ko', mega: 'Mo', decimal: ',' },
  liveCamera: 'caméra',
  liveSound: {
    here: 'son de cet appareil',
    there: 'son de l’autre appareil',
    both: 'son des deux',
    none: 'sans son',
  },
  problems: {
    denied: 'L’accès est bloqué. Autorise la caméra et le micro dans les réglages du site, puis réessaie.',
    missing: 'Aucune caméra ou aucun micro trouvé sur cet appareil.',
    busy: 'Une autre application utilise la caméra ou le micro. Ferme-la, puis réessaie.',
    insecure: 'La caméra et le micro ne marchent que sur une page sécurisée (https).',
    unknown: 'Ça n’a pas démarré. Réessaie.',
    full: 'Un autre appareil est déjà relié.',
    blocked: 'Les deux appareils se sont trouvés mais n’arrivent pas à se relier. Vérifie qu’ils sont sur le même wifi.',
    offline: 'Pas d’internet. Il en faut un court instant pour relier les deux appareils.',
    unsupported: 'Ce navigateur ne sait pas enregistrer. Essaie Chrome, Firefox ou Safari à jour.',
    failed: 'L’enregistrement a été coupé. Ce qui précède est gardé.',
  },
};

/**
 * Choisit la langue.
 * @param language - la langue du navigateur, ex. « fr-BJ »
 * @returns les textes français, ou anglais pour toute autre langue
 */
export function textsFor(language: string): Texts {
  return language.toLowerCase().startsWith('fr') ? fr : en;
}

/**
 * Dit en clair ce qui tourne en ce moment.
 * @param texts - la langue choisie
 * @param camera - true si une caméra filme
 * @param sound - d'où vient le son, vu de cet appareil
 * @returns ex. « En direct · caméra · son des deux »
 */
export function liveLabel(texts: Texts, camera: boolean, sound: SoundChoice): string {
  return [texts.live, ...(camera ? [texts.liveCamera] : []), texts.liveSound[sound]].join(' · ');
}

/**
 * Écrit la taille d'un fichier.
 * @param texts - la langue choisie
 * @param bytes - la taille
 * @returns ex. « 12,4 Mo »
 */
export function sizeLabel(texts: Texts, bytes: number): string {
  if (bytes < 1_000_000) return `${Math.max(1, Math.round(bytes / 1000))} ${texts.units.kilo}`;
  return `${(bytes / 1_000_000).toFixed(1).replace('.', texts.units.decimal)} ${texts.units.mega}`;
}

/** Les textes de cette visite. */
export const t = textsFor(navigator.language);
