<!--
  @ Author: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Create Time: Lundi 28 Décembre 2026 16:49
  @ Description: Bouton rouge pour enregistrer ou arrêter
-->
<script setup lang="ts">
import { t } from '../i18n';
import UiIconButton from './UiIconButton.vue';

defineProps<{ recording: boolean }>();
defineEmits<{ click: [] }>();
</script>

<template>
  <!-- Rond pour commencer, carré pour finir : comme sur une caméra -->
  <UiIconButton :label="recording ? t.recordStop : t.record" @click="$emit('click')">
    <span class="size-6 bg-danger transition-all" :class="recording ? 'rounded-sm' : 'rounded-full'" aria-hidden="true" />
  </UiIconButton>
</template>
