<script setup lang="ts">
import {
  DESKTOP_AUTONOMY_MODES,
  type DesktopAutonomyMode,
} from "@ai-design-system/tokens/desktop-shell";

export interface RuntimeStatusMetric {
  label: string;
  value: string | number;
}

export type RuntimeStatusState = "online" | "syncing" | "degraded" | "offline";

const autonomyMode = defineModel<DesktopAutonomyMode>("autonomyMode", {
  default: "approve",
});

withDefaults(
  defineProps<{
    title: string;
    status?: RuntimeStatusState;
    statusLabel?: string;
    metrics?: ReadonlyArray<RuntimeStatusMetric>;
    showAutonomy?: boolean;
    compact?: boolean;
    interactive?: boolean;
  }>(),
  {
    status: "online",
    statusLabel: "",
    metrics: () => [],
    showAutonomy: false,
    compact: false,
    interactive: false,
  },
);

const emit = defineEmits<{
  inspect: [];
  "update:autonomyMode": [mode: DesktopAutonomyMode];
}>();

function pickAutonomy(mode: DesktopAutonomyMode) {
  autonomyMode.value = mode;
}
</script>

<template>
  <aside
    class="ui-desktop-runtime-pill"
    :data-status="status"
    :data-compact="compact ? 'true' : undefined"
    aria-label="运行时状态"
  >
    <div class="ui-desktop-runtime-head">
      <button
        v-if="interactive"
        type="button"
        class="ui-desktop-runtime-trigger"
        @click="emit('inspect')"
      >
        <span class="ui-desktop-runtime-title">
          <span class="ui-desktop-runtime-led" aria-hidden="true" />
          <span>{{ title }}</span>
        </span>
        <span v-if="statusLabel" class="ui-desktop-runtime-status">{{ statusLabel }}</span>
      </button>
      <template v-else>
        <span class="ui-desktop-runtime-title">
          <span class="ui-desktop-runtime-led" aria-hidden="true" />
          <span>{{ title }}</span>
        </span>
        <span v-if="statusLabel" class="ui-desktop-runtime-status">{{ statusLabel }}</span>
      </template>
    </div>

    <ul v-if="metrics.length" class="ui-desktop-runtime-metrics">
      <li
        v-for="(item, idx) in metrics"
        :key="`${item.label}-${idx}`"
        class="ui-desktop-runtime-metric"
      >
        <span>{{ item.label }}</span>
        <span class="ui-desktop-runtime-metric-val">{{ item.value }}</span>
      </li>
    </ul>

    <div
      v-if="showAutonomy"
      class="ui-desktop-autonomy"
      role="group"
      aria-label="自治模式"
    >
      <button
        v-for="opt in DESKTOP_AUTONOMY_MODES"
        :key="opt.id"
        type="button"
        class="ui-desktop-autonomy-btn"
        :data-mode="opt.id"
        :aria-pressed="autonomyMode === opt.id"
        :title="opt.description"
        @click="pickAutonomy(opt.id)"
      >
        {{ opt.label }}
      </button>
    </div>
  </aside>
</template>
