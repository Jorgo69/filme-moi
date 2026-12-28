<!--
  @ Author: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Create Time: Lundi 28 Décembre 2026 15:06
  @ Description: Page de l'appareil qui filme : choisir, puis voir ce qui est envoyé
  @ Modified by: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Modified time: Lundi 28 Décembre 2026 20:45
-->
<script setup lang="ts">
import { Mic, Video } from '../components/icons';
import { computed } from 'vue';
import LanguageSelect from '../components/LanguageSelect.vue';
import LiveControls from '../components/LiveControls.vue';
import PhotoFlash from '../components/PhotoFlash.vue';
import PromptView from '../components/PromptView.vue';
import RecBadge from '../components/RecBadge.vue';
import SoundStage from '../components/SoundStage.vue';
import StatusBadge from '../components/StatusBadge.vue';
import UiButton from '../components/UiButton.vue';
import VideoStage from '../components/VideoStage.vue';
import { liveLabel, t } from '../i18n';
import type { Invite } from '../link/invite';
import { useClock } from '../media/useClock';
import { useLevel } from '../media/useLevel';
import { useSource } from './useSource';

const props = defineProps<{ invite: Invite }>();
const source = useSource(props.invite);
const { status, problem, stream, camera, mic, choice, choose, canFlip, busy, cameraAsked, micAsked } = source;
const { recordingSince, recordWaiting, toggleRecord, photo, prompt, picture, start, stop, toggleCamera, flip } = source;
const { look } = picture;
const promptShown = prompt.shown;
const photoCount = photo.count;
const recTime = useClock(recordingSince);
const levelHere = useLevel(stream, mic);

const filming = computed(() => camera.value !== 'off');
const label = computed(
  () => ({ idle: t.ready, asking: t.asking, linking: t.linking, live: liveLabel(t, filming.value, choice.value) })[status.value],
);
const notice = computed(() => {
  if (problem.value) return t.problems[problem.value];
  if (photo.failed.value) return t.photoFailed;
  if (cameraAsked.value) return t.cameraAsked;
  if (micAsked.value) return t.micAsked;
  return recordWaiting.value ? t.recordWaiting : null;
});
</script>

<template>
  <main class="relative h-dvh overflow-hidden bg-ground">
    <template v-if="stream">
      <!-- L'aperçu avant est en miroir, comme un selfie ; l'autre écran reçoit l'image dans le bon sens -->
      <VideoStage v-if="filming" :stream="stream" muted cover :mirrored="camera === 'user'" :look="look" />
      <SoundStage v-else :mic="choice !== 'none'" />
      <div class="absolute inset-x-0 bottom-8 grid justify-items-center gap-5 px-4">
        <p v-if="notice" role="alert" class="rounded-2xl bg-surface px-5 py-3 text-center">{{ notice }}</p>
        <LiveControls
          :camera="filming"
          :choice="choice"
          :can-flip="canFlip"
          :prompt="prompt"
          :picture="picture"
          :recording="recordingSince !== null"
          :busy="busy"
          :level-here="levelHere"
          @record="toggleRecord"
          @photo="photo.take"
          @camera="toggleCamera"
          @choose="choose"
          @flip="flip"
          @stop="stop"
        />
      </div>
    </template>

    <section v-else class="mx-auto flex h-full max-w-xl flex-col justify-end gap-4 p-6 pb-12 md:justify-center">
      <h1 class="mb-2 text-4xl leading-tight font-semibold text-balance">{{ t.sourceTitle }}</h1>
      <p v-if="notice" role="alert" class="text-lg text-danger">{{ notice }}</p>
      <UiButton :disabled="status !== 'idle'" @click="start('user')"><Video />{{ t.startVideo }}</UiButton>
      <UiButton tone="second" :disabled="status !== 'idle'" @click="start('off')"><Mic />{{ t.startAudio }}</UiButton>
      <LanguageSelect class="mt-2 self-center" />
    </section>

    <PhotoFlash :count="photoCount" />
    <div class="absolute inset-x-5 top-5 flex flex-wrap gap-2">
      <StatusBadge :label="label" :live="status === 'live'" />
      <RecBadge v-if="recTime" :time="recTime" />
      <PromptView v-if="stream && promptShown" :control="prompt" class="w-full" />
    </div>
  </main>
</template>
