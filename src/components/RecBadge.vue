<!--
  @ Author: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Create Time: Lundi 28 Décembre 2026 16:49
  @ Description: Voyant REC avec la durée, le même sur les deux écrans
-->
<script setup lang="ts">
import { t } from '../i18n';

defineProps<{ time: string }>();
</script>

<template>
  <p role="timer" :aria-label="t.recordingNow" class="inline-flex items-center gap-2.5 rounded-full bg-danger px-4 py-2 text-sm font-semibold text-ground tabular-nums">
    <span class="size-2.5 animate-pulse rounded-full bg-ground" aria-hidden="true" />REC {{ time }}
  </p>
</template>
