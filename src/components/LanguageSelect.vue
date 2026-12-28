<!--
  @ Author: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Create Time: Lundi 28 Décembre 2026 20:30
  @ Description: Choix de la langue
-->
<script setup lang="ts">
import { type Language, LANGUAGES, language, setLanguage, t } from '../i18n';
import { Languages } from './icons';

/** Applique le choix. La liste ne contient que des langues connues. */
function choose(event: Event): void {
  setLanguage((event.target as HTMLSelectElement).value as Language);
}
</script>

<template>
  <!-- La liste du téléphone ou de l'ordi : facile à toucher et déjà accessible -->
  <label class="relative inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface pl-4 text-sm has-focus-visible:outline-3 has-focus-visible:outline-accent">
    <Languages />
    <select :value="language" :aria-label="t.language" class="min-h-11 mr-3 rounded-full bg-surface pr-1 outline-none" @change="choose">
      <option v-for="(one, code) in LANGUAGES" :key="code" :value="code" :lang="code">{{ one.name }}</option>
    </select>
  </label>
</template>
