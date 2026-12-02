<script setup lang="ts">
export interface HealthCheckItem {
  id: string;
  name: string;
  status: "pass" | "warn" | "fail";
  latencyMs?: number;
}

defineProps<{
  title?: string;
  checks: ReadonlyArray<HealthCheckItem>;
}>();
</script>

<template>
  <section class="ui-health-list" :aria-label="title || '系统健康检查'">
    <strong>{{ title || "系统健康检查" }}</strong>
    <div v-for="item in checks" :key="item.id" class="ui-endpoint-head" style="font-size: var(--ui-font-caption)">
      <span>{{ item.name }}</span>
      <div class="ui-actions">
        <small v-if="item.latencyMs !== undefined" style="color: var(--ui-muted)">{{ item.latencyMs }} ms</small>
        <span
          class="ui-badge"
          :data-tone="item.status === 'pass' ? 'success' : item.status === 'warn' ? 'warning' : 'danger'"
        >
          {{ item.status === "pass" ? "正常" : item.status === "warn" ? "预警" : "故障" }}
        </span>
      </div>
    </div>
  </section>
</template>
