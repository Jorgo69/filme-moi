<!--
  @ Author: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Create Time: Lundi 28 Décembre 2026 15:06
  @ Description: Affiche un flux en direct, sur l'ordi ou sur le téléphone
-->
<script setup lang="ts">
import { ref, watchEffect } from 'vue';

const props = defineProps<{ stream: MediaStream | null; muted: boolean; mirrored?: boolean; cover?: boolean }>();
const video = ref<HTMLVideoElement | null>(null);

// srcObject n'existe pas comme attribut HTML : il faut le poser à la main
watchEffect(() => {
  if (video.value && video.value.srcObject !== props.stream) video.value.srcObject = props.stream;
});
</script>

<template>
  <!-- playsinline : sans lui, l'iPhone ouvre la vidéo en plein écran tout seul -->
  <video
    ref="video"
    autoplay
    playsinline
    :muted="muted"
    class="size-full"
    :class="[cover ? 'object-cover' : 'object-contain', { '-scale-x-100': mirrored }]"
  />
</template>
