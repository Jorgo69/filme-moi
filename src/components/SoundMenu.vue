<!--
  @ Author: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Create Time: Lundi 28 Décembre 2026 16:38
  @ Description: Bouton du son : cet appareil, l'autre, les deux ou aucun
  @ Modified by: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Modified time: Lundi 28 Décembre 2026 17:24
-->
<script setup lang="ts">
import { t } from '../i18n';
import { SOUND_CHOICES, type SoundChoice } from '../pages/useSound';
import { Check, Mic, MicOff } from './icons';
import LevelBar from './LevelBar.vue';
import UiMenu from './UiMenu.vue';

// Un niveau absent veut dire que cet appareil ne peut pas le mesurer
defineProps<{ choice: SoundChoice; busy?: boolean; levelHere: number; levelThere?: number }>();
defineEmits<{ choose: [choice: SoundChoice] }>();
</script>

<template>
  <!-- Reste ouvert après un choix : on voit tout de suite le micro capter -->
  <UiMenu :label="t.soundMenu" :title="t.soundTitle">
    <template #icon><MicOff v-if="choice === 'none'" /><Mic v-else /></template>
    <div class="grid gap-1">
      <button
        v-for="one in SOUND_CHOICES"
        :key="one"
        type="button"
        :aria-pressed="choice === one"
        :disabled="busy"
        class="flex min-h-12 items-center justify-between rounded-xl px-4 text-start transition disabled:opacity-60"
        :class="choice === one ? 'bg-accent font-semibold text-ground' : 'hover:bg-line'"
        @click="$emit('choose', one)"
      >
        {{ t.sound[one] }}<Check v-if="choice === one" />
      </button>
    </div>
    <p v-if="choice === 'both'" class="px-2 text-sm text-muted">{{ t.echo }}</p>
    <LevelBar v-if="choice === 'here' || choice === 'both'" class="px-2" :label="t.levelHere" :level="levelHere" />
    <LevelBar v-if="levelThere !== undefined && (choice === 'there' || choice === 'both')" class="px-2" :label="t.levelThere" :level="levelThere" />
  </UiMenu>
</template>
