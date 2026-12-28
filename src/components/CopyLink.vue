<!--
  @ Author: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Create Time: Lundi 28 Décembre 2026 16:23
  @ Description: Copie le lien, pour un appareil qui ne peut pas scanner
  @ Modified by: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Modified time: Lundi 28 Décembre 2026 18:41
-->
<script setup lang="ts">
import { Check, Copy } from './icons';
import { computed, ref } from 'vue';
import { t } from '../i18n';
import UiButton from './UiButton.vue';

// Une fonction quand le lien n'existe pas encore : il est créé au premier appui
const props = defineProps<{ url: string | (() => string); failed?: string }>();
const result = ref<'none' | 'copied' | 'failed'>('none');
const label = computed(() => ({ none: t.copy, copied: t.copied, failed: props.failed ?? t.copyFailed })[result.value]);

/** Copie le lien et le dit ; le navigateur peut refuser, alors on propose le code. */
async function copy(): Promise<void> {
  try {
    await navigator.clipboard.writeText(typeof props.url === 'string' ? props.url : props.url());
    result.value = 'copied';
  } catch {
    result.value = 'failed';
  }
}
</script>

<template>
  <UiButton tone="second" class="w-full max-w-80" @click="copy">
    <Check v-if="result === 'copied'" /><Copy v-else />
    <span aria-live="polite">{{ label }}</span>
  </UiButton>
</template>
