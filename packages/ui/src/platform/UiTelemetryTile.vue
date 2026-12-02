<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string;
    value: string | number;
    unit?: string;
    severity?: "normal" | "warning" | "critical";
    rangeHint?: string;
    updatedAt?: string;
  }>(),
  {
    unit: "",
    severity: "normal",
  },
);
</script>

<template>
  <article class="ui-telemetry-tile" :data-severity="severity" :aria-label="label">
    <div class="ui-endpoint-head">
      <span style="font-size: var(--ui-font-caption); color: var(--ui-muted)">{{ label }}</span>
      <span
        v-if="severity !== 'normal'"
        class="ui-badge"
        :data-tone="severity === 'warning' ? 'warning' : 'danger'"
      >
        {{ severity === "warning" ? "预警" : "越限" }}
      </span>
    </div>
    <div class="ui-telemetry-val">
      {{ value }}
      <small v-if="unit" style="font-size: 0.55em; font-weight: 500; color: var(--ui-muted)">
        {{ unit }}
      </small>
    </div>
    <div v-if="rangeHint || updatedAt" class="ui-model-meta">
      <span v-if="rangeHint">阈值 {{ rangeHint }}</span>
      <span v-if="updatedAt">{{ updatedAt }}</span>
    </div>
  </article>
</template>
