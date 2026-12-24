<script setup lang="ts">
import { computed, ref } from "vue";
import {
  computeDumbbellLayout,
  formatCompactMetric,
  type DumbbellItemInput,
  type KineticFeel,
} from "@ai-design-system/effects";

const props = withDefaults(
  defineProps<{
    items: ReadonlyArray<DumbbellItemInput>;
    actualLabel?: string;
    baselineLabel?: string;
    inversionLabel?: string;
    columnLabel?: string;
    rightColumnLabel?: string;
    formatValue?: (val: number) => string;
    formatAxis?: (val: number) => string;
    showTotals?: boolean;
    feel?: KineticFeel;
    emptyText?: string;
  }>(),
  {
    actualLabel: "主值",
    baselineLabel: "基线",
    inversionLabel: "倒挂",
    columnLabel: "项目",
    rightColumnLabel: "实值 / 净差",
    formatValue: (v: number) => formatCompactMetric(v, 2),
    formatAxis: (v: number) => `${v < 0 ? "-" : ""}${formatCompactMetric(Math.abs(v))}`,
    showTotals: true,
    feel: "fluid",
    emptyText: "暂无对照数据",
  },
);

const hoveredId = ref<string | null>(null);
const pinnedId = ref<string | null>(null);
const layout = computed(() => computeDumbbellLayout(props.items));
const focusedRow = computed(() => {
  const id = hoveredId.value ?? pinnedId.value;
  return id ? layout.value.rows.find((r) => r.id === id) ?? null : null;
});

function tickTransform(idx: number, total: number) {
  if (idx === 0) return "translateX(0)";
  if (idx === total - 1) return "translateX(-100%)";
  return "translateX(-50%)";
}
</script>

<template>
  <div class="ui-dumbbell" :data-feel="feel" @pointerleave="hoveredId = null">
    <div v-if="layout.rows.length === 0" style="padding: 28px 0; text-align: center; font-size: var(--ui-font-caption); color: var(--ui-muted)">
      {{ emptyText }}
    </div>
    <template v-else>
      <div class="ui-dumbbell-legend">
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: var(--ui-space-35)">
          <span style="display: inline-flex; align-items: center; gap: var(--ui-space-15)"><span style="width: 9px; height: 9px; border-radius: var(--ui-radius-pill); border: 2px solid var(--ui-muted)" />{{ baselineLabel }}</span>
          <span style="display: inline-flex; align-items: center; gap: var(--ui-space-15)"><span style="width: 9px; height: 9px; border-radius: var(--ui-radius-pill); background: var(--ui-accent)" />{{ actualLabel }}</span>
          <span style="display: inline-flex; align-items: center; gap: var(--ui-space-15); color: var(--ui-danger)"><span style="width: 12px; height: 3px; border-radius: var(--ui-radius-pill); background: var(--ui-danger)" />{{ inversionLabel }}</span>
        </div>
        <span style="font-family: var(--ui-font-mono, ui-monospace, monospace); font-size: var(--ui-font-micro)">上限 {{ formatAxis(layout.max) }}</span>
      </div>

      <div class="ui-dumbbell-ruler">
        <span>{{ columnLabel }}</span>
        <div class="ui-dumbbell-ticks">
          <span v-for="(tk, idx) in layout.ticks" :key="tk.value" class="ui-dumbbell-tick" :style="{ left: `${tk.pct}%`, transform: tickTransform(idx, layout.ticks.length) }">
            {{ formatAxis(tk.value) }}
          </span>
        </div>
        <span style="text-align: right">{{ rightColumnLabel }}</span>
      </div>

      <div class="ui-dumbbell-rows">
        <button
          v-for="row in layout.rows"
          :key="row.id"
          type="button"
          class="ui-dumbbell-row"
          :data-dim="hoveredId !== null && hoveredId !== row.id ? 'true' : undefined"
          :data-pinned="pinnedId === row.id ? 'true' : undefined"
          @pointerenter="hoveredId = row.id"
          @click="pinnedId = pinnedId === row.id ? null : row.id"
        >
          <div style="min-width: 0">
            <div style="font-size: 12.5px; font-weight: 500; color: var(--ui-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap" :title="row.label">{{ row.label }}</div>
            <div :style="{ marginTop: '2px', fontSize: '11px', fontFamily: 'var(--ui-font-mono, ui-monospace, monospace)', color: row.inverted ? 'var(--ui-danger)' : 'var(--ui-muted)' }">
              {{ row.sublabel || (row.inverted ? inversionLabel : row.rate != null ? `毛利 ${(row.rate * 100).toFixed(1)}%` : "实时对照") }}
            </div>
          </div>

          <div class="ui-dumbbell-track">
            <span v-for="tk in layout.ticks" :key="tk.value" class="ui-dumbbell-gridline" :style="{ left: `${tk.pct}%` }" />
            <div class="ui-dumbbell-rail" />
            <span class="ui-dumbbell-bridge" :style="{ left: `${row.bridgeLeftPct}%`, width: `${row.bridgeWidthPct}%`, background: row.inverted ? 'var(--ui-danger)' : 'var(--ui-success)', color: row.inverted ? 'var(--ui-danger)' : 'var(--ui-success)' }" />
            <span class="ui-dumbbell-dot" :style="{ left: `${row.baselinePct}%`, background: 'var(--ui-surface)', border: `2px solid ${row.inverted ? 'var(--ui-danger)' : 'var(--ui-muted)'}` }" />
            <span class="ui-dumbbell-dot" :style="{ left: `${row.actualPct}%`, background: row.inverted ? 'var(--ui-danger)' : 'var(--ui-accent)', boxShadow: '0 0 0 2px var(--ui-surface)' }" />
          </div>

          <div style="text-align: right; font-family: var(--ui-font-mono, ui-monospace, monospace); font-variant-numeric: tabular-nums">
            <div style="font-size: 12px; font-weight: 500; color: var(--ui-text)">
              {{ formatValue(row.actual) }}<span style="margin: 0 3px; opacity: 0.45">/</span><span style="color: var(--ui-muted); font-weight: 400">{{ formatValue(row.baseline) }}</span>
            </div>
            <div :style="{ marginTop: '2px', fontSize: '11px', fontWeight: 500, color: row.delta < 0 ? 'var(--ui-danger)' : 'var(--ui-success)' }">
              {{ row.delta > 0 ? "+" : "" }}{{ formatValue(row.delta) }}
            </div>
          </div>
        </button>
      </div>

      <div v-if="focusedRow" class="ui-dumbbell-detail">
        <span><strong style="color: var(--ui-text); font-weight: 500">{{ focusedRow.label }}</strong>{{ focusedRow.detail ? ` · ${focusedRow.detail}` : ` · ${actualLabel} ${formatValue(focusedRow.actual)} / ${baselineLabel} ${formatValue(focusedRow.baseline)}` }}</span>
        <span style="font-family: var(--ui-font-mono, ui-monospace, monospace); color: var(--ui-text)">{{ focusedRow.meta || `${focusedRow.delta >= 0 ? "+" : ""}${formatValue(focusedRow.delta)}` }}</span>
      </div>
      <div v-else-if="showTotals" class="ui-dumbbell-detail">
        <span>展示合计（{{ layout.rows.length }} 项）</span>
        <span style="font-family: var(--ui-font-mono, ui-monospace, monospace)">
          <span style="color: var(--ui-text)">{{ formatValue(layout.totalActual) }}</span>
          <span style="margin: 0 6px; opacity: 0.45">/</span>
          <span>{{ formatValue(layout.totalBaseline) }}</span>
          <span style="margin: 0 6px; opacity: 0.45">/</span>
          <span :style="{ color: layout.totalDelta < 0 ? 'var(--ui-danger)' : 'var(--ui-success)', fontWeight: 500 }">{{ layout.totalDelta >= 0 ? "+" : "" }}{{ formatValue(layout.totalDelta) }}</span>
        </span>
      </div>
    </template>
  </div>
</template>
