<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string;
    status?: "alive" | "degraded" | "dead";
  }>(),
  { status: "alive" },
);
</script>

<template>
  <span class="ui-heartbeat-dot" :data-status="status">{{ label }}</span>
</template>
