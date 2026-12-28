<!--
  @ Author: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Create Time: Lundi 28 Décembre 2026 17:24
  @ Description: Écrire le texte à lire, choisir où il s'affiche, régler et lancer
  @ Modified by: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Modified time: Lundi 28 Décembre 2026 20:45
-->
<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { t } from '../i18n';
import { PROMPT_MAX, PROMPT_SIZE, PROMPT_SPEED } from '../link/messages';
import type { usePrompt } from '../pages/usePrompt';
import { SOUND_CHOICES } from '../pages/useSound';
import { Pause, Play, RotateCcw, ScrollText } from './icons';
import UiMenu from './UiMenu.vue';
import UiRange from './UiRange.vue';

const props = defineProps<{ control: ReturnType<typeof usePrompt> }>();
const { prompt, where, setWhere, update, toggle, restart } = props.control;

// Brouillon : l'autre écran ne doit pas montrer un texte à moitié écrit
const draft = ref(prompt.value.text);
const changed = computed(() => draft.value !== prompt.value.text);
watch(
  () => prompt.value.text,
  (text) => (draft.value = text),
);

/** Montre le texte écrit, depuis le début. */
function show(): void {
  update({
    text: draft.value,
    running: false,
    // Caché auparavant : montrer un nouveau texte veut dire l'afficher
    place: prompt.value.place === 'none' ? 'source' : prompt.value.place,
  });
}
</script>

<template>
  <UiMenu :label="t.promptMenu" :title="t.promptTitle">
    <template #icon><ScrollText /></template>

    <textarea
      v-model="draft"
      rows="4"
      :maxlength="PROMPT_MAX"
      :aria-label="t.promptTitle"
      :placeholder="t.promptHint"
      class="w-full resize-none rounded-2xl border border-line bg-ground p-3 text-base"
    />
    <button v-if="changed" type="button" class="min-h-12 rounded-full bg-accent px-5 font-semibold text-ground" @click="show">
      {{ t.promptShow }}
    </button>

    <template v-if="prompt.text">
      <div class="flex gap-2">
        <button type="button" class="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full border border-line px-4 font-semibold" @click="toggle">
          <Pause v-if="prompt.running" /><Play v-else />{{ prompt.running ? t.promptPause : t.promptPlay }}
        </button>
        <button type="button" class="grid size-12 place-items-center rounded-full border border-line" :aria-label="t.promptRestart" :title="t.promptRestart" @click="restart">
          <RotateCcw />
        </button>
      </div>

      <div role="group" :aria-label="t.promptWhere" class="grid grid-cols-2 gap-1">
        <button
          v-for="one in SOUND_CHOICES"
          :key="one"
          type="button"
          :aria-pressed="where === one"
          class="min-h-11 rounded-xl px-2 text-sm transition"
          :class="where === one ? 'bg-accent font-semibold text-ground' : 'bg-ground hover:bg-line'"
          @click="setWhere(one)"
        >
          {{ t.promptPlaces[one] }}
        </button>
      </div>

      <UiRange :label="t.promptSpeed" :value="prompt.speed" v-bind="PROMPT_SPEED" :step="10" @change="update({ speed: $event })" />
      <UiRange :label="t.promptSize" :value="prompt.size" v-bind="PROMPT_SIZE" :step="4" @change="update({ size: $event })" />
      <p class="px-2 text-sm text-muted">{{ t.promptNotRecorded }}</p>
    </template>
  </UiMenu>
</template>
