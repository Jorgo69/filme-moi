<!--
  @ Author: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Create Time: Lundi 28 Décembre 2026 16:23
  @ Description: Copie le lien, pour un appareil qui ne peut pas scanner
-->
<script setup lang="ts">
import { Check, Copy } from './icons';
import { computed, ref } from 'vue';
import { t } from '../i18n';
import UiButton from './UiButton.vue';

const props = defineProps<{ url: string }>();
const result = ref<'none' | 'copied' | 'failed'>('none');
const label = computed(() => ({ none: t.copy, copied: t.copied, failed: t.copyFailed })[result.value]);

/** Copie le lien et le dit ; le navigateur peut refuser, alors on propose le code. */
async function copy(): Promise<void> {
  try {
    await navigator.clipboard.writeText(props.url);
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
