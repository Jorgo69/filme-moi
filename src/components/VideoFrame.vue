<!--
  @ Author: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Create Time: Lundi 28 Décembre 2026 20:55
  @ Description: Cadre qui colle à l'image : en zoomant, on voit exactement ce qui est enregistré
-->
<script setup lang="ts">
import { ref } from 'vue';

// Largeur divisée par hauteur
const ratio = ref(16 / 9);

/** Suit la forme de l'image, qui change quand le téléphone tourne. */
function measure(event: Event): void {
  const { videoWidth, videoHeight } = event.target as HTMLVideoElement;
  if (videoWidth > 0 && videoHeight > 0) ratio.value = videoWidth / videoHeight;
}
</script>

<template>
  <div class="@container-size grid size-full place-items-center">
    <!-- capture : ces évènements de la vidéo ne remontent pas d'eux-mêmes -->
    <div class="overflow-hidden" :style="{ width: `min(100cqw, 100cqh * ${ratio})`, aspectRatio: ratio }" @loadedmetadata.capture="measure" @resize.capture="measure">
      <slot />
    </div>
  </div>
</template>
