<script setup lang="ts">
withDefaults(
  defineProps<{
    code: string;
    label: string;
    state?: "idle" | "allocated" | "maintenance";
    assignee?: string;
    windowLabel?: string;
  }>(),
  { state: "idle" },
);

const stateText = {
  idle: "空闲",
  allocated: "占用中",
  maintenance: "维护中",
} as const;
</script>

<template>
  <article class="ui-resource-slot" :data-state="state" :aria-label="label">
    <header class="ui-endpoint-head">
      <strong>{{ code }}</strong>
      <span
        class="ui-badge"
        :data-tone="state === 'allocated' ? 'accent' : state === 'maintenance' ? 'warning' : 'neutral'"
      >
        {{ stateText[state] }}
      </span>
    </header>
    <span style="font-size: var(--ui-font-caption)">{{ label }}</span>
    <div v-if="assignee || windowLabel" class="ui-model-meta">
      <span v-if="assignee">{{ assignee }}</span>
      <span v-if="windowLabel">{{ windowLabel }}</span>
    </div>
  </article>
</template>
