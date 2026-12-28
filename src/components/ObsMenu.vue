<!--
  @ Author: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Create Time: Lundi 28 Décembre 2026 18:40
  @ Description: Menu OBS : copier le lien, voir s'il est relié, le changer ou l'effacer
-->
<script setup lang="ts">
import { computed, ref } from 'vue';
import { t } from '../i18n';
import type { useObs } from '../pages/useObs';
import CopyLink from './CopyLink.vue';
import { MonitorUp } from './icons';
import UiMenu from './UiMenu.vue';

const props = defineProps<{ control: ReturnType<typeof useObs> }>();
const { ready, connected, problem, url, renew, forget } = props.control;

// Remet le bouton à « Copier » : le lien copié avant ne marche plus
const changes = ref(0);

/**
 * Change ou efface le lien.
 * @param action - ce que la personne a choisi
 */
function change(action: () => void): void {
  action();
  changes.value += 1;
}

const state = computed(() => {
  if (connected.value) return t.obsLinked;
  return problem.value ? t.obsProblems[problem.value] : t.obsWaiting;
});
</script>

<template>
  <UiMenu :label="t.obsMenu" :title="t.obsTitle">
    <template #icon><MonitorUp /></template>
    <ol class="grid list-inside list-decimal gap-1 px-2">
      <li v-for="step in t.obsSteps" :key="step">{{ step }}</li>
    </ol>
    <CopyLink :key="changes" :url="url" :failed="t.obsCopyFailed" />
    <template v-if="ready">
      <p aria-live="polite" class="px-2" :class="{ 'text-live': connected }">{{ state }}</p>
      <p class="px-2 text-sm text-muted">{{ t.obsNote }}</p>
      <div class="flex flex-wrap gap-x-6 px-2">
        <button type="button" class="min-h-11 underline underline-offset-4" @click="change(renew)">{{ t.obsRenew }}</button>
        <button type="button" class="min-h-11 underline underline-offset-4" @click="change(forget)">{{ t.obsForget }}</button>
      </div>
    </template>
  </UiMenu>
</template>
