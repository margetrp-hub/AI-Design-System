<script setup lang="ts">
import { computed, ref } from "vue";

const mode = defineModel<"split" | "side-by-side">("mode", { default: "split" });
const position = defineModel<number>("position", { default: 50 });

const props = withDefaults(
  defineProps<{
    beforeLabel?: string;
    afterLabel?: string;
    beforeSrc?: string;
    afterSrc?: string;
    beforeAlt?: string;
    afterAlt?: string;
  }>(),
  {
    beforeLabel: "优化前",
    afterLabel: "优化后",
    beforeAlt: "对比前画面",
    afterAlt: "对比后画面",
  },
);

const stageRef = ref<HTMLElement | null>(null);
const dragging = ref(false);
const holdingBefore = ref(false);

const effectivePos = computed(() =>
  holdingBefore.value ? 100 : Math.max(0, Math.min(100, position.value)),
);

function updateFromPointer(clientX: number) {
  const el = stageRef.value;
  if (!el) return;
  const rect = el.getBoundingClientRect();
  if (rect.width <= 0) return;
  position.value = Math.round(
    Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100)),
  );
}

function onPointerDown(e: PointerEvent) {
  if (mode.value !== "split") return;
  dragging.value = true;
  (e.currentTarget as HTMLElement | null)?.setPointerCapture?.(e.pointerId);
  updateFromPointer(e.clientX);
}

function onPointerMove(e: PointerEvent) {
  if (!dragging.value || mode.value !== "split") return;
  updateFromPointer(e.clientX);
}

function onKeyDown(e: KeyboardEvent) {
  if (mode.value !== "split") return;
  if (e.key === "ArrowLeft") {
    e.preventDefault();
    position.value = Math.max(0, position.value - 4);
  } else if (e.key === "ArrowRight") {
    e.preventDefault();
    position.value = Math.min(100, position.value + 4);
  }
}
</script>

<template>
  <section class="ui-dual-compare" :data-mode="mode" aria-label="双模式视觉对比">
    <header class="ui-dual-compare-bar">
      <div class="ui-actions">
        <button
          type="button"
          class="ui-button"
          data-size="sm"
          :data-variant="mode === 'split' ? 'primary' : 'ghost'"
          @click="mode = 'split'"
        >
          滑动分屏
        </button>
        <button
          type="button"
          class="ui-button"
          data-size="sm"
          :data-variant="mode === 'side-by-side' ? 'primary' : 'ghost'"
          @click="mode = 'side-by-side'"
        >
          并排对照
        </button>
      </div>
      <div class="ui-actions">
        <span v-if="mode === 'split'" class="ui-badge ui-tabular-nums">{{ effectivePos }}%</span>
        <button
          v-if="mode === 'split'"
          type="button"
          class="ui-button"
          data-size="sm"
          data-variant="secondary"
          @pointerdown="holdingBefore = true"
          @pointerup="holdingBefore = false"
          @pointerleave="holdingBefore = false"
          @pointercancel="holdingBefore = false"
          @keydown.space.prevent="holdingBefore = true"
          @keyup.space="holdingBefore = false"
        >
          按住看原样
        </button>
      </div>
    </header>

    <div v-if="mode === 'side-by-side'" class="ui-dual-compare-grid">
      <figure class="ui-dual-compare-pane">
        <span class="ui-dual-compare-tag">{{ beforeLabel }}</span>
        <slot name="before">
          <img v-if="beforeSrc" :src="beforeSrc" :alt="beforeAlt" />
          <div v-else class="ui-dual-compare-placeholder">{{ beforeLabel }}</div>
        </slot>
      </figure>
      <figure class="ui-dual-compare-pane">
        <span class="ui-dual-compare-tag">{{ afterLabel }}</span>
        <slot name="after">
          <img v-if="afterSrc" :src="afterSrc" :alt="afterAlt" />
          <div v-else class="ui-dual-compare-placeholder">{{ afterLabel }}</div>
        </slot>
      </figure>
    </div>

    <div
      v-else
      ref="stageRef"
      class="ui-dual-compare-stage"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="dragging = false"
      @pointercancel="dragging = false"
    >
      <div class="ui-dual-compare-layer">
        <span class="ui-dual-compare-tag" data-side="after">{{ afterLabel }}</span>
        <slot name="after">
          <img v-if="afterSrc" :src="afterSrc" :alt="afterAlt" />
          <div v-else class="ui-dual-compare-placeholder">{{ afterLabel }}</div>
        </slot>
      </div>
      <div
        class="ui-dual-compare-layer ui-dual-compare-overlay"
        :style="{ clipPath: `inset(0 ${100 - effectivePos}% 0 0)` }"
      >
        <span class="ui-dual-compare-tag" data-side="before">{{ beforeLabel }}</span>
        <slot name="before">
          <img v-if="beforeSrc" :src="beforeSrc" :alt="beforeAlt" />
          <div v-else class="ui-dual-compare-placeholder">{{ beforeLabel }}</div>
        </slot>
      </div>
      <button
        type="button"
        class="ui-dual-compare-handle"
        role="slider"
        aria-label="左右对比分割线"
        :aria-valuemin="0"
        :aria-valuemax="100"
        :aria-valuenow="effectivePos"
        :style="{ left: `${effectivePos}%` }"
        @keydown="onKeyDown"
      >
        <span class="ui-dual-compare-knob" aria-hidden="true">↔</span>
      </button>
    </div>
  </section>
</template>
