<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import type { UiOption } from "../core/types";

export interface UiSegmentedOption extends UiOption {
  badge?: string | number;
}

const model = defineModel<string | number>({ default: "" });

const props = withDefaults(
  defineProps<{
    options: ReadonlyArray<UiSegmentedOption>;
    label?: string;
    size?: "sm" | "md" | "lg";
    fullWidth?: boolean;
    disabled?: boolean;
  }>(),
  { label: "分段选择", size: "md", fullWidth: false, disabled: false },
);

const rootEl = ref<HTMLElement | null>(null);
const thumbX = ref(0);
const thumbW = ref(0);
const thumbReady = ref(false);
const thumbAnimated = ref(false);
let resizeObserver: ResizeObserver | null = null;

function isSelected(opt: UiSegmentedOption) {
  return String(model.value) === String(opt.value);
}

function measureThumb(animate: boolean) {
  const root = rootEl.value;
  if (!root) return;
  const active = root.querySelector<HTMLElement>('.ui-seg-btn[data-active="true"]');
  if (!active || active.offsetWidth <= 0) {
    thumbReady.value = false;
    return;
  }
  thumbX.value = active.offsetLeft;
  thumbW.value = active.offsetWidth;
  if (!thumbReady.value) {
    thumbAnimated.value = false;
    thumbReady.value = true;
    requestAnimationFrame(() => {
      thumbAnimated.value = true;
    });
  } else {
    thumbAnimated.value = animate;
  }
}

function select(opt: UiSegmentedOption) {
  if (props.disabled || opt.disabled) return;
  model.value = opt.value;
}

function onKeyDown(event: KeyboardEvent, idx: number) {
  const enabledIndices = props.options
    .map((o, i) => (!props.disabled && !o.disabled ? i : -1))
    .filter((i) => i >= 0);
  if (!enabledIndices.length) return;
  const pos = enabledIndices.indexOf(idx);
  let targetIdx: number | undefined;
  if (event.key === "ArrowRight" || event.key === "ArrowDown") {
    event.preventDefault();
    targetIdx = enabledIndices[(pos + 1) % enabledIndices.length];
  } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
    event.preventDefault();
    targetIdx = enabledIndices[(pos - 1 + enabledIndices.length) % enabledIndices.length];
  } else if (event.key === "Home") {
    event.preventDefault();
    targetIdx = enabledIndices[0];
  } else if (event.key === "End") {
    event.preventDefault();
    targetIdx = enabledIndices[enabledIndices.length - 1];
  }
  if (targetIdx !== undefined) {
    const nextOpt = props.options[targetIdx];
    model.value = nextOpt.value;
    void nextTick(() => {
      const btns = rootEl.value?.querySelectorAll<HTMLButtonElement>(".ui-seg-btn");
      btns?.[targetIdx!]?.focus();
    });
  }
}

watch(
  () => [model.value, props.options, props.size, props.fullWidth],
  () => {
    void nextTick(() => measureThumb(true));
  },
  { deep: true },
);

onMounted(() => {
  void nextTick(() => {
    measureThumb(false);
    if (typeof ResizeObserver !== "undefined" && rootEl.value) {
      resizeObserver = new ResizeObserver(() => measureThumb(false));
      resizeObserver.observe(rootEl.value);
    }
  });
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
});
</script>

<template>
  <div
    ref="rootEl"
    class="ui-segmented-ctrl"
    role="radiogroup"
    :aria-label="label"
    :data-size="size"
    :data-full-width="fullWidth || undefined"
    :data-thumb-ready="thumbReady || undefined"
  >
    <span
      class="ui-seg-thumb"
      aria-hidden="true"
      :data-ready="thumbReady || undefined"
      :data-animated="thumbAnimated || undefined"
      :style="{
        width: `${thumbW}px`,
        transform: `translate3d(${thumbX}px, 0, 0)`,
      }"
    />
    <button
      v-for="(opt, idx) in options"
      :key="String(opt.value)"
      type="button"
      role="radio"
      class="ui-seg-btn"
      :aria-checked="isSelected(opt)"
      :data-active="isSelected(opt) || undefined"
      :tabindex="isSelected(opt) ? 0 : -1"
      :disabled="disabled || opt.disabled"
      @click="select(opt)"
      @keydown="onKeyDown($event, idx)"
    >
      <span>{{ opt.label }}</span>
      <span v-if="opt.badge !== undefined" class="ui-seg-badge">{{ opt.badge }}</span>
    </button>
  </div>
</template>
