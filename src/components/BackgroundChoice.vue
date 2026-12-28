<!--
  @ Author: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Create Time: Lundi 28 Décembre 2026 20:45
  @ Description: Choix du fond : normal, flou ou couleur unie
-->
<script setup lang="ts">
import { t } from '../i18n';
import type { useBackground } from '../media/useBackground';

const props = defineProps<{ control: ReturnType<typeof useBackground> }>();
const { background, busy, failed, choose } = props.control;

const KINDS = ['none', 'blur', 'color'] as const;
</script>

<template>
  <div role="group" :aria-label="t.background" class="grid gap-2">
    <p class="px-2 text-sm text-muted">{{ t.background }}</p>
    <div class="grid grid-cols-3 gap-1">
      <button
        v-for="kind in KINDS"
        :key="kind"
        type="button"
        :aria-pressed="background.kind === kind"
        class="min-h-11 rounded-xl px-2 text-sm transition"
        :class="background.kind === kind ? 'bg-accent font-semibold text-ground' : 'bg-ground hover:bg-line'"
        @click="choose({ kind })"
      >
        {{ t.backgrounds[kind] }}
      </button>
    </div>
    <label v-if="background.kind === 'color'" class="flex min-h-11 items-center justify-between px-2 text-sm text-muted">
      {{ t.backgroundColor }}
      <input type="color" class="h-9 w-16 rounded-lg bg-ground" :value="background.color" @input="choose({ color: ($event.target as HTMLInputElement).value })" />
    </label>
    <p v-if="busy" aria-live="polite" class="px-2 text-sm">{{ t.backgroundLoading }}</p>
    <p v-if="failed" role="alert" class="px-2 text-sm text-danger">{{ t.backgroundFailed }}</p>
  </div>
</template>
