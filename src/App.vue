<!--
  @ Author: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Create Time: Lundi 28 Décembre 2026 15:06
  @ Description: Choisit le rôle : un lien fait filmer, un autre montre l'image dans OBS, sinon cet appareil affiche
  @ Modified by: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Modified time: Lundi 28 Décembre 2026 18:41
-->
<script setup lang="ts">
import { t } from './i18n';
import { linkKind, readInvite } from './link/invite';
import ObsPage from './pages/ObsPage.vue';
import SourcePage from './pages/SourcePage.vue';
import ViewerPage from './pages/ViewerPage.vue';

const hash = window.location.hash;
const kind = linkKind(hash);
const invite = kind && readInvite(hash, kind);

// Ouvrir un nouveau lien change seulement la fin de l'adresse : il faut recharger la page
window.addEventListener('hashchange', () => window.location.reload());
</script>

<template>
  <ViewerPage v-if="!kind" />
  <ObsPage v-else-if="invite && kind === 'obs'" :invite="invite" />
  <SourcePage v-else-if="invite" :invite="invite" />
  <main v-else class="grid h-full place-items-center p-8 text-center text-lg" role="alert">{{ t.badLink }}</main>
</template>
