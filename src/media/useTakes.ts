/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 17:12
 * @ Description: Vidéos, sons et photos en attente d'être sauvés
 */
import { onScopeDispose, readonly, ref } from 'vue';
import { fileName } from './recording';

export type TakeKind = 'video' | 'audio' | 'photo';

/** Un fichier gardé dans la page tant qu'il n'est pas sauvé. */
export interface Take {
  id: number;
  url: string;
  name: string;
  kind: TakeKind;
  /** Durée, ou null pour une photo. */
  seconds: number | null;
  bytes: number;
  saved: boolean;
}

/** Ce qu'il faut pour ranger un nouveau fichier. */
export interface NewTake {
  file: Blob;
  kind: TakeKind;
  seconds: number | null;
  date: Date;
}

/**
 * Garde les fichiers en mémoire et évite de les perdre.
 * @param recording - dit si un enregistrement tourne en ce moment
 * @returns la liste et les actions
 */
export function useTakes(recording: () => boolean) {
  const takes = ref<Take[]>([]);
  let nextId = 1;

  /**
   * Ajoute un fichier à la liste.
   * @param take - le fichier et ses informations
   */
  function add({ file, kind, seconds, date }: NewTake): void {
    takes.value.push({
      id: nextId++,
      url: URL.createObjectURL(file),
      name: fileName(date, file.type),
      kind,
      seconds,
      bytes: file.size,
      saved: false,
    });
  }

  /**
   * Note qu'un fichier a été sauvé.
   * @param id - le fichier
   */
  function markSaved(id: number): void {
    const take = takes.value.find((one) => one.id === id);
    if (take) take.saved = true;
  }

  /**
   * Retire un fichier de la page et libère la mémoire.
   * @param id - le fichier
   */
  function remove(id: number): void {
    const take = takes.value.find((one) => one.id === id);
    if (take) URL.revokeObjectURL(take.url);
    takes.value = takes.value.filter((one) => one.id !== id);
  }

  // Fermer la page perdrait ce qui n'est pas sauvé : le navigateur demande d'abord
  const onLeave = (event: BeforeUnloadEvent): void => {
    if (recording() || takes.value.some((take) => !take.saved)) event.preventDefault();
  };
  window.addEventListener('beforeunload', onLeave);
  onScopeDispose(() => {
    window.removeEventListener('beforeunload', onLeave);
    for (const take of takes.value) URL.revokeObjectURL(take.url);
  });

  return { list: readonly(takes), add, markSaved, remove };
}
