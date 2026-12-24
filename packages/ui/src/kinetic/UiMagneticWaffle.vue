<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from "vue";
import {
  computeWaffleMatrixLayout,
  formatCompactMetric,
  type KineticFeel,
  type KineticRingSliceInput,
} from "@ai-design-system/effects";
import UiRollingNumber from "./UiRollingNumber.vue";

const props = withDefaults(
  defineProps<{
    slices: ReadonlyArray<KineticRingSliceInput>;
    heroLabel?: string;
    heroValue?: string;
    totalLabel?: string;
    formatValue?: (val: number) => string;
    feel?: KineticFeel;
    emptyText?: string;
  }>(),
  {
    totalLabel: "统计总额",
    formatValue: (v: number) => formatCompactMetric(v, 2),
    feel: "fluid",
    emptyText: "暂无构成数据",
  },
);

const gridRef = ref<HTMLDivElement | null>(null);
const hoveredCat = ref<number | null>(null);
const lockedCat = ref<number | null>(null);

const layout = computed(() => computeWaffleMatrixLayout(props.slices, 100));
const activeCatIdx = computed(() => lockedCat.value ?? hoveredCat.value);
const activeCat = computed(() =>
  activeCatIdx.value != null ? layout.value.categories[activeCatIdx.value] ?? null : null,
);
const displayLabel = computed(
  () => activeCat.value?.label ?? props.heroLabel ?? layout.value.categories[0]?.label ?? "",
);
const displayVal = computed(() =>
  activeCat.value
    ? `${activeCat.value.pct.toFixed(1)}%`
    : (props.heroValue ?? `${(layout.value.categories[0]?.pct ?? 0).toFixed(1)}%`),
);

let gridRect: DOMRect | null = null;
let rippleRaf = 0;
let pendingMx = 0;
let pendingMy = 0;

function flushRipple() {
  rippleRaf = 0;
  const grid = gridRef.value;
  if (!grid || !gridRect) return;
  const mx = pendingMx - gridRect.left;
  const my = pendingMy - gridRect.top;
  const step = gridRect.width / 10;
  const children = grid.children;
  for (let i = 0; i < children.length; i += 1) {
    const node = children[i] as HTMLElement;
    const dist = Math.hypot(mx - ((i % 10) + 0.5) * step, my - (Math.floor(i / 10) + 0.5) * step);
    const influence = Math.exp(-(dist * dist) / (2 * 30 * 30));
    node.style.transform = `scale(${(1 + influence * 0.3).toFixed(3)})`;
    node.style.borderRadius = `${(4.5 + influence * 3.5).toFixed(1)}px`;
  }
}

function onGridEnter(e: PointerEvent) {
  const grid = gridRef.value;
  if (!grid) return;
  gridRect = grid.getBoundingClientRect();
  pendingMx = e.clientX;
  pendingMy = e.clientY;
  if (!rippleRaf && typeof window !== "undefined") {
    rippleRaf = window.requestAnimationFrame(flushRipple);
  }
}

function onGridMove(e: PointerEvent) {
  const grid = gridRef.value;
  if (!grid) return;
  if (!gridRect) gridRect = grid.getBoundingClientRect();
  pendingMx = e.clientX;
  pendingMy = e.clientY;
  if (!rippleRaf && typeof window !== "undefined") {
    rippleRaf = window.requestAnimationFrame(flushRipple);
  }
}

function resetRipple() {
  gridRect = null;
  if (rippleRaf && typeof window !== "undefined") {
    window.cancelAnimationFrame(rippleRaf);
    rippleRaf = 0;
  }
  const grid = gridRef.value;
  if (grid) {
    for (let i = 0; i < grid.children.length; i += 1) {
      const node = grid.children[i] as HTMLElement;
      node.style.transform = "scale(1)";
      node.style.borderRadius = "4.5px";
    }
  }
  hoveredCat.value = null;
}

onBeforeUnmount(() => {
  if (rippleRaf && typeof window !== "undefined") {
    window.cancelAnimationFrame(rippleRaf);
    rippleRaf = 0;
  }
  gridRect = null;
});
</script>

<template>
  <div class="ui-waffle" :data-feel="feel">
    <div v-if="layout.total <= 0" style="width: 100%; padding: var(--ui-space-6) 0; text-align: center; font-size: var(--ui-font-caption); color: var(--ui-muted)">
      {{ emptyText }}
    </div>
    <template v-else>
      <div
        ref="gridRef"
        class="ui-waffle-grid"
        role="img"
        :aria-label="`${displayLabel} 10x10 占比点阵`"
        @pointerenter="onGridEnter"
        @pointermove="onGridMove"
        @pointerleave="resetRipple"
      >
        <button
          v-for="cell in layout.cells"
          :key="cell.index"
          type="button"
          class="ui-waffle-cell"
          :style="{ background: cell.color, opacity: activeCatIdx != null && cell.catIndex !== activeCatIdx ? 0.18 : 1 }"
          :aria-label="cell.label"
          @pointerenter="hoveredCat = cell.catIndex"
          @click="lockedCat = lockedCat === cell.catIndex ? null : cell.catIndex"
        />
      </div>

      <div class="ui-waffle-side">
        <div class="ui-waffle-hero">
          <div>
            <div style="font-size: 11.5px; color: var(--ui-muted)">{{ displayLabel }}</div>
            <div class="ui-waffle-hero-val"><UiRollingNumber :value="displayVal" /></div>
          </div>
          <div style="text-align: right">
            <div style="font-size: 11px; color: var(--ui-muted)">{{ totalLabel }}</div>
            <div style="font-size: 12.5px; font-family: var(--ui-font-mono, ui-monospace, monospace); font-weight: 500">
              {{ formatValue(layout.total) }}
            </div>
          </div>
        </div>

        <div class="ui-waffle-cats">
          <button
            v-for="(cat, idx) in layout.categories"
            :key="cat.id"
            type="button"
            class="ui-waffle-cat"
            :data-dim="activeCatIdx != null && activeCatIdx !== idx ? 'true' : undefined"
            @pointerenter="hoveredCat = idx"
            @pointerleave="hoveredCat = null"
            @click="lockedCat = lockedCat === idx ? null : idx"
          >
            <span style="display: inline-flex; align-items: center; gap: var(--ui-space-2); min-width: 0">
              <span :style="{ width: '8px', height: '8px', borderRadius: '2px', background: cat.color, flexShrink: 0 }" />
              <span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap">{{ cat.label }}</span>
            </span>
            <span style="font-family: var(--ui-font-mono, ui-monospace, monospace); font-variant-numeric: tabular-nums; flex-shrink: 0">
              {{ formatValue(cat.value) }}<span style="color: var(--ui-muted); margin-left: var(--ui-space-15)">{{ cat.pct.toFixed(1) }}%</span>
            </span>
          </button>
        </div>
      </div>
    </template>
  </div>
</template>
