<script setup lang="ts">
import UiButton from "../primitives/UiButton.vue";

withDefaults(
  defineProps<{
    name: string;
    baseUrl: string;
    region?: string;
    status: "healthy" | "degraded" | "offline" | "unknown";
    latencyMs?: number;
    modelsCount?: number;
  }>(),
  { status: "unknown" },
);

const emit = defineEmits<{ test: []; configure: [] }>();

const toneMap = {
  healthy: "success",
  degraded: "warning",
  offline: "danger",
  unknown: "neutral",
} as const;

const labelMap = {
  healthy: "健康",
  degraded: "延迟升高",
  offline: "离线",
  unknown: "未探测",
} as const;
</script>

<template>
  <article class="ui-endpoint-card" :aria-label="name">
    <header class="ui-endpoint-head">
      <strong>{{ name }}</strong>
      <span class="ui-badge" :data-tone="toneMap[status]">{{ labelMap[status] }}</span>
    </header>
    <p class="ui-endpoint-url">{{ baseUrl }}</p>
    <div class="ui-model-meta">
      <span v-if="region">区域：{{ region }}</span>
      <span v-if="latencyMs !== undefined">延迟：{{ latencyMs }} ms</span>
      <span v-if="modelsCount !== undefined">模型数：{{ modelsCount }}</span>
    </div>
    <div class="ui-actions">
      <UiButton size="sm" variant="secondary" @click="emit('test')">连通探测</UiButton>
      <UiButton size="sm" variant="ghost" @click="emit('configure')">配置</UiButton>
    </div>
  </article>
</template>
