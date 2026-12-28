<!--
  @ Author: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Create Time: Lundi 28 Décembre 2026 15:06
  @ Description: Bouton avec du texte : principal (une fois par écran) ou secondaire
  @ Modified by: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Modified time: Lundi 28 Décembre 2026 16:23
-->
<script setup lang="ts">
withDefaults(defineProps<{ disabled?: boolean; tone?: 'main' | 'second' }>(), { tone: 'main' });
defineEmits<{ click: [] }>();
</script>

<template>
  <button
    type="button"
    :disabled="disabled"
    class="inline-flex min-h-14 items-center justify-center gap-3 rounded-full border px-8 text-lg font-semibold transition active:scale-95 disabled:opacity-60"
    :class="tone === 'main' ? 'border-accent bg-accent text-ground' : 'border-line bg-surface text-ink hover:border-muted'"
    @click="$emit('click')"
  >
    <slot />
  </button>
</template>
