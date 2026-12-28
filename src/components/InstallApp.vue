<!--
  @ Author: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Create Time: Lundi 28 Décembre 2026 19:58
  @ Description: Propose d'installer l'application, seulement si l'appareil le permet
-->
<script setup lang="ts">
import { t } from '../i18n';
import type { InstallWay } from '../pwa/useInstall';
import { Download } from './icons';
import UiButton from './UiButton.vue';

defineProps<{ way: InstallWay }>();
defineEmits<{ install: [] }>();
</script>

<template>
  <UiButton v-if="way === 'button'" tone="second" @click="$emit('install')"><Download />{{ t.install }}</UiButton>
  <p v-else-if="way === 'share'" class="max-w-prose text-muted">{{ t.installByHand }}</p>
</template>
