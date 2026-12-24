<script setup lang="ts">
import { computed } from "vue";
import type { KineticFeel, KineticSurface } from "@ai-design-system/effects";
import { toQuietLuxuryCssVars, type QuietLuxuryPaletteId } from "@ai-design-system/tokens";
import UiCraftCard from "../kinetic/UiCraftCard.vue";

export type ReleasePipelineStepStatus = "pending" | "running" | "completed" | "failed";
export type ReleasePipelineStatus = "idle" | "running" | "completed" | "failed";

export interface ReleasePipelineStep {
  id: string;
  label: string;
  status: ReleasePipelineStepStatus;
  duration?: string;
  activeLabel?: string;
  activeDuration?: string;
}

export interface ReleasePipelineMetric {
  label: string;
  value: string;
  mono?: boolean;
  href?: string;
}

const props = withDefaults(
  defineProps<{
    title: string;
    subtitle?: string;
    status?: ReleasePipelineStatus;
    statusLabel?: string;
    steps: ReadonlyArray<ReleasePipelineStep>;
    activeStepLabel?: string;
    activeStepDuration?: string;
    summaryTitle?: string;
    summaryMetrics?: ReadonlyArray<ReleasePipelineMetric>;
    environments?: ReadonlyArray<string>;
    environment?: string;
    alertCount?: number;
    alertLabel?: string;
    actionLabel?: string;
    surface?: KineticSurface;
    feel?: KineticFeel;
    quietLuxury?: QuietLuxuryPaletteId;
  }>(),
  {
    surface: "porcelain",
    feel: "fluid",
    alertCount: 0,
    alertLabel: "Pipeline warnings",
  },
);

const emit = defineEmits<{
  "update:environment": [value: string];
  action: [status: ReleasePipelineStatus];
  alert: [];
  "step-select": [step: ReleasePipelineStep];
}>();

const resolvedStatus = computed<ReleasePipelineStatus>(() => {
  if (props.status) return props.status;
  if (props.steps.some((s) => s.status === "failed")) return "failed";
  if (props.steps.some((s) => s.status === "running")) return "running";
  if (props.steps.length > 0 && props.steps.every((s) => s.status === "completed")) return "completed";
  return "idle";
});

const activeStepIndex = computed(() => {
  const runningIdx = props.steps.findIndex((s) => s.status === "running");
  if (runningIdx >= 0) return runningIdx;
  const failedIdx = props.steps.findIndex((s) => s.status === "failed");
  if (failedIdx >= 0) return failedIdx;
  const doneCount = props.steps.filter((s) => s.status === "completed").length;
  return Math.min(Math.max(0, doneCount), Math.max(0, props.steps.length - 1));
});

const activeStep = computed(() => props.steps[activeStepIndex.value]);

const resolvedStatusLabel = computed(() => {
  if (props.statusLabel) return props.statusLabel;
  if (resolvedStatus.value === "completed") return "Released";
  if (resolvedStatus.value === "failed") return "Failed";
  if (resolvedStatus.value === "running") return `Step ${activeStepIndex.value + 1}/${Math.max(1, props.steps.length)}`;
  return "Ready";
});

const resolvedActionLabel = computed(() => {
  if (props.actionLabel) return props.actionLabel;
  if (resolvedStatus.value === "running") return "Cancel";
  if (resolvedStatus.value === "completed" || resolvedStatus.value === "failed") return "Reset";
  return "Deploy";
});

const resolvedEnvironment = computed(() => props.environment || props.environments?.[0] || "");
const detailTitle = computed(() => {
  if (resolvedStatus.value === "running") {
    return props.activeStepLabel || activeStep.value?.activeLabel || activeStep.value?.label || "Running";
  }
  if (props.summaryTitle) return props.summaryTitle;
  if (resolvedStatus.value === "completed") {
    return resolvedEnvironment.value ? `Live on ${resolvedEnvironment.value.toLowerCase()}` : "Release live";
  }
  if (resolvedStatus.value === "failed") {
    return activeStep.value ? `Failed at ${activeStep.value.label}` : "Release failed";
  }
  return "Ready to deploy";
});

const detailDuration = computed(
  () => props.activeStepDuration || activeStep.value?.activeDuration || activeStep.value?.duration || "",
);

const cardVars = computed(() => (props.quietLuxury ? toQuietLuxuryCssVars(props.quietLuxury) : undefined));

function safeHref(raw?: string): string | undefined {
  if (!raw) return undefined;
  return /^(https?:\/\/|\/)/i.test(raw) ? raw : undefined;
}
</script>

<template>
  <UiCraftCard :surface="surface" :feel="feel" :aria-label="title" :style="cardVars">
    <article class="ui-rpc" :data-status="resolvedStatus" :data-feel="feel">
      <header class="ui-rpc-head">
        <div style="min-width: 0">
          <h3 class="ui-rpc-title">{{ title }}</h3>
          <div v-if="subtitle" class="ui-rpc-sub">{{ subtitle }}</div>
        </div>
        <span class="ui-rpc-pill" :data-status="resolvedStatus" role="status" aria-live="polite">
          <svg v-if="resolvedStatus === 'completed'" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <path d="M2.5 6.2 4.8 8.5 9.5 3.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <svg v-else-if="resolvedStatus === 'running'" class="ui-rpc-spin" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <circle cx="6" cy="6" r="4.4" stroke="currentColor" stroke-opacity="0.24" stroke-width="1.5" />
            <path d="M6 1.6A4.4 4.4 0 0 1 10.4 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
          </svg>
          <span>{{ resolvedStatusLabel }}</span>
        </span>
      </header>

      <div class="ui-rpc-steps" role="list">
        <button
          v-for="step in steps"
          :key="step.id"
          type="button"
          class="ui-rpc-step"
          role="listitem"
          :data-status="step.status"
          @click="emit('step-select', step)"
        >
          <span class="ui-rpc-dot" aria-hidden="true">
            <svg v-if="step.status === 'completed'" width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M2.5 6.2 4.8 8.5 9.5 3.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            <svg v-else-if="step.status === 'running'" class="ui-rpc-spin" width="12" height="12" viewBox="0 0 12 12" fill="none">
              <circle cx="6" cy="6" r="4.2" stroke="currentColor" stroke-opacity="0.24" stroke-width="1.5" />
              <path d="M6 1.8A4.2 4.2 0 0 1 10.2 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
            </svg>
            <svg v-else-if="step.status === 'failed'" width="11" height="11" viewBox="0 0 12 12" fill="none">
              <path d="M3.2 3.2 8.8 8.8M8.8 3.2 3.2 8.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
            </svg>
            <span v-else style="width: 5px; height: 5px; border-radius: var(--ui-radius-pill); background: currentColor; opacity: 0.45" />
          </span>
          <span class="ui-rpc-lbl">{{ step.label }}</span>
          <span v-if="step.duration" class="ui-rpc-dur">{{ step.duration }}</span>
        </button>
      </div>

      <section class="ui-rpc-panel" :data-status="resolvedStatus">
        <div class="ui-rpc-live">
          <strong style="font-weight: 500">{{ detailTitle }}</strong>
          <span v-if="resolvedStatus === 'running' && detailDuration" class="ui-rpc-dur">{{ detailDuration }}</span>
        </div>
        <div class="ui-k-drawer" :data-open="String(resolvedStatus !== 'running' && Boolean(summaryMetrics?.length))">
          <div>
            <div v-if="summaryMetrics?.length" class="ui-rpc-grid">
              <div v-for="m in summaryMetrics" :key="m.label" class="ui-rpc-metric">
                <span>{{ m.label }}</span>
                <a
                  v-if="safeHref(m.href)"
                  :href="safeHref(m.href)"
                  target="_blank"
                  rel="noopener noreferrer"
                  :style="m.mono ? { fontFamily: 'var(--ui-font-mono, ui-monospace, monospace)' } : undefined"
                >
                  {{ m.value }}
                </a>
                <strong v-else :style="m.mono ? { fontFamily: 'var(--ui-font-mono, ui-monospace, monospace)' } : undefined">
                  {{ m.value }}
                </strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer class="ui-rpc-foot">
        <div v-if="environments?.length" class="ui-rpc-envs" role="group" aria-label="Target environment">
          <button
            v-for="env in environments"
            :key="env"
            type="button"
            class="ui-rpc-env"
            :aria-pressed="resolvedEnvironment === env"
            @click="emit('update:environment', env)"
          >
            {{ env }}
          </button>
        </div>
        <div class="ui-rpc-acts">
          <button
            v-if="alertCount > 0"
            type="button"
            class="ui-k-btn"
            :aria-label="alertLabel"
            @click="emit('alert')"
          >
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M8 2.4 14 13.2H2L8 2.4Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" />
              <path d="M8 6.4v3.2M8 11.4h.01" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
            </svg>
            <span v-if="alertCount > 1">{{ alertCount }}</span>
          </button>
          <button
            type="button"
            class="ui-k-btn"
            data-variant="solid"
            @click="emit('action', resolvedStatus)"
          >
            {{ resolvedActionLabel }}
          </button>
        </div>
      </footer>
    </article>
  </UiCraftCard>
</template>
