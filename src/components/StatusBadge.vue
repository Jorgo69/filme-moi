<!--
  @ Author: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Create Time: Lundi 28 Décembre 2026 15:06
  @ Description: Dit toujours où on en est : en attente, relié, en direct
  @ Modified by: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Modified time: Lundi 28 Décembre 2026 21:25
-->
<script setup lang="ts">
defineProps<{ label: string; live?: boolean }>();
</script>

<template>
  <p role="status" class="inline-flex items-center gap-2.5 rounded-full border border-line bg-surface/90 px-4 py-2 text-sm font-medium">
    <span class="size-2.5 shrink-0 rounded-full" :class="live ? 'bg-live' : 'animate-pulse bg-accent'" aria-hidden="true" />
    {{ label }}
  </p>
</template>
