<script setup lang="ts">
import { computed, ref } from "vue";
import {
  computeSplitArcLayout,
  type SplitArcComputed,
  type SplitArcItemInput,
} from "@ai-design-system/effects";

export type SplitArcItem = SplitArcItemInput;

const props = withDefaults(
  defineProps<{
    title?: string;
    subtitle?: string;
    arcs: ReadonlyArray<SplitArcItem>;
    size?: number;
    strokeWidth?: number;
    gapDeg?: number;
    showInnerRing?: boolean;
    showTray?: boolean;
    variant?: "card" | "bare";
    active?: boolean;
    interactive?: boolean;
    centerLabel?: string;
    centerValue?: string;
    thresholdMode?: "remaining" | "usage";
    label?: string;
  }>(),
  {
    size: 124,
    strokeWidth: 8.5,
    gapDeg: 22,
    showInnerRing: true,
    showTray: true,
    variant: "card",
    active: false,
    interactive: true,
    thresholdMode: "remaining",
  },
);

const emit = defineEmits<{
  select: [];
  selectArc: [payload: { arc: SplitArcComputed; index: number }];
  hoverArc: [payload: { arc: SplitArcComputed | null; index: number | null }];
}>();

const hoveredIndex = ref<number | null>(null);

const layout = computed(() =>
  computeSplitArcLayout(props.arcs, {
    gapDeg: props.gapDeg,
    thresholdMode: props.thresholdMode,
  }),
);

const hasAnyMeta = computed(() => layout.value.arcs.some((a) => Boolean(a.meta)));
const ariaLabel = computed(() => props.label || props.title || "分段环形图");

function setHover(idx: number | null) {
  if (!props.interactive) return;
  if (hoveredIndex.value === idx) return;
  hoveredIndex.value = idx;
  emit("hoverArc", {
    arc: idx === null ? null : (layout.value.arcs[idx] ?? null),
    index: idx,
  });
}

function handleArcClick(arc: SplitArcComputed, index: number, e: Event) {
  if (!props.interactive) return;
  e.stopPropagation();
  emit("selectArc", { arc, index });
}
</script>

<template>
  <figure
    class="ui-split-arc"
    :data-variant="variant"
    :data-active="active ? 'true' : undefined"
    :data-interactive="interactive ? 'true' : undefined"
    :aria-label="ariaLabel"
    @pointerleave="setHover(null)"
    @click="interactive && emit('select')"
  >
    <div class="ui-split-arc-visual" :style="{ width: `${size}px`, height: `${size}px` }">
      <svg
        :width="size"
        :height="size"
        :viewBox="layout.viewBox"
        class="ui-split-arc-svg"
        role="img"
        :aria-label="ariaLabel"
      >
        <circle
          v-if="showInnerRing"
          class="ui-split-arc-inner"
          :cx="layout.cx"
          :cy="layout.cy"
          :r="layout.innerRadius"
        />
        <g v-for="arc in layout.arcs" :key="arc.id">
          <path
            class="ui-split-arc-track"
            :d="arc.trackPath"
            :stroke-width="strokeWidth"
            stroke-linecap="round"
          />
          <path
            v-if="arc.hasFill"
            class="ui-split-arc-fill"
            :d="arc.trackPath"
            :stroke-width="strokeWidth"
            stroke-linecap="round"
            :stroke-dasharray="arc.dashArray"
            :stroke-dashoffset="arc.dashOffset.toFixed(2)"
            :style="{ '--_arc-color': arc.color }"
            :data-hot="hoveredIndex === arc.index ? 'true' : undefined"
            :data-dim="hoveredIndex !== null && hoveredIndex !== arc.index ? 'true' : undefined"
            @pointerenter="setHover(arc.index)"
            @click="handleArcClick(arc, arc.index, $event)"
          />
        </g>
      </svg>
      <div class="ui-split-arc-center">
        <slot name="center">
          <div v-if="centerValue || centerLabel" class="ui-split-arc-center-stack">
            <span v-if="centerValue" class="ui-split-arc-center-val">{{ centerValue }}</span>
            <span v-if="centerLabel" class="ui-split-arc-center-lbl">{{ centerLabel }}</span>
          </div>
        </slot>
      </div>
    </div>

    <figcaption v-if="title || subtitle" class="ui-split-arc-head">
      <strong v-if="title" class="ui-split-arc-title">{{ title }}</strong>
      <span v-if="subtitle" class="ui-split-arc-sub">{{ subtitle }}</span>
    </figcaption>

    <div v-if="showTray && layout.arcs.length" class="ui-split-arc-tray">
      <div
        v-for="arc in layout.arcs"
        :key="`row-${arc.id}`"
        class="ui-split-arc-row"
        :data-has-meta="hasAnyMeta ? 'true' : 'false'"
        :data-hot="hoveredIndex === arc.index ? 'true' : undefined"
        :data-dim="hoveredIndex !== null && hoveredIndex !== arc.index ? 'true' : undefined"
        :style="{ '--_arc-color': arc.color }"
        :tabindex="interactive ? 0 : undefined"
        :role="interactive ? 'button' : undefined"
        @pointerenter="setHover(arc.index)"
        @focus="setHover(arc.index)"
        @blur="setHover(null)"
        @click="handleArcClick(arc, arc.index, $event)"
        @keydown.enter.prevent="handleArcClick(arc, arc.index, $event)"
        @keydown.space.prevent="handleArcClick(arc, arc.index, $event)"
      >
        <span class="ui-split-arc-badge">{{ arc.label }}</span>
        <span class="ui-split-arc-pct">{{ arc.displayValue }}</span>
        <template v-if="hasAnyMeta">
          <span class="ui-split-arc-sep" aria-hidden="true" />
          <span class="ui-split-arc-meta">{{ arc.meta }}</span>
        </template>
      </div>
    </div>

    <slot name="footer" />
  </figure>
</template>
