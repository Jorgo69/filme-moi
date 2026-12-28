/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 15:08
 * @ Description: Test complet dans un vrai navigateur, avec une fausse caméra
 * @ Modified by: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Modified time: Lundi 28 Décembre 2026 20:05
 */
import { defineConfig } from '@playwright/test';

// Permet d'utiliser un Chromium déjà installé : PW_CHROMIUM=/chemin npm run test:e2e
const executablePath = process.env.PW_CHROMIUM;

// Dans un sous-dossier, comme sur GitHub Pages
const SITE = 'https://localhost:5444/filme-moi/';

export default defineConfig({
  testDir: 'tests/e2e',
  // Large : l'enregistrement est lent quand l'ordi est très occupé
  timeout: 110_000,
  reporter: 'list',
  use: {
    baseURL: SITE,
    // Certificat local non reconnu : normal pendant le développement
    ignoreHTTPSErrors: true,
    launchOptions: {
      ...(executablePath ? { executablePath } : {}),
      // Le dernier : sans lui, le certificat local empêche d'installer sw.js, même avec « ignoreHTTPSErrors »
      args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--ignore-certificate-errors'],
    },
  },
  // On teste le site construit, comme en ligne, sans gêner celui lancé par « npm run dev »
  webServer: { command: 'npm run build && npx vite preview --base /filme-moi/ --port 5444 --strictPort', url: SITE, ignoreHTTPSErrors: true, reuseExistingServer: true },
});
