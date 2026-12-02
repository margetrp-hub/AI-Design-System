<script setup lang="ts">
defineProps<{
  actor: string;
  target: string;
  timestamp: string;
  beforeValue: string;
  afterValue: string;
}>();
</script>

<template>
  <article class="ui-audit-diff" :aria-label="target">
    <div class="ui-endpoint-head">
      <span><strong>{{ actor }}</strong> 修改 <code>{{ target }}</code></span>
      <small style="color: var(--ui-muted)">{{ timestamp }}</small>
    </div>
    <div class="ui-audit-values">
      <div style="padding: 6px 8px; border-radius: var(--ui-radius); background: var(--ui-danger-soft)">
        - {{ beforeValue }}
      </div>
      <div style="padding: 6px 8px; border-radius: var(--ui-radius); background: var(--ui-success-soft)">
        + {{ afterValue }}
      </div>
    </div>
  </article>
</template>
