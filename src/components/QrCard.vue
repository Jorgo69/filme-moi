<!--
  @ Author: Ibra Le Jorgo
  @ Email: 99897800+Jorgo69@users.noreply.github.com
  @ Create Time: Lundi 28 Décembre 2026 15:06
  @ Description: Affiche le lien d'invitation en QR code
-->
<script setup lang="ts">
import { encode } from 'uqr';
import { computed } from 'vue';
import { t } from '../i18n';

const props = defineProps<{ url: string }>();

// Bordure de 2 cases : le fond blanc de la carte complète la marge demandée par les lecteurs
const qr = computed(() => encode(props.url, { border: 2 }));

/** Dessine toutes les cases noires en un seul tracé : pas de HTML injecté, et un dessin léger. */
const path = computed(() =>
  qr.value.data
    .flatMap((row, y) => row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : '')))
    .join(''),
);
</script>

<template>
  <!-- Fond blanc obligatoire : beaucoup de téléphones ne lisent pas un code clair sur fond sombre -->
  <div v-bind="{ 'data-url': url }" class="aspect-square w-full max-w-80 rounded-3xl bg-white p-4">
    <svg :viewBox="`0 0 ${qr.size} ${qr.size}`" role="img" :aria-label="t.qrLabel" shape-rendering="crispEdges">
      <path :d="path" fill="#000" />
    </svg>
  </div>
</template>
