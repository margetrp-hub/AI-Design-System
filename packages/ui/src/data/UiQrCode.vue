<script setup lang="ts">
import { computed } from "vue";
import { encodeQrMatrix, type QrEccLevel } from "@ai-design-system/effects";

// Token exception: QR modules need fixed light/dark contrast to stay
// scannable in both themes, so they do not follow var(--ui-surface/text).
const QR_PALETTE = Object.freeze({ background: "#ffffff", foreground: "#0f172a" });

const props = withDefaults(
  defineProps<{
    value: string;
    size?: number;
    ecc?: QrEccLevel;
    label?: string;
    scanline?: boolean;
    caption?: string;
  }>(),
  {
    size: 160,
    ecc: "M",
    label: "二维码",
    scanline: false,
  },
);

const qr = computed(() => {
  const { size: modules, modules: grid } = encodeQrMatrix(props.value, { ecc: props.ecc });
  const quiet = 4;
  const parts: string[] = [];
  for (let r = 0; r < modules; r++) {
    let c = 0;
    while (c < modules) {
      if (!grid[r * modules + c]) {
        c++;
        continue;
      }
      const start = c;
      while (c < modules && grid[r * modules + c]) c++;
      parts.push(`M${start + quiet} ${r + quiet}h${c - start}v1h-${c - start}z`);
    }
  }
  return { total: modules + quiet * 2, path: parts.join("") };
});
</script>

<template>
  <figure class="ui-qr-card" :data-scanline="scanline ? 'true' : undefined">
    <div class="ui-qr-frame" :style="{ width: `${size}px`, height: `${size}px` }">
      <span v-if="scanline" class="ui-qr-corners" aria-hidden="true" />
      <span v-if="scanline" class="ui-qr-beam" aria-hidden="true" />
      <svg
        class="ui-qr-svg"
        :width="size"
        :height="size"
        :viewBox="`0 0 ${qr.total} ${qr.total}`"
        shape-rendering="crispEdges"
        role="img"
        :aria-label="label"
      >
        <rect x="0" y="0" :width="qr.total" :height="qr.total" :fill="QR_PALETTE.background" />
        <path :d="qr.path" :fill="QR_PALETTE.foreground" />
      </svg>
    </div>
    <figcaption v-if="caption" class="ui-qr-caption">{{ caption }}</figcaption>
  </figure>
</template>
