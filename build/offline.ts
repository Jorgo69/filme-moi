/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 19:58
 * @ Description: Plugin Vite : fabrique sw.js avec la liste des fichiers du site
 * @ Modified by: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Modified time: Lundi 28 Décembre 2026 20:45
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { Plugin } from 'vite';

// L'outil du fond pèse 12 Mo : ne pas le faire télécharger à ceux qui ne s'en servent pas
const HEAVY = /selfie_segmentation/;

/**
 * Écrit le début de sw.js : ce qu'il doit garder, et un numéro qui change avec le contenu.
 * @param page - la page construite
 * @param files - les autres fichiers construits, ex. « assets/index-abc.js »
 * @param worker - le code de sw.js
 * @returns le fichier complet
 */
export function workerCode(page: string, files: string[], worker: string): string {
  const list = ['./', ...[...files].sort().map((file) => `./${file}`)];
  // Les noms des fichiers dépendent de leur contenu : avec la page, ils suffisent à voir tout changement
  const version = createHash('sha256').update(JSON.stringify([page, list, worker])).digest('hex').slice(0, 12);
  return `const VERSION = ${JSON.stringify(version)};\nconst FILES = ${JSON.stringify(list)};\n${worker}`;
}

/**
 * Ajoute sw.js au site construit. Pas en développement : une copie gardée cacherait les changements.
 * @returns le plugin Vite
 */
export function offline(): Plugin {
  return {
    name: 'offline',
    apply: 'build',
    // En dernier : la page et ses fichiers doivent déjà être prêts
    enforce: 'post',
    generateBundle(_options, bundle) {
      const page = bundle['index.html'];
      if (page?.type !== 'asset') this.error('index.html manque : sw.js ne peut pas être fabriqué');
      const files = Object.keys(bundle).filter((file) => file !== 'index.html' && !HEAVY.test(file));
      const worker = readFileSync(new URL('./sw.js', import.meta.url), 'utf8');
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: workerCode(String(page.source), files, worker) });
    },
  };
}
