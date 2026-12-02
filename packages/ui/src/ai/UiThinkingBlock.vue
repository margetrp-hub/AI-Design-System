<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string;
    status?: "thinking" | "done" | "error";
    durationLabel?: string;
    steps?: ReadonlyArray<string>;
    defaultOpen?: boolean;
  }>(),
  {
    title: "思考过程",
    status: "done",
    steps: () => [],
    defaultOpen: false,
  },
);
</script>

<template>
  <details class="ui-thinking-block" :data-status="status" :open="defaultOpen || undefined">
    <summary>
      <span>{{ title }}</span>
      <span v-if="durationLabel" class="ui-thinking-duration">{{ durationLabel }}</span>
    </summary>
    <div class="ui-thinking-content">
      <ol v-if="steps.length" class="ui-thinking-steps">
        <li v-for="(step, idx) in steps" :key="idx">{{ step }}</li>
      </ol>
      <slot />
    </div>
  </details>
</template>
