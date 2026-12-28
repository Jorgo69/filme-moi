<!--
  @ Author: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Create Time: Lundi 28 Décembre 2026 15:06
  @ Description: Bouton avec une icône et un nom pour les lecteurs d'écran
  @ Modified by: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Modified time: Lundi 28 Décembre 2026 16:38
-->
<script setup lang="ts">
// expanded : seulement pour un bouton qui ouvre un menu
withDefaults(defineProps<{ label: string; disabled?: boolean; tone?: 'plain' | 'danger'; expanded?: boolean | undefined }>(), {
  tone: 'plain',
  expanded: undefined,
});
defineEmits<{ click: [] }>();
</script>

<template>
  <button
    type="button"
    :aria-label="label"
    :aria-expanded="expanded"
    :title="label"
    :disabled="disabled"
    class="grid size-14 place-items-center rounded-full border transition active:scale-95 disabled:opacity-50"
    :class="tone === 'danger' ? 'border-danger bg-danger text-ground' : 'border-line bg-surface/90 text-ink hover:border-muted'"
    @click="$emit('click')"
  >
    <slot />
  </button>
</template>
