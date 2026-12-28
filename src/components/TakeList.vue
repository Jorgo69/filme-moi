<!--
  @ Author: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Create Time: Lundi 28 Décembre 2026 16:49
  @ Description: Vidéos, sons et photos à sauver sur cet appareil
  @ Modified by: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Modified time: Lundi 28 Décembre 2026 17:13
-->
<script setup lang="ts">
import { computed } from 'vue';
import { sizeLabel, t } from '../i18n';
import { clock } from '../media/recording';
import type { Take } from '../media/useTakes';

const props = defineProps<{ takes: readonly Readonly<Take>[] }>();
defineEmits<{ save: [id: number]; remove: [id: number] }>();

// Le plus récent en haut : c'est celui qu'on veut voir juste après l'avoir fait
const newest = computed(() => [...props.takes].reverse());

/** Écrit la durée, s'il y en a une, et la taille. */
function details(take: Readonly<Take>): string {
  return [...(take.seconds === null ? [] : [clock(take.seconds)]), sizeLabel(t, take.bytes)].join(' · ');
}
</script>

<template>
  <section :aria-label="t.takes" class="grid gap-3 rounded-3xl border border-line bg-surface p-4">
    <ul class="grid max-h-[34dvh] gap-3 overflow-y-auto">
      <li v-for="take in newest" :key="take.id" class="flex flex-wrap items-center gap-3">
        <img v-if="take.kind === 'photo'" :src="take.url" :alt="t.takeKinds.photo" class="size-12 rounded-lg object-cover" />
        <p class="min-w-0 flex-1 text-sm">
          <strong class="block font-semibold">{{ t.takeKinds[take.kind] }}</strong>
          <span class="text-muted tabular-nums">{{ details(take) }}</span>
        </p>
        <a
          :href="take.url"
          :download="take.name"
          class="grid min-h-12 place-items-center rounded-full border px-5 font-semibold"
          :class="take.saved ? 'border-line' : 'border-accent bg-accent text-ground'"
          @click="$emit('save', take.id)"
        >
          {{ take.saved ? t.takeSaveAgain : t.takeSave }}
        </a>
        <!-- Seulement après la sauvegarde : un appui de travers ne doit rien faire perdre -->
        <button v-if="take.saved" type="button" class="min-h-12 rounded-full border border-line px-4" @click="$emit('remove', take.id)">
          {{ t.takeRemove }}
        </button>
      </li>
    </ul>
    <p v-if="takes.some((take) => !take.saved)" class="text-sm text-muted">{{ t.takeWarning }}</p>
  </section>
</template>
