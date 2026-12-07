<script setup lang="ts">
import { computed, ref } from "vue";
import { resolveSlideProgress } from "@ai-design-system/effects";

const confirmed = defineModel<boolean>({ default: false });

const props = withDefaults(
  defineProps<{
    label?: string;
    confirmedLabel?: string;
    threshold?: number;
    disabled?: boolean;
    resettable?: boolean;
  }>(),
  {
    label: "向右滑动确认执行",
    confirmedLabel: "已确认",
    threshold: 0.86,
    disabled: false,
    resettable: true,
  },
);

const emit = defineEmits<{
  confirm: [];
  reset: [];
}>();

const trackRef = ref<HTMLElement | null>(null);
const dragging = ref(false);
const dragRatio = ref(0);
let startX = 0;
let maxTravel = 180;

const effectiveProgress = computed(() =>
  confirmed.value ? 1 : dragRatio.value,
);

function startDrag(event: PointerEvent) {
  if (props.disabled || confirmed.value) return;
  const track = trackRef.value;
  if (!track) return;
  const thumbW = 42;
  maxTravel = Math.max(48, track.clientWidth - thumbW - 8);
  startX = event.clientX - dragRatio.value * maxTravel;
  dragging.value = true;
  (event.currentTarget as HTMLElement | null)?.setPointerCapture?.(event.pointerId);
}

function moveDrag(event: PointerEvent) {
  if (!dragging.value || props.disabled || confirmed.value) return;
  const res = resolveSlideProgress(event.clientX - startX, maxTravel, props.threshold);
  dragRatio.value = res.progress;
  if (res.confirmed) {
    dragging.value = false;
    confirmed.value = true;
    emit("confirm");
  }
}

function endDrag() {
  if (!dragging.value) return;
  dragging.value = false;
  if (!confirmed.value) dragRatio.value = 0;
}

function onKeyDown(event: KeyboardEvent) {
  if (props.disabled) return;
  if (!confirmed.value && (event.key === "Enter" || event.key === " " || event.key === "ArrowRight")) {
    event.preventDefault();
    dragRatio.value = 1;
    confirmed.value = true;
    emit("confirm");
  } else if (confirmed.value && props.resettable && (event.key === "ArrowLeft" || event.key === "Escape")) {
    event.preventDefault();
    resetSlide();
  }
}

function resetSlide() {
  if (props.disabled || !props.resettable) return;
  confirmed.value = false;
  dragRatio.value = 0;
  emit("reset");
}
</script>

<template>
  <div
    ref="trackRef"
    class="ui-slide-confirm"
    :data-confirmed="confirmed ? 'true' : 'false'"
    :data-dragging="dragging ? 'true' : 'false'"
    :data-disabled="disabled ? 'true' : 'false'"
    :style="{ '--ui-slide-p': String(effectiveProgress) }"
  >
    <div class="ui-slide-confirm-fill" aria-hidden="true" />
    <span class="ui-slide-confirm-label">
      {{ confirmed ? confirmedLabel : label }}
    </span>
    <button
      type="button"
      class="ui-slide-confirm-thumb"
      role="slider"
      :aria-label="confirmed ? confirmedLabel : label"
      :aria-valuemin="0"
      :aria-valuemax="100"
      :aria-valuenow="Math.round(effectiveProgress * 100)"
      :disabled="disabled || confirmed"
      @pointerdown="startDrag"
      @pointermove="moveDrag"
      @pointerup="endDrag"
      @pointercancel="endDrag"
      @keydown="onKeyDown"
    >
      <svg v-if="confirmed" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
        <path d="M3.5 8.2 6.6 11.2 12.5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      <svg v-else viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
        <path d="M5 3.5 9.5 8 5 12.5M9.5 3.5 14 8l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </button>
    <button
      v-if="confirmed && resettable && !disabled"
      type="button"
      class="ui-slide-confirm-reset"
      aria-label="重置滑动确认"
      @click="resetSlide"
    >
      重置
    </button>
  </div>
</template>
