<!--
  @ Author: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Create Time: Lundi 28 Décembre 2026 17:13
  @ Description: Éclair blanc et mot « Photo prise », visibles sur les deux écrans
  @ Modified by: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Modified time: Lundi 28 Décembre 2026 17:24
-->
<script setup lang="ts">
import { onScopeDispose, ref, watch } from 'vue';
import { t } from '../i18n';

const props = defineProps<{ count: number }>();

// Le mot reste affiché assez longtemps pour être lu, même sans animation
const WORD_MS = 1600;
const visible = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

watch(
  () => props.count,
  () => {
    clearTimeout(timer);
    visible.value = true;
    timer = setTimeout(() => (visible.value = false), WORD_MS);
  },
);
onScopeDispose(() => clearTimeout(timer));
</script>

<template>
  <!-- La clé change à chaque photo : l'éclair repart du début -->
  <div v-if="visible" :key="count" class="pointer-events-none absolute inset-0 grid place-items-center">
    <div class="photo-flash absolute inset-0 bg-white opacity-0" />
    <p class="relative rounded-full bg-surface px-6 py-3 text-lg font-semibold">{{ t.photoTaken }}</p>
  </div>
</template>

<style scoped>
/* Coupé par la règle commune pour qui a demandé moins d'effets : le mot suffit */
.photo-flash {
  animation: flash 0.4s ease-out;
}
@keyframes flash {
  from {
    opacity: 0.9;
  }
}
</style>
