<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import {
  createHoverIntent,
  type HoverIntentController,
} from "@ai-design-system/effects";
import UiButton from "../primitives/UiButton.vue";

const props = withDefaults(
  defineProps<{
    triggerLabel: string;
    title: string;
    description: string;
    meta?: string;
    openDelay?: number;
    closeDelay?: number;
  }>(),
  { openDelay: 140, closeDelay: 180 },
);

const open = ref(false);
const wrapEl = ref<HTMLElement | null>(null);
const cardEl = ref<HTMLElement | null>(null);
let controller: HoverIntentController | null = null;

function ensureController(): HoverIntentController {
  if (!controller) {
    controller = createHoverIntent({
      openDelay: props.openDelay,
      closeDelay: props.closeDelay,
      getTargetRect: () => cardEl.value?.getBoundingClientRect() ?? null,
      onOpenChange: (next) => {
        open.value = next;
      },
    });
  }
  return controller;
}

function onTriggerEnter() {
  ensureController().onEnterTrigger();
}
function onTriggerLeave(event: PointerEvent | MouseEvent) {
  ensureController().onLeaveTrigger(event);
}
function onCardEnter() {
  ensureController().onEnterContent();
}
function onCardLeave() {
  ensureController().onLeaveContent();
}
function toggleClick() {
  const ctrl = ensureController();
  if (open.value) ctrl.closeNow();
  else ctrl.openNow();
}
function onKeyDown(event: KeyboardEvent) {
  if (event.key === "Escape" && open.value) {
    event.stopPropagation();
    ensureController().closeNow();
    wrapEl.value?.querySelector<HTMLElement>("button")?.focus();
  }
}
function onFocusOut(event: FocusEvent) {
  const next = event.relatedTarget as Node | null;
  if (next && wrapEl.value?.contains(next)) return;
  if (open.value) ensureController().closeNow();
}
function onDocPointerDown(event: PointerEvent) {
  if (!open.value) return;
  if (wrapEl.value && !wrapEl.value.contains(event.target as Node)) {
    ensureController().closeNow();
  }
}

onMounted(() => {
  document.addEventListener("pointerdown", onDocPointerDown, { passive: true });
});

onBeforeUnmount(() => {
  controller?.destroy();
  controller = null;
  if (typeof document !== "undefined") {
    document.removeEventListener("pointerdown", onDocPointerDown);
  }
});
</script>

<template>
  <div
    ref="wrapEl"
    class="ui-hover-card-wrap"
    @keydown="onKeyDown"
    @focusout="onFocusOut"
  >
    <UiButton
      size="sm"
      variant="ghost"
      :aria-expanded="open"
      @pointerenter="onTriggerEnter"
      @pointerleave="onTriggerLeave"
      @focus="ensureController().openNow()"
      @click="toggleClick"
    >
      {{ triggerLabel }}
    </UiButton>
    <aside
      v-if="open"
      ref="cardEl"
      class="ui-hover-card-pop"
      role="region"
      :aria-label="title"
      @pointerenter="onCardEnter"
      @pointerleave="onCardLeave"
    >
      <strong style="font-size: var(--ui-font-caption)">{{ title }}</strong>
      <p style="margin: 4px 0 0; font-size: var(--ui-font-caption); color: var(--ui-muted)">
        {{ description }}
      </p>
      <small
        v-if="meta"
        style="display: block; margin-top: var(--ui-space-15); color: var(--ui-muted)"
      >
        {{ meta }}
      </small>
    </aside>
  </div>
</template>
