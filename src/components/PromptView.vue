<!--
  @ Author: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Create Time: Lundi 28 Décembre 2026 17:24
  @ Description: Le texte à lire, en haut de l'écran, près de la caméra
-->
<script setup lang="ts">
import { ref } from 'vue';
import { t } from '../i18n';
import type { usePrompt } from '../pages/usePrompt';
import { usePromptScroll } from '../pages/usePromptScroll';
import { Pause, Play } from './icons';

const props = defineProps<{ control: ReturnType<typeof usePrompt> }>();
const { prompt, toggle } = props.control;
const box = ref<HTMLElement | null>(null);
const content = ref<HTMLElement | null>(null);

usePromptScroll({
  box,
  content,
  text: () => prompt.value.text,
  speed: () => prompt.value.speed,
  running: () => prompt.value.running,
  restarts: () => prompt.value.restarts,
});
</script>

<template>
  <section :aria-label="t.promptTitle" class="relative overflow-hidden rounded-3xl bg-black/75">
    <!-- Marge à droite : le bouton ne doit cacher aucun mot. Reste défilable au doigt ; le vide à la fin laisse monter la dernière ligne jusqu'en haut -->
    <div ref="box" tabindex="0" class="h-[36dvh] overflow-y-auto pt-4 pr-18 pl-5 [scrollbar-width:none]">
      <p ref="content" class="leading-snug font-semibold break-words whitespace-pre-wrap text-white" :style="{ fontSize: `${prompt.size}px` }">{{ prompt.text }}</p>
      <div class="h-[30dvh]" aria-hidden="true" />
    </div>
    <button
      type="button"
      :aria-label="prompt.running ? t.promptPause : t.promptPlay"
      class="absolute right-3 bottom-3 grid size-12 place-items-center rounded-full border border-line bg-surface/90"
      @click="toggle"
    >
      <Pause v-if="prompt.running" /><Play v-else />
    </button>
  </section>
</template>
