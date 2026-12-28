<script setup lang="ts">
import { computed } from "vue";

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;

const props = withDefaults(
  defineProps<{
    value: string | number;
    align?: "start" | "center" | "end";
    ariaLabel?: string;
  }>(),
  { align: "start" },
);

const text = computed(() => String(props.value ?? ""));
const chars = computed(() => {
  const arr = Array.from(text.value);
  return arr.map((ch, idx) => {
    const revIdx = arr.length - 1 - idx;
    return {
      key: ch >= "0" && ch <= "9" ? `d-${revIdx}` : `s-${revIdx}-${ch}`,
      ch,
      isDigit: ch >= "0" && ch <= "9",
      digitNum: ch >= "0" && ch <= "9" ? Number(ch) : 0,
    };
  });
});
</script>

<template>
  <span class="ui-rolling-num" :data-align="align" :aria-label="ariaLabel ?? text">
    <template v-for="item in chars" :key="item.key">
      <span v-if="item.isDigit" class="ui-rolling-slot" aria-hidden="true">
        <span class="ui-rolling-ribbon" :style="{ transform: `translateY(-${item.digitNum * 10}%)` }">
          <span v-for="d in DIGITS" :key="d">{{ d }}</span>
        </span>
      </span>
      <span v-else class="ui-rolling-static" aria-hidden="true">{{ item.ch }}</span>
    </template>
  </span>
</template>
