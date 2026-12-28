<!--
  @ Author: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Create Time: Lundi 28 Décembre 2026 15:06
  @ Description: Affiche un flux en direct, sur l'ordi ou sur le téléphone
  @ Modified by: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Modified time: Lundi 28 Décembre 2026 20:45
-->
<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue';
import { type Look, lookStyle, NEUTRAL } from '../media/look';
import VideoFrame from './VideoFrame.vue';

const props = defineProps<{ stream: MediaStream | null; muted: boolean; mirrored?: boolean; cover?: boolean; look?: Look }>();
const video = ref<HTMLVideoElement | null>(null);
const style = computed(() => lookStyle(props.look ?? NEUTRAL, props.mirrored));

// srcObject n'existe pas comme attribut HTML : il faut le poser à la main
watchEffect(() => {
  if (video.value && video.value.srcObject !== props.stream) video.value.srcObject = props.stream;
});
</script>

<template>
  <!-- cover remplit l'écran, sinon toute l'image se voit -->
  <component :is="cover ? 'div' : VideoFrame" class="size-full overflow-hidden">
    <!-- playsinline : sans lui, l'iPhone ouvre la vidéo en plein écran tout seul -->
    <video ref="video" autoplay playsinline :muted="muted" class="size-full object-cover" :style="style" />
  </component>
</template>
