<script setup lang="ts">
import { computed, ref } from "vue";
import {
  computeProportionLayout,
  formatCompactMetric,
  type ChartTone,
} from "@ai-design-system/effects";

export interface ProportionItem {
  id?: string;
  label: string;
  value: number;
  formattedValue?: string;
  hint?: string;
  tone?: ChartTone;
  color?: string;
}

const props = withDefaults(
  defineProps<{
    items: ReadonlyArray<ProportionItem>;
    title?: string;
    totalLabel?: string;
    totalValue?: string;
    unit?: string;
    showList?: boolean;
    showPercent?: boolean;
    barHeight?: number;
    columns?: 1 | 2;
    emptyText?: string;
    ariaLabel?: string;
  }>(),
  {
    showList: true,
    showPercent: true,
    barHeight: 10,
    columns: 1,
    emptyText: "暂无分布数据",
  },
);

const activeId = ref<string | null>(null);
const layout = computed(() => computeProportionLayout(props.items));
const resolvedTotal = computed(
  () => props.totalValue ?? `${formatCompactMetric(layout.value.total)}${props.unit || ""}`,
);
</script>

<template>
  <figure class="ui-proportion" :aria-label="ariaLabel || title || '占比拆解'">
    <header v-if="title || totalLabel || totalValue" class="ui-viz-head">
      <span class="ui-viz-title">{{ title || totalLabel }}</span>
      <span class="ui-mbar-val">{{ resolvedTotal }}</span>
    </header>

    <div v-if="layout.total <= 0" class="ui-viz-empty" role="status">{{ emptyText }}</div>
    <template v-else>
      <div
        class="ui-prop-rail"
        :style="{ height: `${barHeight}px` }"
        role="img"
        :aria-label="`${ariaLabel || title || '占比'} 总计 ${resolvedTotal}`"
        @pointerleave="activeId = null"
      >
        <button
          v-for="seg in layout.segments.filter((s) => s.widthPct > 0)"
          :key="seg.id"
          type="button"
          class="ui-prop-seg"
          :data-dim="activeId && activeId !== seg.id ? 'true' : undefined"
          :style="{ width: `${seg.widthPct}%`, background: seg.color }"
          :title="`${seg.label}: ${seg.formattedValue}${unit || ''} (${seg.pct}%)`"
          :aria-label="`${seg.label} ${seg.formattedValue}${unit || ''} ${seg.pct}%`"
          @pointerenter="activeId = seg.id"
          @focus="activeId = seg.id"
          @blur="activeId = null"
        />
      </div>

      <ul
        v-if="showList"
        class="ui-prop-list"
        :data-cols="columns === 2 ? '2' : undefined"
        @pointerleave="activeId = null"
      >
        <li
          v-for="seg in layout.segments"
          :key="seg.id"
          class="ui-prop-row"
          :data-dim="activeId && activeId !== seg.id ? 'true' : undefined"
          @pointerenter="activeId = seg.id"
        >
          <span class="ui-prop-swatch" :style="{ background: seg.color }" aria-hidden="true" />
          <span class="ui-mbar-label">
            {{ seg.label }}
            <span v-if="seg.hint" class="ui-mbar-hint"> {{ seg.hint }}</span>
          </span>
          <span class="ui-prop-val">{{ seg.formattedValue }}{{ unit || "" }}</span>
          <span v-if="showPercent" class="ui-prop-pct">{{ seg.pct.toFixed(1) }}%</span>
        </li>
      </ul>
    </template>
  </figure>
</template>
