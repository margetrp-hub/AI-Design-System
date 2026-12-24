<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";

export interface UiCarouselSlide {
  id: string;
  title: string;
  subtitle?: string;
  badge?: string;
  imageUrl?: string;
  accent?: string;
}

const activeIndex = defineModel<number>({ default: 0 });

const props = withDefaults(
  defineProps<{
    slides: ReadonlyArray<UiCarouselSlide>;
    label?: string;
    loop?: boolean;
    showArrows?: boolean;
    showDots?: boolean;
    autoPlayMs?: number;
    aspectRatio?: string;
  }>(),
  {
    label: "轮播展示",
    loop: true,
    showArrows: true,
    showDots: true,
    autoPlayMs: 0,
    aspectRatio: "16 / 9",
  },
);

const emit = defineEmits<{ change: [index: number] }>();

const trackRef = ref<HTMLElement | null>(null);
const paused = ref(false);
let timer: ReturnType<typeof setInterval> | undefined;
let syncLock = false;
let syncTimer: ReturnType<typeof setTimeout> | undefined;

const total = computed(() => props.slides.length);
const safeIndex = computed(() =>
  total.value > 0 ? ((activeIndex.value % total.value) + total.value) % total.value : 0,
);
const canPrev = computed(() => total.value > 1 && (props.loop || safeIndex.value > 0));
const canNext = computed(() => total.value > 1 && (props.loop || safeIndex.value < total.value - 1));

function scrollToSlide(next: number, smooth = true) {
  if (!total.value) return;
  const clamped = props.loop
    ? ((next % total.value) + total.value) % total.value
    : Math.max(0, Math.min(total.value - 1, next));
  activeIndex.value = clamped;
  emit("change", clamped);
  const el = trackRef.value;
  if (!el) return;
  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  syncLock = true;
  clearTimeout(syncTimer);
  el.scrollTo({
    left: clamped * el.clientWidth,
    behavior: smooth && !reduced ? "smooth" : "auto",
  });
  syncTimer = setTimeout(() => {
    syncLock = false;
  }, 360);
}

function onScroll() {
  if (syncLock) return;
  const el = trackRef.value;
  if (!el || el.clientWidth <= 0) return;
  const idx = Math.round(el.scrollLeft / el.clientWidth);
  if (idx >= 0 && idx < total.value && idx !== activeIndex.value) {
    activeIndex.value = idx;
    emit("change", idx);
  }
}

function onKeyDown(event: KeyboardEvent) {
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    if (canPrev.value) scrollToSlide(safeIndex.value - 1);
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    if (canNext.value) scrollToSlide(safeIndex.value + 1);
  }
}

function restartAutoPlay() {
  if (timer) clearInterval(timer);
  timer = undefined;
  if (!props.autoPlayMs || props.autoPlayMs < 1000 || total.value < 2) return;
  if (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }
  timer = setInterval(() => {
    if (!paused.value) scrollToSlide(safeIndex.value + 1);
  }, props.autoPlayMs);
}

watch(() => [props.autoPlayMs, total.value], restartAutoPlay);

onMounted(() => {
  restartAutoPlay();
});

onBeforeUnmount(() => {
  if (timer) clearInterval(timer);
  clearTimeout(syncTimer);
});
</script>

<template>
  <section
    class="ui-carousel"
    role="region"
    aria-roledescription="carousel"
    :aria-label="label"
    tabindex="0"
    @keydown="onKeyDown"
    @pointerenter="paused = true"
    @pointerleave="paused = false"
    @focusin="paused = true"
    @focusout="paused = false"
  >
    <div class="ui-carousel-stage" :style="{ aspectRatio }">
      <div ref="trackRef" class="ui-carousel-track" @scroll.passive="onScroll">
        <div
          v-for="(slide, idx) in slides"
          :key="slide.id"
          class="ui-carousel-slide"
          role="group"
          aria-roledescription="slide"
          :aria-label="`${idx + 1} / ${total}: ${slide.title}`"
          :style="slide.accent ? { '--ui-carousel-accent': slide.accent } : undefined"
        >
          <slot name="slide" :slide="slide" :index="idx" :active="idx === safeIndex">
            <img
              v-if="slide.imageUrl"
              :src="slide.imageUrl"
              :alt="slide.title"
              class="ui-carousel-img"
              loading="lazy"
            />
            <div v-else class="ui-carousel-art" aria-hidden="true" />
            <div class="ui-carousel-caption">
              <span v-if="slide.badge" class="ui-carousel-badge">{{ slide.badge }}</span>
              <strong>{{ slide.title }}</strong>
              <p v-if="slide.subtitle">{{ slide.subtitle }}</p>
            </div>
          </slot>
        </div>
      </div>

      <button
        v-if="showArrows && total > 1"
        type="button"
        class="ui-carousel-nav ui-carousel-prev"
        aria-label="上一张"
        :disabled="!canPrev"
        @click="scrollToSlide(safeIndex - 1)"
      >
        <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M10 3.5 5.5 8 10 12.5" />
        </svg>
      </button>
      <button
        v-if="showArrows && total > 1"
        type="button"
        class="ui-carousel-nav ui-carousel-next"
        aria-label="下一张"
        :disabled="!canNext"
        @click="scrollToSlide(safeIndex + 1)"
      >
        <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M6 3.5 10.5 8 6 12.5" />
        </svg>
      </button>
    </div>

    <div v-if="showDots && total > 1" class="ui-carousel-dots" role="tablist" :aria-label="`${label} 指示器`">
      <button
        v-for="(slide, idx) in slides"
        :key="slide.id"
        type="button"
        role="tab"
        class="ui-carousel-dot"
        :aria-selected="idx === safeIndex"
        :data-active="idx === safeIndex || undefined"
        :aria-label="`切换到第 ${idx + 1} 张：${slide.title}`"
        @click="scrollToSlide(idx)"
      />
    </div>
  </section>
</template>
