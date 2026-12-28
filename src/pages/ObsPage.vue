<!--
  @ Author: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Create Time: Lundi 28 Décembre 2026 18:40
  @ Description: Page ouverte dans OBS : l'image et le son, sans aucun bouton
  @ Modified by: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Modified time: Lundi 28 Décembre 2026 20:55
-->
<script setup lang="ts">
import { computed } from 'vue';
import VideoFrame from '../components/VideoFrame.vue';
import type { Invite } from '../link/invite';
import { lookStyle } from '../media/look';
import { useObsOutput } from './useObsOutput';

const props = defineProps<{ invite: Invite }>();
const { streams, filming, look } = useObsOutput(props.invite);
const style = computed(() => lookStyle(look.value));

/**
 * Joue un flux avec le son. OBS l'accepte ; un navigateur ordinaire peut refuser
 * le son sans appui sur la page, alors on montre au moins l'image.
 * @param element - la balise vidéo, ou null quand elle disparaît
 * @param stream - le flux à jouer
 */
function play(element: unknown, stream: MediaStream): void {
  if (!(element instanceof HTMLVideoElement) || element.srcObject === stream) return;
  element.srcObject = stream;
  element.play().catch((error: unknown) => {
    if (!(error instanceof DOMException) || error.name !== 'NotAllowedError') return;
    element.muted = true;
    void element.play().catch(() => undefined);
  });
}
</script>

<template>
  <!-- obs-page rend le fond transparent : voir styles.css -->
  <main class="obs-page relative h-dvh overflow-hidden">
    <VideoFrame v-for="stream in streams" :key="stream.id" class="absolute inset-0">
      <video :ref="(element) => play(element, stream)" autoplay playsinline class="size-full object-cover" :class="{ 'opacity-0': !filming }" :style="style" />
    </VideoFrame>
  </main>
</template>
