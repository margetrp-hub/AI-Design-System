<script setup lang="ts">
import UiButton from "../primitives/UiButton.vue";

withDefaults(
  defineProps<{
    name: string;
    protocol: string;
    exitIp?: string;
    region?: string;
    status: "online" | "slow" | "down" | "unknown";
    latencyMs?: number;
  }>(),
  { status: "unknown" },
);

const emit = defineEmits<{ probe: [] }>();
</script>

<template>
  <article class="ui-proxy-card" :aria-label="name">
    <header class="ui-endpoint-head">
      <div class="ui-actions">
        <strong>{{ name }}</strong>
        <span class="ui-badge" data-tone="neutral">{{ protocol }}</span>
      </div>
      <span
        class="ui-badge"
        :data-tone="status === 'online' ? 'success' : status === 'slow' ? 'warning' : status === 'down' ? 'danger' : 'neutral'"
      >
        {{ status === "online" ? "畅通" : status === "slow" ? "高延迟" : status === "down" ? "不可达" : "未检测" }}
      </span>
    </header>
    <div class="ui-model-meta">
      <span v-if="region">区域：{{ region }}</span>
      <span v-if="exitIp">出口：{{ exitIp }}</span>
      <span v-if="latencyMs !== undefined">握手：{{ latencyMs }} ms</span>
    </div>
    <div class="ui-actions">
      <UiButton size="sm" variant="secondary" @click="emit('probe')">探测节点</UiButton>
    </div>
  </article>
</template>
