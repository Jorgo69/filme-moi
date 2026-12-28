/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 15:06
 * @ Description: Démarre l'application
 * @ Modified by: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Modified time: Lundi 28 Décembre 2026 17:46
 */
import { createApp } from 'vue';
import { z } from 'zod';
import App from './App.vue';
import './styles.css';

// La page suit la langue choisie, pour les lecteurs d'écran
document.documentElement.lang = navigator.language.toLowerCase().startsWith('fr') ? 'fr' : 'en';

// Zod fabrique sinon du code à la volée, ce que la protection du site interdit
z.config({ jitless: true });

createApp(App).mount('#app');
