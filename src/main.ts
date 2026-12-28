/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 15:06
 * @ Description: Démarre l'application
 * @ Modified by: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Modified time: Lundi 28 Décembre 2026 20:30
 */
import { createApp } from 'vue';
import { z } from 'zod';
import App from './App.vue';
import { linkKind } from './link/invite';
import { registerWorker } from './pwa/registerWorker';
import './styles.css';

// Zod fabrique sinon du code à la volée, ce que la protection du site interdit
z.config({ jitless: true });

createApp(App).mount('#app');

// Pas dans OBS, qui recharge la page lui-même ; pas en développement, où sw.js n'existe pas
if (import.meta.env.PROD && linkKind(window.location.hash) !== 'obs') void registerWorker();
