<script setup lang="ts">
import { computed } from "vue";
import { useUiLocale } from "../core/theme";

const props = withDefaults(
  defineProps<{
    zoom?: number;
    minZoom?: number;
    maxZoom?: number;
    step?: number;
    mode?: "select" | "pan";
    showModeSwitch?: boolean;
    ariaLabel?: string;
  }>(),
  {
    zoom: 100,
    minZoom: 25,
    maxZoom: 400,
    step: 25,
    mode: "select",
    showModeSwitch: true,
  },
);

const emit = defineEmits<{
  (e: "zoom-in", nextZoom: number): void;
  (e: "zoom-out", nextZoom: number): void;
  (e: "zoom-reset", nextZoom: number): void;
  (e: "fit-view"): void;
  (e: "update:mode", mode: "select" | "pan"): void;
}>();

const { t } = useUiLocale();
const resolvedAriaLabel = computed(() => props.ariaLabel ?? t("canvas.toolbarLabel"));
const stepZoom = (delta: number) => Math.max(props.minZoom, Math.min(props.maxZoom, props.zoom + delta));
</script>

<template>
  <div class="ui-canvas-toolbar" role="toolbar" :aria-label="resolvedAriaLabel">
    <div v-if="showModeSwitch" class="ui-canvas-toolbar-group" role="group" :aria-label="t('canvas.modeGroupLabel')">
      <button
        type="button"
        class="ui-seg-btn"
        :aria-pressed="mode === 'select'"
        @click="emit('update:mode', 'select')"
      >
        {{ t("canvas.selectMode") }}
      </button>
      <button
        type="button"
        class="ui-seg-btn"
        :aria-pressed="mode === 'pan'"
        @click="emit('update:mode', 'pan')"
      >
        {{ t("canvas.panMode") }}
      </button>
    </div>

    <div class="ui-canvas-toolbar-group" role="group" :aria-label="t('canvas.zoomGroupLabel')">
      <button
        type="button"
        class="ui-canvas-toolbar-btn"
        :aria-label="t('canvas.zoomOut')"
        :disabled="zoom <= minZoom"
        @click="emit('zoom-out', stepZoom(-step))"
      >
        -
      </button>
      <button
        type="button"
        class="ui-canvas-toolbar-zoom ui-tabular-nums"
        :aria-label="t('canvas.zoomReset')"
        @click="emit('zoom-reset', 100)"
      >
        {{ zoom }}%
      </button>
      <button
        type="button"
        class="ui-canvas-toolbar-btn"
        :aria-label="t('canvas.zoomIn')"
        :disabled="zoom >= maxZoom"
        @click="emit('zoom-in', stepZoom(step))"
      >
        +
      </button>
      <button
        type="button"
        class="ui-canvas-toolbar-btn"
        :aria-label="t('canvas.fitView')"
        @click="emit('fit-view')"
      >
        {{ t("canvas.fitLabel") }}
      </button>
    </div>

    <div v-if="$slots.default" class="ui-canvas-toolbar-group">
      <slot />
    </div>
  </div>
</template>
