<script setup lang="ts">
import { computed, ref } from "vue";
import type { KineticFeel, KineticSurface } from "@ai-design-system/effects";
import UiCraftCard from "./UiCraftCard.vue";

const props = withDefaults(
  defineProps<{
    title: string;
    resolvedTitle?: string;
    description?: string;
    badge?: string;
    resolvedBadge?: string;
    tone?: "danger" | "warning" | "info" | "success";
    actionLabel: string;
    resolvedLabel?: string;
    undoLabel?: string;
    resolved?: boolean;
    pending?: boolean;
    surface?: KineticSurface;
    feel?: KineticFeel;
  }>(),
  {
    resolvedBadge: "已处理",
    tone: "danger",
    resolvedLabel: "已生效",
    undoLabel: "撤销",
    resolved: undefined,
    pending: false,
    surface: "porcelain",
    feel: "fluid",
  },
);

const emit = defineEmits<{
  action: [];
  undo: [];
}>();

const localResolved = ref(false);
const isResolved = computed(() => (props.resolved !== undefined ? props.resolved : localResolved.value));
const activeTone = computed(() => (isResolved.value ? "success" : props.tone));

function onAct() {
  if (props.pending || isResolved.value) return;
  if (props.resolved === undefined) localResolved.value = true;
  emit("action");
}

function onUndo() {
  if (props.resolved === undefined) localResolved.value = false;
  emit("undo");
}
</script>

<template>
  <UiCraftCard :surface="surface" :feel="feel" class="ui-action-triage" :data-tone="activeTone">
    <div class="ui-action-triage-body">
      <div class="ui-action-triage-row">
        <div class="ui-action-triage-filament" aria-hidden="true" />
        <div class="ui-action-triage-main">
          <div class="ui-action-triage-head">
            <span class="ui-action-triage-title">{{ isResolved && resolvedTitle ? resolvedTitle : title }}</span>
            <span v-if="badge || isResolved" class="ui-metric-bento-delta" :data-tone="activeTone === 'info' ? undefined : activeTone">
              {{ isResolved ? resolvedBadge : badge }}
            </span>
          </div>
          <p v-if="description" class="ui-action-triage-desc">{{ description }}</p>
        </div>
      </div>
      <div class="ui-action-triage-actions">
        <button v-if="isResolved" type="button" class="ui-k-btn" @click="onUndo">{{ undoLabel }}</button>
        <button type="button" class="ui-k-btn" :data-variant="isResolved ? 'resolved' : 'solid'" :disabled="pending" @click="onAct">
          {{ pending ? "处理中…" : isResolved ? resolvedLabel : actionLabel }}
        </button>
      </div>
    </div>
  </UiCraftCard>
</template>
