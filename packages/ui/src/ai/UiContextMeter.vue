<script setup lang="ts">
import { computed } from "vue";

export interface ContextSegment {
  label: string;
  tokens: number;
  tone?: "accent" | "info" | "warning" | "neutral";
}

const props = withDefaults(
  defineProps<{
    used: number;
    limit: number;
    segments?: ReadonlyArray<ContextSegment>;
    label?: string;
  }>(),
  {
    segments: () => [],
    label: "上下文窗口占用",
  },
);

const safeLimit = computed(() => Math.max(1, props.limit));
const ratio = computed(() => Math.min(100, Math.round((props.used / safeLimit.value) * 100)));
const resolvedSegments = computed<ReadonlyArray<ContextSegment>>(() =>
  props.segments.length
    ? props.segments
    : [{ label: "已占用", tokens: props.used, tone: ratio.value >= 85 ? "warning" : "accent" }],
);
</script>

<template>
  <section class="ui-context-meter" :aria-label="label">
    <div class="ui-context-head">
      <strong>{{ label }}</strong>
      <span>{{ used.toLocaleString() }} / {{ limit.toLocaleString() }} tokens ({{ ratio }}%)</span>
    </div>
    <div class="ui-context-bar" role="progressbar" :aria-valuenow="used" :aria-valuemax="safeLimit">
      <span
        v-for="(seg, idx) in resolvedSegments"
        :key="idx"
        class="ui-context-seg"
        :data-tone="seg.tone ?? 'accent'"
        :style="{ width: `${Math.min(100, (seg.tokens / safeLimit) * 100)}%` }"
        :title="`${seg.label}: ${seg.tokens.toLocaleString()}`"
      />
    </div>
    <div class="ui-context-legend">
      <span v-for="(seg, idx) in resolvedSegments" :key="idx">
        {{ seg.label }} {{ seg.tokens.toLocaleString() }}
      </span>
    </div>
  </section>
</template>
