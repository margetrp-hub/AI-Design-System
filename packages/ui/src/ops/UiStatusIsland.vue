<script setup lang="ts">
import { ref } from "vue";
import UiButton from "../primitives/UiButton.vue";

const props = withDefaults(
  defineProps<{
    title: string;
    status?: "idle" | "running" | "success" | "error";
    summary?: string;
    defaultExpanded?: boolean;
  }>(),
  {
    status: "idle",
    defaultExpanded: false,
  },
);

const expanded = ref(props.defaultExpanded);
</script>

<template>
  <aside
    class="ui-status-island"
    :data-expanded="expanded ? 'true' : 'false'"
    :data-status="status"
    :aria-label="title"
  >
    <div class="ui-status-island-pill">
      <span>{{ title }}</span>
      <UiButton size="sm" variant="ghost" :aria-expanded="expanded" @click="expanded = !expanded">
        {{ expanded ? "收起" : "详情" }}
      </UiButton>
    </div>
    <div v-if="expanded && (summary || $slots.actions)" class="ui-status-island-body">
      <span v-if="summary">{{ summary }}</span>
      <div v-if="$slots.actions" class="ui-actions">
        <slot name="actions" />
      </div>
    </div>
  </aside>
</template>
