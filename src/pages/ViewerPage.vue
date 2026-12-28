<!--
  @ Author: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Create Time: Lundi 28 Décembre 2026 15:06
  @ Description: Page de l'appareil qui affiche : invitation, puis direct
  @ Modified by: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Modified time: Lundi 28 Décembre 2026 20:45
-->
<script setup lang="ts">
import { Maximize, Volume2, VolumeX } from '../components/icons';
import { computed, ref } from 'vue';
import CopyLink from '../components/CopyLink.vue';
import InstallApp from '../components/InstallApp.vue';
import LanguageSelect from '../components/LanguageSelect.vue';
import LiveControls from '../components/LiveControls.vue';
import ObsMenu from '../components/ObsMenu.vue';
import PhotoFlash from '../components/PhotoFlash.vue';
import PromptView from '../components/PromptView.vue';
import RecBadge from '../components/RecBadge.vue';
import TakeList from '../components/TakeList.vue';
import QrCard from '../components/QrCard.vue';
import SoundStage from '../components/SoundStage.vue';
import StatusBadge from '../components/StatusBadge.vue';
import UiIconButton from '../components/UiIconButton.vue';
import VideoStage from '../components/VideoStage.vue';
import { liveLabel, t } from '../i18n';
import { useClock } from '../media/useClock';
import { useLevel } from '../media/useLevel';
import { useInstall } from '../pwa/useInstall';
import { useViewer } from './useViewer';

const { url, status, problem, stream, filming, theirMic, own, recorder, takes, prompt, picture, background, obs, photoCount, takePhoto, choice, choose, canFlip, toggleRecord, toggleCamera, flip, stop } = useViewer();
const { way: installWay, install } = useInstall();
const stage = ref<HTMLElement | null>(null);

// Muet au départ : les deux appareils sont souvent côte à côte, le son sifflerait
const muted = ref(true);

// Cet appareil reçoit l'autre son : il peut montrer les deux niveaux
const levelHere = useLevel(own.stream, own.on);
const levelThere = useLevel(stream, theirMic);

const live = computed(() => status.value === 'live');
const label = computed(() => (live.value ? liveLabel(t, filming.value, choice.value) : t.linked));

const { recording } = recorder;
const { look } = picture;
const { shown } = background;
const promptShown = prompt.shown;
const takeList = takes.list;
const recTime = useClock(recorder.startedAt);

const notice = computed(() => {
  const cause = recorder.problem.value ?? own.problem.value;
  if (cause) return t.problems[cause];
  if (recorder.asked.value) return t.recordAsked;
  return own.asked.value ? t.micAsked : null;
});

/** Entre en plein écran ou en sort. */
function toggleFullscreen(): void {
  if (document.fullscreenElement) void document.exitFullscreen();
  else void stage.value?.requestFullscreen();
}
</script>

<template>
  <main v-if="status === 'waiting'" class="mx-auto grid min-h-full max-w-5xl content-center gap-12 p-6 md:grid-cols-[1fr_20rem] md:items-center md:p-8">
    <section>
      <!-- Liaison coupée : les enregistrements restent là, à sauver -->
      <TakeList v-if="takeList.length > 0" class="mb-8" :takes="takeList" @save="takes.markSaved" @remove="takes.remove" />
      <div class="flex flex-wrap items-center justify-between gap-3">
        <StatusBadge :label="t.waiting" />
        <LanguageSelect />
      </div>
      <h1 class="mt-6 text-3xl leading-tight font-semibold text-balance md:text-5xl">{{ t.tagline }}</h1>
      <ol class="mt-8 grid gap-3 text-lg">
        <li v-for="(step, index) in t.steps" :key="step" class="flex gap-4">
          <span class="font-semibold text-accent tabular-nums">{{ index + 1 }}</span>{{ step }}
        </li>
      </ol>
      <p class="mt-8 max-w-prose text-muted">{{ t.privacy }}</p>
      <InstallApp class="mt-8" :way="installWay" @install="install" />
      <p v-if="problem" role="alert" class="mt-6 text-danger">{{ t.problems[problem] }}</p>
    </section>
    <!-- Sur téléphone le code passe en premier : l'autre appareil doit pouvoir le scanner sans défiler -->
    <div class="order-first grid justify-items-center gap-4 md:order-none">
      <QrCard :url="url" />
      <CopyLink :url="url" />
    </div>
  </main>

  <main v-else ref="stage" class="relative h-dvh bg-black">
    <!-- La vidéo reste en place sans image : c'est elle qui joue le son -->
    <VideoStage :stream="shown" :muted="muted" :look="look" />
    <SoundStage v-if="live && !filming" :mic="choice !== 'none'" />
    <p v-if="!live" class="absolute inset-0 grid place-items-center p-8 text-center text-lg text-muted">{{ t.opening }}</p>

    <PhotoFlash :count="photoCount" />
    <div class="absolute inset-x-5 top-5 grid gap-3 sm:right-auto sm:w-80">
      <div class="flex flex-wrap gap-2">
        <StatusBadge :label="label" :live="live" />
        <RecBadge v-if="recTime" :time="recTime" />
      </div>
      <!-- Grand écran : à côté des badges, au milieu en haut, près de la caméra -->
      <PromptView v-if="live && promptShown" :control="prompt" class="sm:absolute! sm:top-0 sm:left-[calc(100%+1rem)] sm:w-[calc(100vw-24rem)] sm:max-w-3xl" />
      <TakeList v-if="takeList.length > 0" :takes="takeList" @save="takes.markSaved" @remove="takes.remove" />
    </div>
    <div v-if="live" class="absolute inset-x-0 bottom-6 grid justify-items-center gap-5 px-4">
      <p v-if="notice" role="alert" class="rounded-2xl bg-surface px-5 py-3 text-center">{{ notice }}</p>
      <LiveControls
        :camera="filming"
        :choice="choice"
        :can-flip="canFlip"
        :prompt="prompt"
        :picture="picture"
        :background="background"
        :recording="recording"
        :level-here="levelHere"
        :level-there="levelThere"
        @record="toggleRecord"
        @photo="takePhoto"
        @camera="toggleCamera"
        @choose="choose"
        @flip="flip"
        @stop="stop"
      >
        <UiIconButton :label="muted ? t.soundOn : t.soundOff" @click="muted = !muted">
          <VolumeX v-if="muted" /><Volume2 v-else />
        </UiIconButton>
        <UiIconButton :label="t.fullscreen" @click="toggleFullscreen"><Maximize /></UiIconButton>
        <!-- OBS tourne sur un ordi : inutile sur un petit écran -->
        <ObsMenu class="hidden md:block" :control="obs" />
      </LiveControls>
    </div>
  </main>
</template>
