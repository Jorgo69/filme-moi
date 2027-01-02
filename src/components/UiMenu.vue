<!--
  @ Author: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Create Time: Lundi 28 Décembre 2026 17:24
  @ Description: Bouton qui ouvre un panneau au-dessus des boutons ; un seul panneau à la fois
  @ Modified by: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Modified time: Lundi 28 Décembre 2026 21:15
-->
<script lang="ts">
import { ref } from 'vue';

// Partagé par tous les menus de la page : en ouvrir un ferme l'autre
const opened = ref<string | null>(null);
</script>

<script setup lang="ts">
import { computed, onScopeDispose } from 'vue';
import UiIconButton from './UiIconButton.vue';

const props = defineProps<{ label: string; title: string }>();
const open = computed(() => opened.value === props.label);

/** Ferme ce menu, sans toucher à un autre. */
function close(): void {
  if (open.value) opened.value = null;
}

// Marge au-dessus et au-dessous du panneau
const GAP = 32;
const root = ref<HTMLElement | null>(null);
const room = ref(0);

/** Mesure la place au-dessus des boutons : ils prennent plus de lignes sur un petit écran ou avec un grand texte. */
function measure(): void {
  const bar = root.value?.closest('nav') ?? root.value;
  if (bar) room.value = Math.max(0, bar.getBoundingClientRect().top - GAP);
}

/** Ouvre ou ferme le menu. */
function toggle(): void {
  measure();
  opened.value = open.value ? null : props.label;
}

window.addEventListener('resize', measure);
onScopeDispose(() => {
  window.removeEventListener('resize', measure);
  close();
});
</script>

<template>
  <div ref="root" @keydown.esc="close">
    <UiIconButton :label="label" :expanded="open" @click="toggle"><slot name="icon" /></UiIconButton>
    <section
      v-if="open"
      :aria-label="title"
      :style="{ maxHeight: `${room}px` }"
      class="absolute bottom-full left-1/2 z-10 mb-4 grid w-80 max-w-[calc(100vw-2rem)] -translate-x-1/2 gap-3 overflow-y-auto rounded-3xl border border-line bg-surface p-4 text-start"
    >
      <h2 class="px-2 font-semibold">{{ title }}</h2>
      <slot />
    </section>
  </div>
</template>
