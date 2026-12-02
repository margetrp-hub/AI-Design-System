<script setup lang="ts">
export interface DiagnosticBucket {
  label: string;
  count: number;
  tone?: "neutral" | "info" | "success" | "warning" | "danger";
}

defineProps<{
  title?: string;
  buckets: ReadonlyArray<DiagnosticBucket>;
}>();
</script>

<template>
  <section class="ui-diag-buckets" :aria-label="title || '诊断分布统计'">
    <strong>{{ title || "诊断分布统计" }}</strong>
    <div class="ui-actions">
      <span
        v-for="item in buckets"
        :key="item.label"
        class="ui-badge"
        :data-tone="item.tone ?? 'neutral'"
      >
        {{ item.label }} · {{ item.count }}
      </span>
    </div>
  </section>
</template>
