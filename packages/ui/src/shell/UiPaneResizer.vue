<script setup lang="ts">
import { ref } from "vue";

const props = withDefaults(
  defineProps<{
    side: "left" | "right";
    width: number;
    minWidth?: number;
    maxWidth?: number;
    defaultWidth?: number;
    label?: string;
  }>(),
  {
    minWidth: 188,
    maxWidth: 560,
    defaultWidth: 240,
    label: "",
  },
);

const emit = defineEmits<{
  "update:width": [value: number];
  resizeEnd: [value: number];
}>();

const dragging = ref(false);

function clamp(v: number): number {
  return Math.round(Math.min(props.maxWidth, Math.max(props.minWidth, v)));
}

function onPointerDown(ev: PointerEvent) {
  if (ev.button !== 0) return;
  ev.preventDefault();
  (ev.currentTarget as HTMLElement | null)?.setPointerCapture?.(ev.pointerId);
  const startX = ev.clientX;
  const startWidth = props.width;
  let latest = startWidth;
  dragging.value = true;
  if (typeof document !== "undefined") {
    document.body.dataset.uiResizing = "true";
  }

  let raf = 0;
  let pendingX = startX;
  const commit = () => {
    const delta = props.side === "left" ? pendingX - startX : startX - pendingX;
    const next = clamp(startWidth + delta);
    if (next !== latest) {
      latest = next;
      emit("update:width", next);
    }
  };
  const onMove = (moveEv: PointerEvent) => {
    pendingX = moveEv.clientX;
    if (raf) return;
    raf = window.requestAnimationFrame(() => {
      raf = 0;
      commit();
    });
  };

  const onFinish = () => {
    if (raf) {
      window.cancelAnimationFrame(raf);
      raf = 0;
      commit();
    }
    dragging.value = false;
    if (typeof document !== "undefined") {
      delete document.body.dataset.uiResizing;
    }
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onFinish);
    window.removeEventListener("pointercancel", onFinish);
    emit("resizeEnd", latest);
  };

  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerup", onFinish);
  window.addEventListener("pointercancel", onFinish);
}

function onDoubleClick() {
  const next = clamp(props.defaultWidth);
  emit("update:width", next);
  emit("resizeEnd", next);
}

function onKeyDown(ev: KeyboardEvent) {
  const step = ev.shiftKey ? 32 : 16;
  if (ev.key === "ArrowLeft" || ev.key === "ArrowRight") {
    ev.preventDefault();
    const dir = ev.key === "ArrowRight" ? 1 : -1;
    const signed = props.side === "left" ? dir : -dir;
    const next = clamp(props.width + signed * step);
    emit("update:width", next);
    emit("resizeEnd", next);
  } else if (ev.key === "Home") {
    ev.preventDefault();
    const next = clamp(props.defaultWidth);
    emit("update:width", next);
    emit("resizeEnd", next);
  }
}
</script>

<template>
  <div
    role="separator"
    tabindex="0"
    aria-orientation="vertical"
    :aria-label="label || (side === 'left' ? '调整左侧栏宽度' : '调整右侧面板宽度')"
    :aria-valuenow="Math.round(width)"
    :aria-valuemin="minWidth"
    :aria-valuemax="maxWidth"
    :data-side="side"
    :data-dragging="dragging ? 'true' : undefined"
    class="ui-desktop-resizer"
    title="左右拖拽调整宽度（双击还原默认）"
    @pointerdown="onPointerDown"
    @dblclick="onDoubleClick"
    @keydown="onKeyDown"
  />
</template>
