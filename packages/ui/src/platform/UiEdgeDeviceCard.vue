<script setup lang="ts">
import UiButton from "../primitives/UiButton.vue";

withDefaults(
  defineProps<{
    name: string;
    deviceType: string;
    firmware?: string;
    status?: "online" | "syncing" | "offline";
    lastHeartbeat?: string;
  }>(),
  { status: "online" },
);

const emit = defineEmits<{ inspect: [] }>();
</script>

<template>
  <article class="ui-edge-device" :aria-label="name">
    <header class="ui-endpoint-head">
      <div class="ui-actions">
        <strong>{{ name }}</strong>
        <span class="ui-badge" data-tone="neutral">{{ deviceType }}</span>
      </div>
      <span
        class="ui-badge"
        :data-tone="status === 'online' ? 'success' : status === 'syncing' ? 'info' : 'danger'"
      >
        {{ status === "online" ? "在线" : status === "syncing" ? "同步中" : "离线" }}
      </span>
    </header>
    <div class="ui-model-meta">
      <span v-if="firmware">固件 {{ firmware }}</span>
      <span v-if="lastHeartbeat">最近心跳 {{ lastHeartbeat }}</span>
    </div>
    <div class="ui-actions">
      <UiButton size="sm" variant="ghost" @click="emit('inspect')">查看终端详情</UiButton>
    </div>
  </article>
</template>
