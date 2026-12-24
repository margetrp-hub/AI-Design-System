<script setup lang="ts">
const split = defineModel<number>("split", { default: 50 });

withDefaults(
  defineProps<{
    beforeLabel?: string;
    afterLabel?: string;
    beforeText: string;
    afterText: string;
  }>(),
  {
    beforeLabel: "处理前",
    afterLabel: "处理后",
  },
);
</script>

<template>
  <section class="ui-image-compare" aria-label="视觉结果对比">
    <div class="ui-endpoint-head">
      <small style="color: var(--ui-muted)">{{ beforeLabel }} vs {{ afterLabel }}</small>
      <small style="font-family: var(--ui-font-mono)">{{ split }}%</small>
    </div>
    <div class="ui-compare-stage">
      <div class="ui-compare-before">
        <strong>{{ beforeLabel }}</strong>
        <p style="margin: 4px 0 0; font-size: var(--ui-font-caption)">{{ beforeText }}</p>
      </div>
      <div class="ui-compare-after" :style="{ clipPath: `inset(0 ${100 - split}% 0 0)` }">
        <strong>{{ afterLabel }}</strong>
        <p style="margin: 4px 0 0; font-size: var(--ui-font-caption)">{{ afterText }}</p>
      </div>
    </div>
    <input
      v-model.number="split"
      type="range"
      min="0"
      max="100"
      aria-label="对比滑块比例"
    />
  </section>
</template>
