<script setup lang="ts">
import UiButton from "../primitives/UiButton.vue";
import UiEmptyState from "./UiEmptyState.vue";
import UiSkeleton from "./UiSkeleton.vue";

export interface ChartLegendItem {
  label: string;
  color: string;
}

withDefaults(
  defineProps<{
    title: string;
    subtitle?: string;
    loading?: boolean;
    empty?: boolean;
    emptyTitle?: string;
    emptyDescription?: string;
    error?: string;
    legend?: ReadonlyArray<ChartLegendItem>;
  }>(),
  {
    loading: false,
    empty: false,
    emptyTitle: "暂无图表数据",
    emptyDescription: "调整时间范围或筛选条件后重试。",
    legend: () => [],
  },
);

const emit = defineEmits<{ retry: [] }>();
</script>

<template>
  <section class="ui-chart-card" :aria-label="title" :aria-busy="loading || undefined">
    <header class="ui-chart-card-head">
      <div>
        <h3 class="ui-chart-card-title">{{ title }}</h3>
        <p v-if="subtitle" class="ui-chart-card-sub">{{ subtitle }}</p>
      </div>
      <div v-if="$slots.controls || $slots.actions" class="ui-chart-card-controls">
        <slot name="controls" />
        <slot name="actions" />
      </div>
    </header>
    <div class="ui-chart-card-body">
      <div v-if="error" class="ui-chart-card-error" role="alert">
        <span>{{ error }}</span>
        <UiButton size="sm" variant="secondary" @click="emit('retry')">重试</UiButton>
      </div>
      <UiSkeleton v-else-if="loading" :lines="4" />
      <UiEmptyState
        v-else-if="empty"
        illustration="empty"
        :title="emptyTitle"
        :description="emptyDescription"
      />
      <slot v-else />
    </div>
    <footer v-if="legend.length || $slots.footer" class="ui-chart-card-legend">
      <span
        v-for="item in legend"
        :key="item.label"
        style="display: inline-flex; align-items: center; gap: 6px"
      >
        <i
          aria-hidden="true"
          :style="{
            width: '10px',
            height: '10px',
            borderRadius: '999px',
            display: 'inline-block',
            background: item.color,
          }"
        />
        <span>{{ item.label }}</span>
      </span>
      <slot name="footer" />
    </footer>
  </section>
</template>
