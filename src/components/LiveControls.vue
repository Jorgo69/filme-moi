<!--
  @ Author: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Create Time: Lundi 28 Décembre 2026 16:23
  @ Description: Les mêmes boutons sur les deux appareils : caméra, son, sens, arrêt
  @ Modified by: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Modified time: Lundi 28 Décembre 2026 20:45
-->
<script setup lang="ts">
import { t } from '../i18n';
import type { SoundChoice } from '../pages/useSound';
import type { usePrompt } from '../pages/usePrompt';
import type { useBackground } from '../media/useBackground';
import type { usePicture } from '../pages/usePicture';
import BackgroundChoice from './BackgroundChoice.vue';
import PictureMenu from './PictureMenu.vue';
import PromptMenu from './PromptMenu.vue';
import RecordButton from './RecordButton.vue';
import { Camera, Power, SwitchCamera, Video, VideoOff } from './icons';
import SoundMenu from './SoundMenu.vue';
import UiIconButton from './UiIconButton.vue';

defineProps<{ camera: boolean; choice: SoundChoice; canFlip: boolean; recording: boolean; prompt: ReturnType<typeof usePrompt>; picture: ReturnType<typeof usePicture>; background?: ReturnType<typeof useBackground>; busy?: boolean; levelHere: number; levelThere?: number }>();
defineEmits<{ record: []; photo: []; camera: []; choose: [choice: SoundChoice]; flip: []; stop: [] }>();
</script>

<template>
  <!-- L'icône montre l'état actuel, le nom dit ce que fera le bouton -->
  <nav class="relative flex flex-wrap justify-center gap-3">
    <RecordButton :recording="recording" @click="$emit('record')" />
    <UiIconButton v-if="camera" :label="t.photo" :disabled="busy" @click="$emit('photo')"><Camera /></UiIconButton>
    <slot />
    <UiIconButton :label="camera ? t.cameraOff : t.cameraOn" :disabled="busy" @click="$emit('camera')">
      <Video v-if="camera" /><VideoOff v-else />
    </UiIconButton>
    <SoundMenu :choice="choice" :busy="busy" :level-here="levelHere" v-bind="levelThere === undefined ? {} : { levelThere }" @choose="$emit('choose', $event)" />
    <PromptMenu :control="prompt" />
    <PictureMenu v-if="camera" :control="picture">
      <!-- Seulement sur l'appareil qui affiche : c'est lui qui calcule -->
      <BackgroundChoice v-if="background" :control="background" />
    </PictureMenu>
    <UiIconButton v-if="camera && canFlip" :label="t.flip" :disabled="busy" @click="$emit('flip')"><SwitchCamera /></UiIconButton>
    <UiIconButton :label="t.stop" tone="danger" @click="$emit('stop')"><Power /></UiIconButton>
  </nav>
</template>
