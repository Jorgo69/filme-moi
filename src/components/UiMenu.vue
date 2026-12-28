<!--
  @ Author: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Create Time: Lundi 28 Décembre 2026 17:24
  @ Description: Bouton qui ouvre un panneau au-dessus des boutons ; un seul panneau à la fois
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
onScopeDispose(close);
</script>

<template>
  <div @keydown.esc="close">
    <UiIconButton :label="label" :expanded="open" @click="opened = open ? null : label"><slot name="icon" /></UiIconButton>
    <section
      v-if="open"
      :aria-label="title"
      class="absolute bottom-full left-1/2 z-10 mb-4 grid max-h-[calc(100dvh-11rem)] w-80 max-w-[calc(100vw-2rem)] -translate-x-1/2 gap-3 overflow-y-auto rounded-3xl border border-line bg-surface p-4 text-left"
    >
      <h2 class="px-2 font-semibold">{{ title }}</h2>
      <slot />
    </section>
  </div>
</template>
