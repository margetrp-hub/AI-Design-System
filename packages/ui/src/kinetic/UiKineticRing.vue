<script setup lang="ts">
import { computed, ref } from "vue";
import {
  computeKineticRingLayout,
  formatCompactMetric,
  type KineticFeel,
  type KineticRingSliceInput,
} from "@ai-design-system/effects";
import UiRollingNumber from "./UiRollingNumber.vue";

const props = withDefaults(
  defineProps<{
    slices: ReadonlyArray<KineticRingSliceInput>;
    centerLabel?: string;
    centerValue?: string;
    centerSub?: string;
    formatValue?: (val: number) => string;
    feel?: KineticFeel;
    emptyText?: string;
  }>(),
  {
    centerLabel: "合计",
    formatValue: (v: number) => formatCompactMetric(v, 2),
    feel: "fluid",
    emptyText: "暂无结构数据",
  },
);

const activeId = ref<string | null>(null);
const layout = computed(() => computeKineticRingLayout(props.slices, { radius: 72, gap: 5 }));
const activeArc = computed(() => layout.value.arcs.find((a) => a.id === activeId.value) ?? null);
const shownLabel = computed(() => (activeArc.value ? activeArc.value.label : props.centerLabel));
const shownVal = computed(() =>
  activeArc.value ? `${activeArc.value.pct.toFixed(1)}%` : (props.centerValue ?? props.formatValue(layout.value.total)),
);
const shownSub = computed(() =>
  activeArc.value ? props.formatValue(activeArc.value.value) : (props.centerSub ?? props.formatValue(layout.value.total)),
);
</script>

<template>
  <div class="ui-kring" :data-feel="feel" @pointerleave="activeId = null">
    <div v-if="layout.total <= 0" style="width: 100%; padding: var(--ui-space-6) 0; text-align: center; font-size: var(--ui-font-caption); color: var(--ui-muted)">
      {{ emptyText }}
    </div>
    <template v-else>
      <div class="ui-kring-visual" role="img" :aria-label="`${centerLabel}占比环图`">
        <svg viewBox="0 0 192 192" class="ui-kring-svg">
          <circle cx="96" cy="96" :r="layout.radius" fill="none" stroke="var(--ui-border)" stroke-width="6" stroke-opacity="0.35" />
          <template v-for="arc in layout.arcs" :key="arc.id">
            <circle
              v-if="arc.dashLength > 0"
              class="ui-kring-arc"
              cx="96"
              cy="96"
              :r="layout.radius"
              fill="none"
              :stroke="arc.color"
              :stroke-width="activeId === arc.id ? 12 : 7"
              stroke-linecap="round"
              :stroke-dasharray="`${arc.dashLength.toFixed(2)} ${arc.dashGap.toFixed(2)}`"
              :stroke-dashoffset="arc.dashOffset.toFixed(2)"
              transform="rotate(-90 96 96)"
              :style="{
                opacity: activeId !== null && activeId !== arc.id ? 0.25 : 1,
                filter: activeId === arc.id ? `drop-shadow(0 0 7px ${arc.color})` : undefined,
                transform: activeId === arc.id ? 'scale(1.035)' : 'scale(1)',
              }"
              @pointerenter="activeId = arc.id"
            />
          </template>
        </svg>
        <div class="ui-kring-center">
          <span style="font-size: 11px; color: var(--ui-muted)">{{ shownLabel }}</span>
          <div class="ui-kring-center-val" :style="{ color: activeArc ? activeArc.color : 'var(--ui-text)' }">
            <UiRollingNumber :value="shownVal" />
          </div>
          <span v-if="shownSub" style="font-size: 11px; font-family: var(--ui-font-mono, ui-monospace, monospace); color: var(--ui-muted); margin-top: var(--ui-space-05)">
            {{ shownSub }}
          </span>
        </div>
      </div>

      <ul class="ui-kring-legend">
        <li
          v-for="arc in layout.arcs"
          :key="arc.id"
          class="ui-kring-row"
          :data-hot="activeId === arc.id ? 'true' : undefined"
          :data-dim="activeId !== null && activeId !== arc.id ? 'true' : undefined"
          @pointerenter="activeId = arc.id"
        >
          <span style="display: inline-flex; align-items: center; gap: var(--ui-space-2); min-width: 0">
            <span :style="{ width: '8px', height: '8px', borderRadius: '999px', background: arc.color, flexShrink: 0 }" />
            <span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--ui-text)">{{ arc.label }}</span>
          </span>
          <span style="font-family: var(--ui-font-mono, ui-monospace, monospace); font-variant-numeric: tabular-nums; flex-shrink: 0">
            <span style="color: var(--ui-text)">{{ formatValue(arc.value) }}</span>
            <span style="color: var(--ui-muted); margin-left: var(--ui-space-15)">{{ arc.pct.toFixed(1) }}%</span>
          </span>
        </li>
      </ul>
    </template>
  </div>
</template>
