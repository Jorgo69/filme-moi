<!--
  @ Author: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Create Time: Lundi 28 Décembre 2026 20:45
  @ Description: Curseur avec son nom
-->
<script setup lang="ts">
defineProps<{ label: string; value: number; min: number; max: number; step: number }>();
// input : à chaque mouvement. change : quand la personne lâche
defineEmits<{ input: [value: number]; change: [value: number] }>();

/** Lit la valeur du curseur. */
const valueOf = (event: Event): number => Number((event.target as HTMLInputElement).value);
</script>

<template>
  <label class="grid gap-1 px-2 text-sm text-muted">
    {{ label }}
    <input type="range" class="accent-accent" :step="step" :min="min" :max="max" :value="value" @input="$emit('input', valueOf($event))" @change="$emit('change', valueOf($event))" />
  </label>
</template>
