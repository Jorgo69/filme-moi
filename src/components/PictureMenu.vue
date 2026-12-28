<!--
  @ Author: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Create Time: Lundi 28 Décembre 2026 20:45
  @ Description: Menu de l'image : luminosité, contraste et zoom
  @ Modified by: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Modified time: Lundi 28 Décembre 2026 20:45
-->
<script setup lang="ts">
import { computed } from 'vue';
import { t } from '../i18n';
import { PICTURE } from '../link/messages';
import { isNeutral } from '../media/look';
import type { usePicture } from '../pages/usePicture';
import { SlidersHorizontal } from './icons';
import UiMenu from './UiMenu.vue';
import UiRange from './UiRange.vue';

const props = defineProps<{ control: ReturnType<typeof usePicture> }>();
const { picture, update, reset } = props.control;

const NAMES = ['brightness', 'contrast', 'zoom'] as const;
const changed = computed(() => !isNeutral(picture.value));
</script>

<template>
  <UiMenu :label="t.pictureMenu" :title="t.pictureTitle">
    <template #icon><SlidersHorizontal /></template>
    <UiRange v-for="name in NAMES" :key="name" :label="t[name]" :value="picture[name]" v-bind="PICTURE[name]" :step="0.05" @input="update({ [name]: $event })" />
    <button type="button" class="min-h-11 rounded-full border border-line px-4 font-semibold disabled:opacity-50" :disabled="!changed" @click="reset">{{ t.pictureReset }}</button>
    <p class="px-2 text-sm text-muted">{{ t.pictureNote }}</p>
    <slot />
  </UiMenu>
</template>
