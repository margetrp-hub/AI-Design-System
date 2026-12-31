<script setup lang="ts">
import { computed, ref } from "vue";
import {
  computeFunnelLayout,
  type ChartTone,
  type FunnelStageComputed,
  type FunnelStageInput,
} from "@ai-design-system/effects";

export type FunnelStage = FunnelStageInput;

const props = withDefaults(
  defineProps<{
    stages: ReadonlyArray<FunnelStage>;
    title?: string;
    subtitle?: string;
    colorMode?: "monochrome" | "semantic";
    tone?: ChartTone;
    showStepRate?: boolean;
    showOverallRate?: boolean;
    interactive?: boolean;
    emptyText?: string;
    label?: string;
  }>(),
  {
    colorMode: "monochrome",
    tone: "accent",
    showStepRate: true,
    showOverallRate: false,
    interactive: true,
    emptyText: "暂无转化数据",
  },
);

const emit = defineEmits<{
  selectStage: [payload: { stage: FunnelStageComputed; index: number }];
  hoverStage: [payload: { stage: FunnelStageComputed | null; index: number | null }];
}>();

const hoveredIndex = ref<number | null>(null);
const layout = computed(() =>
  computeFunnelLayout(props.stages, {
    colorMode: props.colorMode,
    tone: props.tone,
  }),
);
const ariaLabel = computed(() => props.label || props.title || "转化漏斗图");

function trapezoidPoints(stage: FunnelStageComputed): string {
  const tw = stage.widthRatio * 100;
  const bw = stage.nextWidthRatio * 100;
  const x1 = (100 - tw) / 2;
  const x2 = 100 - x1;
  const x3 = 100 - (100 - bw) / 2;
  const x4 = (100 - bw) / 2;
  return `${x1.toFixed(2)},1 ${x2.toFixed(2)},1 ${x3.toFixed(2)},27 ${x4.toFixed(2)},27`;
}

function setHover(idx: number | null) {
  if (!props.interactive || hoveredIndex.value === idx) return;
  hoveredIndex.value = idx;
  emit("hoverStage", {
    stage: idx === null ? null : (layout.value.stages[idx] ?? null),
    index: idx,
  });
}

function handleSelect(stage: FunnelStageComputed) {
  if (!props.interactive) return;
  emit("selectStage", { stage, index: stage.index });
}
</script>

<template>
  <figure
    class="ui-funnel"
    :data-interactive="interactive ? 'true' : undefined"
    :aria-label="ariaLabel"
    @pointerleave="setHover(null)"
  >
    <figcaption v-if="title || subtitle || layout.stages.length" class="ui-funnel-head">
      <div class="ui-funnel-title-wrap">
        <strong v-if="title" class="ui-funnel-title">{{ title }}</strong>
        <span v-if="subtitle" class="ui-funnel-sub">{{ subtitle }}</span>
      </div>
      <span v-if="layout.stages.length > 1" class="ui-funnel-total">
        总转化 {{ layout.totalConversionPct }}%
      </span>
    </figcaption>

    <div v-if="!layout.stages.length" class="ui-viz-empty" role="status">
      {{ emptyText }}
    </div>

    <ol v-else class="ui-funnel-list">
      <li
        v-for="stage in layout.stages"
        :key="stage.id"
        class="ui-funnel-row"
        :data-hot="hoveredIndex === stage.index ? 'true' : undefined"
        :data-dim="hoveredIndex !== null && hoveredIndex !== stage.index ? 'true' : undefined"
        :tabindex="interactive ? 0 : undefined"
        :role="interactive ? 'button' : undefined"
        :aria-label="`${stage.label} ${stage.formattedValue}${stage.index > 0 ? `，转化 ${stage.stepPct}%` : ''}`"
        @pointerenter="setHover(stage.index)"
        @focus="setHover(stage.index)"
        @blur="setHover(null)"
        @click="handleSelect(stage)"
        @keydown.enter.prevent="handleSelect(stage)"
        @keydown.space.prevent="handleSelect(stage)"
      >
        <span class="ui-funnel-label">
          <span>{{ stage.label }}</span>
          <small v-if="stage.hint" class="ui-funnel-hint">{{ stage.hint }}</small>
        </span>

        <span class="ui-funnel-band-wrap" aria-hidden="true">
          <svg class="ui-funnel-band" viewBox="0 0 100 28" preserveAspectRatio="none">
            <polygon :points="trapezoidPoints(stage)" :fill="stage.color" />
          </svg>
        </span>

        <span class="ui-funnel-metrics">
          <strong class="ui-funnel-val">{{ stage.formattedValue }}</strong>
          <span v-if="showStepRate && stage.index > 0" class="ui-funnel-rate">
            {{ stage.stepPct }}%
          </span>
          <span v-else-if="showOverallRate" class="ui-funnel-rate">
            {{ stage.overallPct }}%
          </span>
        </span>
      </li>
    </ol>
  </figure>
</template>
