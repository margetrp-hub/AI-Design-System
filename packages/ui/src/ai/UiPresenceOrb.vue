<script setup lang="ts">
import { computed } from "vue";
import { useUiLocale } from "../core/theme";

export type PresenceOrbState =
  | "idle"
  | "connecting"
  | "listening"
  | "thinking"
  | "speaking"
  | "disconnected";

const props = withDefaults(
  defineProps<{
    state?: PresenceOrbState;
    size?: "sm" | "md" | "lg";
    level?: number;
    label?: string;
    compact?: boolean;
  }>(),
  {
    state: "idle",
    size: "md",
    level: 0.25,
    compact: false,
  },
);

const { t } = useUiLocale();

const clampedLevel = computed(() => {
  const n = Number.isFinite(props.level) ? props.level : 0.25;
  return Math.max(0, Math.min(1, n));
});

const displayLabel = computed(() => props.label ?? t(`presence.${props.state}`));
</script>

<template>
  <div
    class="ui-presence-orb"
    :data-state="state"
    :data-size="size"
    :data-compact="compact ? 'true' : 'false'"
    :style="{ '--ui-orb-level': String(clampedLevel) }"
    role="status"
    :aria-label="displayLabel"
  >
    <span class="ui-presence-orb-visual" aria-hidden="true">
      <span class="ui-presence-orb-ring" />
      <span class="ui-presence-orb-core" />
    </span>
    <span class="ui-presence-orb-label">{{ displayLabel }}</span>
  </div>
</template>
