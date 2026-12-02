<script setup lang="ts">
withDefaults(
  defineProps<{
    label?: string;
    active?: boolean;
    durationLabel?: string;
    levels?: ReadonlyArray<number>;
  }>(),
  {
    label: "语音输入波形",
    active: false,
    levels: () => [28, 62, 85, 44, 92, 56, 70, 35],
  },
);
</script>

<template>
  <section class="ui-voice-wave" :aria-label="label">
    <header class="ui-endpoint-head">
      <strong>{{ label }}</strong>
      <div class="ui-actions">
        <small v-if="durationLabel" style="font-family: var(--ui-font-mono); color: var(--ui-muted)">
          {{ durationLabel }}
        </small>
        <span class="ui-badge" :data-tone="active ? 'success' : 'neutral'">
          {{ active ? "采集监听中" : "已就绪" }}
        </span>
      </div>
    </header>
    <div class="ui-voice-bars" aria-hidden="true">
      <span
        v-for="(lvl, idx) in levels"
        :key="idx"
        :style="{ height: `${Math.max(15, Math.min(100, lvl))}%`, opacity: active ? 1 : 0.45 }"
      />
    </div>
  </section>
</template>
