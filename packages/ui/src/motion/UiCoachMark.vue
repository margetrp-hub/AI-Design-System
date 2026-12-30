<script setup lang="ts">
import {
  computed,
  nextTick,
  onUnmounted,
  ref,
  watch,
  type CSSProperties,
} from "vue";

export interface CoachMarkStep {
  title: string;
  body: string;
  /** CSS selector of the element to highlight; omit for a centered card. */
  target?: string;
}

const props = withDefaults(
  defineProps<{
    open: boolean;
    steps: CoachMarkStep[];
    step?: number;
  }>(),
  { step: 0 },
);

const emit = defineEmits<{
  "update:step": [step: number];
  next: [step: number];
  prev: [step: number];
  finish: [];
  close: [];
}>();

const cardEl = ref<HTMLElement>();
const targetRect = ref<DOMRect | null>(null);

const index = computed(() =>
  Math.min(Math.max(props.step, 0), Math.max(props.steps.length - 1, 0)),
);
const current = computed(() => props.steps[index.value]);
const isFirst = computed(() => index.value === 0);
const isLast = computed(() => index.value >= props.steps.length - 1);

function measure() {
  const selector = current.value?.target;
  if (!selector) {
    targetRect.value = null;
    return;
  }
  try {
    const el = document.querySelector(selector);
    if (!el) {
      targetRect.value = null;
      return;
    }
    const next = el.getBoundingClientRect();
    const prev = targetRect.value;
    if (
      prev &&
      Math.abs(prev.left - next.left) < 0.5 &&
      Math.abs(prev.top - next.top) < 0.5 &&
      Math.abs(prev.width - next.width) < 0.5 &&
      Math.abs(prev.height - next.height) < 0.5
    ) {
      return;
    }
    targetRect.value = next;
  } catch {
    targetRect.value = null;
  }
}

const highlightStyle = computed<CSSProperties | undefined>(() => {
  const rect = targetRect.value;
  if (!rect) return undefined;
  const pad = 6;
  return {
    top: `${rect.top - pad}px`,
    left: `${rect.left - pad}px`,
    width: `${rect.width + pad * 2}px`,
    height: `${rect.height + pad * 2}px`,
  };
});

const cardStyle = computed<CSSProperties | undefined>(() => {
  const rect = targetRect.value;
  if (!rect) return undefined;
  const cardWidth = Math.min(320, window.innerWidth - 32);
  const gap = 14;
  const left = Math.min(
    Math.max(16, rect.left + rect.width / 2 - cardWidth / 2),
    window.innerWidth - cardWidth - 16,
  );
  // Prefer below the target; flip above when there is not enough room.
  const below = rect.bottom + gap;
  const placeAbove = below + 220 > window.innerHeight && rect.top > 240;
  return placeAbove
    ? { left: `${left}px`, bottom: `${window.innerHeight - rect.top + gap}px`, width: `${cardWidth}px` }
    : { left: `${left}px`, top: `${below}px`, width: `${cardWidth}px` };
});

function onKeydown(event: KeyboardEvent) {
  if (event.key === "Escape") {
    event.preventDefault();
    emit("close");
  }
}

let viewportRaf = 0;
function onViewportChange() {
  if (!props.open || viewportRaf) return;
  viewportRaf = window.requestAnimationFrame(() => {
    viewportRaf = 0;
    if (props.open) measure();
  });
}

function detachViewportListeners() {
  if (viewportRaf) {
    window.cancelAnimationFrame(viewportRaf);
    viewportRaf = 0;
  }
  document.removeEventListener("keydown", onKeydown);
  window.removeEventListener("resize", onViewportChange);
  window.removeEventListener("scroll", onViewportChange, true);
}

watch(
  () => props.open,
  async (open) => {
    if (open) {
      document.addEventListener("keydown", onKeydown);
      window.addEventListener("resize", onViewportChange, { passive: true });
      window.addEventListener("scroll", onViewportChange, { capture: true, passive: true });
      await nextTick();
      measure();
      cardEl.value?.focus();
    } else {
      detachViewportListeners();
      targetRect.value = null;
    }
  },
);

watch(index, async () => {
  if (!props.open) return;
  await nextTick();
  measure();
  cardEl.value?.focus();
});

onUnmounted(() => {
  detachViewportListeners();
});

function goTo(next: number) {
  emit("update:step", next);
}

function onNext() {
  if (isLast.value) {
    emit("finish");
    return;
  }
  emit("next", index.value + 1);
  goTo(index.value + 1);
}

function onPrev() {
  if (isFirst.value) return;
  emit("prev", index.value - 1);
  goTo(index.value - 1);
}
</script>

<template>
  <Teleport to="body">
    <div v-if="open && current" class="ui-coach-backdrop" @click.self="emit('close')">
      <div
        v-if="targetRect"
        class="ui-coach-highlight"
        :style="highlightStyle"
        aria-hidden="true"
      />
      <div
        ref="cardEl"
        class="ui-coach-card"
        :data-placement="targetRect ? 'anchored' : 'bottom-center'"
        :style="cardStyle"
        role="dialog"
        aria-modal="true"
        :aria-label="current.title"
        tabindex="-1"
      >
        <h3 class="ui-coach-title">{{ current.title }}</h3>
        <p class="ui-coach-body">{{ current.body }}</p>
        <div class="ui-coach-dots" role="tablist" aria-label="引导进度">
          <button
            v-for="(s, i) in steps"
            :key="i"
            type="button"
            class="ui-coach-dot"
            role="tab"
            :aria-selected="i === index"
            :aria-label="`第 ${i + 1} 步：${s.title}`"
            :data-active="i === index || undefined"
            @click="goTo(i)"
          />
        </div>
        <div class="ui-coach-actions">
          <button type="button" class="ui-coach-skip" @click="emit('close')">
            跳过
          </button>
          <button
            type="button"
            class="ui-coach-prev"
            :disabled="isFirst"
            @click="onPrev"
          >
            上一步
          </button>
          <button type="button" class="ui-coach-next" @click="onNext">
            {{ isLast ? "完成" : "下一步" }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
