<!--
  @ Author: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Create Time: Lundi 28 Décembre 2026 16:38
  @ Description: Barre qui bouge avec le volume d'un micro
-->
<script setup lang="ts">
defineProps<{ label: string; level: number }>();
</script>

<template>
  <div class="grid gap-1.5">
    <span class="text-sm text-muted">{{ label }}</span>
    <div role="meter" :aria-label="label" aria-valuemin="0" aria-valuemax="100" :aria-valuenow="Math.round(level * 100)" class="h-2 overflow-hidden rounded-full bg-line">
      <div class="h-full origin-left rounded-full bg-live transition-transform duration-100" :style="{ transform: `scaleX(${level})` }" />
    </div>
  </div>
</template>
