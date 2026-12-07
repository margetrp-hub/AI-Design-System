<script setup lang="ts">
import { computed, ref } from "vue";

export interface HeartbeatMatrixItem {
  id: string;
  label: string;
  status: "ok" | "warn" | "error" | "unknown";
  latencyMs?: number;
  detail?: string;
}

const props = withDefaults(
  defineProps<{
    items: ReadonlyArray<HeartbeatMatrixItem>;
    title?: string;
    columns?: number;
  }>(),
  {
    title: "服务心跳矩阵",
  },
);

const selectedId = ref<string | null>(null);
const selected = computed(() =>
  props.items.find((item) => item.id === selectedId.value) ?? null,
);
const summary = computed(() => {
  let ok = 0;
  let warn = 0;
  let err = 0;
  for (const item of props.items) {
    if (item.status === "ok") ok++;
    else if (item.status === "warn") warn++;
    else if (item.status === "error") err++;
  }
  return { ok, warn, err };
});
</script>

<template>
  <section class="ui-heartbeat-matrix" :aria-label="title">
    <header class="ui-heartbeat-matrix-head">
      <strong>{{ title }}</strong>
      <div class="ui-actions">
        <span class="ui-badge" data-tone="success">正常 {{ summary.ok }}</span>
        <span v-if="summary.warn" class="ui-badge" data-tone="warning">波动 {{ summary.warn }}</span>
        <span v-if="summary.err" class="ui-badge" data-tone="danger">异常 {{ summary.err }}</span>
      </div>
    </header>

    <div
      class="ui-heartbeat-matrix-grid"
      :style="columns ? { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` } : undefined"
      role="group"
      :aria-label="`${title} 节点格`"
    >
      <button
        v-for="item in items"
        :key="item.id"
        type="button"
        class="ui-heartbeat-cell"
        :data-status="item.status"
        :aria-pressed="selectedId === item.id"
        :aria-label="`${item.label} ${item.status}${item.latencyMs !== undefined ? ` ${item.latencyMs}ms` : ''}`"
        @click="selectedId = selectedId === item.id ? null : item.id"
      >
        <span class="ui-heartbeat-cell-dot" aria-hidden="true" />
        <span class="ui-heartbeat-cell-name">{{ item.label }}</span>
        <small v-if="item.latencyMs !== undefined" class="ui-tabular-nums">
          {{ item.latencyMs }}ms
        </small>
      </button>
    </div>

    <p class="ui-heartbeat-matrix-foot">
      <template v-if="selected">
        <strong>{{ selected.label }}</strong>
        <span v-if="selected.latencyMs !== undefined"> · {{ selected.latencyMs }} ms</span>
        <span v-if="selected.detail"> · {{ selected.detail }}</span>
      </template>
      <template v-else>点选任意节点查看最近心跳采样与延迟说明</template>
    </p>
  </section>
</template>
