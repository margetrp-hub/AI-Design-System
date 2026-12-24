<script setup lang="ts">
import { computed, nextTick, onUnmounted, ref, useId, watch } from "vue";

const props = withDefaults(
  defineProps<{
    open: boolean;
    title?: string;
    /** Resting heights as viewport fractions, ascending. */
    snapPoints?: number[];
  }>(),
  { snapPoints: () => [0.5, 0.92] },
);

const emit = defineEmits<{
  "update:open": [open: boolean];
  close: [];
}>();

const sheetEl = ref<HTMLElement>();
const titleId = useId();
const snapIndex = ref(0);
const dragOffset = ref(0);
const dragging = ref(false);
let startY = 0;
let pointerId: number | null = null;
let suppressClick = false;
let previouslyFocused: HTMLElement | null = null;

const sortedSnaps = computed(() =>
  [...props.snapPoints].filter((s) => s > 0 && s <= 1).sort((a, b) => a - b),
);
const currentSnap = computed(
  () => sortedSnaps.value[snapIndex.value] ?? sortedSnaps.value[0] ?? 0.5,
);

const sheetStyle = computed(() => ({
  height: `${currentSnap.value * 100}dvh`,
  transform: dragOffset.value ? `translateY(${dragOffset.value}px)` : undefined,
}));

function close() {
  emit("update:open", false);
  emit("close");
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === "Escape") {
    event.preventDefault();
    close();
  }
}

watch(
  () => props.open,
  async (open) => {
    if (open) {
      snapIndex.value = 0;
      dragOffset.value = 0;
      previouslyFocused =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      document.addEventListener("keydown", onKeydown);
      await nextTick();
      const focusable = sheetEl.value?.querySelector<HTMLElement>(
        "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])",
      );
      (focusable ?? sheetEl.value)?.focus();
    } else {
      document.removeEventListener("keydown", onKeydown);
      previouslyFocused?.focus?.();
      previouslyFocused = null;
    }
  },
);

onUnmounted(() => document.removeEventListener("keydown", onKeydown));

function onHandlePointerDown(event: PointerEvent) {
  pointerId = event.pointerId;
  startY = event.clientY;
  dragging.value = true;
  (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
}

function onHandlePointerMove(event: PointerEvent) {
  if (event.pointerId !== pointerId) return;
  dragOffset.value = event.clientY - startY;
}

function onHandlePointerUp(event: PointerEvent) {
  if (event.pointerId !== pointerId) return;
  pointerId = null;
  dragging.value = false;
  const viewport = window.innerHeight || 1;
  // Fraction the sheet would occupy if released here (dragging down shrinks it).
  const target = currentSnap.value - dragOffset.value / viewport;
  suppressClick = Math.abs(dragOffset.value) > 4;
  dragOffset.value = 0;
  const snaps = sortedSnaps.value;
  const lowest = snaps[0] ?? 0.5;
  if (target < lowest * 0.6) {
    close();
    return;
  }
  let nearest = 0;
  snaps.forEach((snap, i) => {
    if (Math.abs(snap - target) < Math.abs(snaps[nearest]! - target)) {
      nearest = i;
    }
  });
  snapIndex.value = nearest;
}

function onHandleKeydown(event: KeyboardEvent) {
  const snaps = sortedSnaps.value;
  if (event.key === "ArrowUp" && snapIndex.value < snaps.length - 1) {
    event.preventDefault();
    snapIndex.value += 1;
  } else if (event.key === "ArrowDown") {
    event.preventDefault();
    if (snapIndex.value > 0) snapIndex.value -= 1;
    else close();
  }
}

function onHandleClick() {
  // A plain click (no drag) cycles to the next snap point.
  if (suppressClick) {
    suppressClick = false;
    return;
  }
  const snaps = sortedSnaps.value;
  if (snaps.length > 1) snapIndex.value = (snapIndex.value + 1) % snaps.length;
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="ui-bottom-sheet-backdrop"
      @click.self="close"
    >
      <div
        ref="sheetEl"
        class="ui-bottom-sheet"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="title ? titleId : undefined"
        :aria-label="title ? undefined : '底部面板'"
        :data-dragging="dragging || undefined"
        :style="sheetStyle"
        tabindex="-1"
      >
        <button
          type="button"
          class="ui-bottom-sheet-handle"
          aria-label="拖动调整高度，下拉关闭"
          @pointerdown="onHandlePointerDown"
          @pointermove="onHandlePointerMove"
          @pointerup="onHandlePointerUp"
          @pointercancel="onHandlePointerUp"
          @keydown="onHandleKeydown"
          @click="onHandleClick"
        />
        <h2 v-if="title" :id="titleId" class="ui-bottom-sheet-title">
          {{ title }}
        </h2>
        <div class="ui-bottom-sheet-body">
          <slot />
        </div>
      </div>
    </div>
  </Teleport>
</template>
