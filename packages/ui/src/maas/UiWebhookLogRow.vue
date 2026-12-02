<script setup lang="ts">
import { ref } from "vue";
import UiButton from "../primitives/UiButton.vue";

withDefaults(
  defineProps<{
    eventId: string;
    eventName: string;
    statusCode: number;
    latencyMs?: number;
    timestamp: string;
    payload?: string;
  }>(),
  { payload: "" },
);

const emit = defineEmits<{ replay: [id: string] }>();
const open = ref(false);
</script>

<template>
  <article class="ui-webhook-row" :aria-label="eventName">
    <div class="ui-webhook-summary">
      <div class="ui-actions">
        <span
          class="ui-badge"
          :data-tone="statusCode >= 200 && statusCode < 300 ? 'success' : statusCode >= 400 ? 'danger' : 'warning'"
        >
          HTTP {{ statusCode }}
        </span>
        <strong>{{ eventName }}</strong>
        <small style="color: var(--ui-muted)">{{ timestamp }}</small>
      </div>
      <div class="ui-actions">
        <small v-if="latencyMs !== undefined" style="color: var(--ui-muted)">{{ latencyMs }} ms</small>
        <UiButton v-if="payload" size="sm" variant="ghost" :aria-expanded="open" @click="open = !open">
          {{ open ? "收起载荷" : "查看载荷" }}
        </UiButton>
        <UiButton size="sm" variant="secondary" @click="emit('replay', eventId)">重放</UiButton>
      </div>
    </div>
    <pre v-if="open && payload" class="ui-webhook-payload"><code>{{ payload }}</code></pre>
  </article>
</template>
