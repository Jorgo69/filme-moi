/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 19:58
 * @ Description: Service worker : ouvre l'application même sans internet, sans jamais montrer une vieille version
 */
/* global VERSION, FILES -- ajoutés au début de ce fichier par build/offline.ts */

// La mémoire du navigateur est commune à tous les sites de jorgo69.github.io : on ne touche qu'à la nôtre
const PREFIX = 'filme-moi-';
const CACHE = PREFIX + VERSION;

/** Garde une copie de la page et de ses fichiers. Si un seul manque, rien ne change. */
async function store() {
  const cache = await caches.open(CACHE);
  // « reload » : sans ça, le navigateur peut donner une page d'avant la mise en ligne
  await cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' })));
  // Sans risque pour une vidéo en cours : une page déjà ouverte n'est jamais rechargée
  await self.skipWaiting();
}

/** Efface nos anciennes copies. */
async function clean() {
  const names = await caches.keys();
  await Promise.all(names.filter((name) => name.startsWith(PREFIX) && name !== CACHE).map((name) => caches.delete(name)));
}

/**
 * Ouvre la page : internet d'abord, pour avoir toujours la dernière version.
 * Deux appareils avec des versions différentes pourraient mal se comprendre.
 * @param {Request} request - la page demandée. Son adresse peut contenir le secret : elle n'est jamais gardée
 */
async function openPage(request) {
  try {
    return await fetch(request);
  } catch {
    return (await (await caches.open(CACHE)).match('./')) ?? Response.error();
  }
}

/**
 * Donne un fichier du site. Son nom change avec son contenu : la copie est toujours bonne.
 * « ignoreVary » : la page demande ses scripts avec un en-tête de plus que lors de la copie.
 * @param {Request} request - le fichier demandé
 */
async function openFile(request) {
  return (await (await caches.open(CACHE)).match(request, { ignoreVary: true })) ?? fetch(request);
}

self.addEventListener('install', (event) => event.waitUntil(store()));
self.addEventListener('activate', (event) => event.waitUntil(clean()));
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.mode === 'navigate') event.respondWith(openPage(request));
  // Tout le reste passe normalement, sans nous
  else if (FILES.some((file) => new URL(file, self.location.href).href === request.url)) event.respondWith(openFile(request));
});
