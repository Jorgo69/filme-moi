<!--
  @ Author: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Create Time: Lundi 28 Décembre 2026 16:23
  @ Description: Remplace l'image quand on envoie seulement le son
-->
<script setup lang="ts">
import { Mic, MicOff } from './icons';
import { t } from '../i18n';

defineProps<{ mic: boolean }>();
</script>

<template>
  <div class="absolute inset-0 grid place-content-center justify-items-center gap-5 bg-ground">
    <span class="grid size-32 place-items-center rounded-full border-2" :class="mic ? 'border-live text-live' : 'border-line text-muted'">
      <Mic v-if="mic" :size="48" /><MicOff v-else :size="48" />
    </span>
    <p class="text-xl font-medium">{{ t.soundOnly }}</p>
  </div>
</template>
