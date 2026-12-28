/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 15:05
 * @ Description: Configuration de Vite : HTTPS local, accès par le wifi et tests unitaires
 * @ Modified by: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Modified time: Lundi 28 Décembre 2026 20:45
 */
import { networkInterfaces } from 'node:os';
import basicSsl from '@vitejs/plugin-basic-ssl';
import tailwindcss from '@tailwindcss/vite';
import vue from '@vitejs/plugin-vue';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import { offline } from './build/offline.ts';

// Port fixe : la règle du pare-feu ne doit pas changer à chaque lancement
const PORT = 5443;

/**
 * Trouve l'adresse de l'ordi sur le réseau local, pour la mettre dans le QR code.
 * @returns l'adresse IPv4 (ex. 192.168.1.10), ou null si l'ordi n'est sur aucun réseau
 */
function lanAddress(): string | null {
  const all = Object.entries(networkInterfaces())
    // Les réseaux de Docker et des machines virtuelles sont invisibles pour le téléphone
    .filter(([name]) => !/^(lo|docker|br-|veth|virbr|vmnet)/.test(name))
    .flatMap(([, addresses]) => addresses ?? [])
    .filter((address) => address.family === 'IPv4' && !address.internal);

  return all[0]?.address ?? null;
}

// Ce que la page a le droit de charger. Tout le reste est bloqué par le navigateur.
const ALLOWED = [
  "default-src 'none'",
  // « wasm-unsafe-eval » : le calcul du fond. Il n'autorise pas de code écrit dans la page
  "script-src 'self' 'wasm-unsafe-eval'",
  "style-src 'self'",
  // data: l'icône ; blob: les photos, vidéos et sons gardés dans la page
  "img-src 'self' data: blob:",
  'media-src blob:',
  // Les relais publics qui aident les deux appareils à se trouver
  // « self » : les fichiers du calcul du fond
  "connect-src 'self' wss:",
  // L'installation comme application, et l'ouverture sans internet
  "manifest-src 'self'",
  "worker-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

/**
 * Ajoute la protection à la page construite.
 * Pas en développement : Vite y insère ses propres scripts, qui seraient bloqués.
 * @returns le plugin Vite
 */
function protectPage(): Plugin {
  return {
    name: 'protect-page',
    apply: 'build',
    transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: ALLOWED }, injectTo: 'head-prepend' }],
  };
}

export default defineConfig(({ command }) => {
  // Seulement en développement : une fois en ligne, l'adresse du site suffit
  const address = command === 'serve' ? lanAddress() : null;

  return {
    // Chemins relatifs : le site marche aussi dans un sous-dossier (GitHub Pages)
    base: './',
    plugins: [vue(), tailwindcss(), basicSsl(), protectPage(), offline()],
    define: { __LAN_ORIGIN__: JSON.stringify(address ? `https://${address}:${PORT}` : null) },
    server: {
      host: true,
      port: PORT,
      strictPort: true,
      // Une mise à jour automatique effacerait les vidéos pas encore sauvées : on recharge à la main
      hmr: false,
      // Sans ça, chaque rapport de test recharge la page et coupe la liaison en cours
      watch: { ignored: ['**/coverage/**', '**/test-results/**', '**/dist/**'] },
    },
    test: {
      environment: 'happy-dom',
      include: ['tests/unit/**/*.test.ts'],
      coverage: { include: ['src/**/*.ts'], exclude: ['src/main.ts', 'src/**/*.d.ts', 'src/components/icons.ts'] },
    },
  };
});
