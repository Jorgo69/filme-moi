/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 16:49
 * @ Description: Outils d'enregistrement : format, nom du fichier, durée et mélange des sons
 */
// MP4 d'abord : lisible presque partout, et on peut avancer dans la vidéo.
// avc3 accepte que l'image change de taille quand le téléphone tourne.
const VIDEO_FORMATS = [
  'video/mp4;codecs=avc3.640033,mp4a.40.2',
  'video/mp4;codecs=avc3.640033,opus',
  'video/mp4;codecs=vp9,opus',
  'video/mp4',
  'video/webm;codecs=vp9,opus',
  'video/webm',
];
const AUDIO_FORMATS = ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'];

/**
 * Choisit le meilleur format connu du navigateur.
 * @param video - true s'il y a une image
 * @returns le format, ou null si ce navigateur ne sait pas enregistrer
 */
export function pickFormat(video: boolean): string | null {
  if (typeof MediaRecorder === 'undefined') return null;
  return (video ? VIDEO_FORMATS : AUDIO_FORMATS).find((format) => MediaRecorder.isTypeSupported(format)) ?? null;
}

/**
 * Donne un nom qui se range tout seul par date.
 * @param date - début de l'enregistrement, ou moment de la photo
 * @param format - ex. « video/mp4;codecs=… »
 * @returns ex. « filme-moi 2026-12-28 17h05m09.mp4 »
 */
export function fileName(date: Date, format: string): string {
  const two = (value: number): string => String(value).padStart(2, '0');
  const day = `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
  const time = `${two(date.getHours())}h${two(date.getMinutes())}m${two(date.getSeconds())}`;
  return `filme-moi ${day} ${time}.${extensionOf(format)}`;
}

/**
 * Donne la fin du nom de fichier.
 * @param format - le format du fichier
 * @returns ex. « mp4 »
 */
function extensionOf(format: string): string {
  if (format.startsWith('image')) return 'jpg';
  if (format.includes('webm')) return 'webm';
  // Un son seul en MP4 porte le nom « m4a » : les lecteurs de musique l'ouvrent mieux
  return format.startsWith('audio') ? 'm4a' : 'mp4';
}

/**
 * Écrit une durée comme sur une caméra.
 * @param seconds - la durée
 * @returns ex. « 0:07 » ou « 1:02:03 »
 */
export function clock(seconds: number): string {
  const total = Math.floor(seconds);
  const two = (value: number): string => String(value).padStart(2, '0');
  const [hours, minutes] = [Math.floor(total / 3600), Math.floor(total / 60) % 60];
  return hours > 0 ? `${hours}:${two(minutes)}:${two(total % 60)}` : `${minutes}:${two(total % 60)}`;
}

/** Réunit plusieurs micros en une seule piste. */
export interface Mixer {
  track: MediaStreamTrack;
  /** Dit si le son est autorisé sur cette page. */
  ready: () => Promise<boolean>;
  /** Remplace les sons mélangés. */
  use: (streams: (MediaStream | null)[]) => void;
  close: () => void;
}

// Sans appui sur la page, le navigateur bloque le son sans jamais répondre
const READY_MS = 800;

/**
 * Ouvre un mélangeur. Sa piste existe toujours, même en silence :
 * on peut donc changer de micro sans couper l'enregistrement.
 * @returns le mélangeur
 */
export function openMixer(): Mixer {
  const context = new AudioContext();
  const output = context.createMediaStreamDestination();
  // Un silence permanent : sans aucun micro, la piste ne donnerait rien et la vidéo attendrait le son pour commencer
  const silence = context.createConstantSource();
  silence.offset.value = 0;
  silence.connect(output);
  silence.start();
  let inputs: MediaStreamAudioSourceNode[] = [];

  return {
    track: output.stream.getAudioTracks()[0]!,
    ready: async () => {
      await Promise.race([context.resume(), new Promise((resolve) => setTimeout(resolve, READY_MS))]);
      return context.state === 'running';
    },
    use: (streams) => {
      for (const input of inputs) input.disconnect();
      inputs = streams
        .filter((stream) => stream !== null)
        .filter((stream) => stream.getAudioTracks().length > 0)
        .map((stream) => context.createMediaStreamSource(stream));
      for (const input of inputs) input.connect(output);
    },
    close: () => void context.close(),
  };
}
