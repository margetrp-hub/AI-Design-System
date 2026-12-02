<script setup lang="ts">
export interface LogStreamLine {
  id: string;
  time: string;
  level: "info" | "warn" | "error";
  message: string;
}

withDefaults(
  defineProps<{
    lines: ReadonlyArray<LogStreamLine>;
    title?: string;
  }>(),
  { title: "实时日志流" },
);
</script>

<template>
  <section class="ui-log-stream" :aria-label="title">
    <div v-for="line in lines" :key="line.id" class="ui-log-line" :data-level="line.level">
      <span style="color: var(--ui-muted); flex-shrink: 0">{{ line.time }}</span>
      <span style="font-weight: 600; min-width: 44px">[{{ line.level.toUpperCase() }}]</span>
      <span>{{ line.message }}</span>
    </div>
  </section>
</template>
