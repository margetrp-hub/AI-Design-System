<script setup lang="ts">
import { computed } from "vue";

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;

const props = defineProps<{
  value: string | number;
  ariaLabel?: string;
}>();

const text = computed(() => String(props.value ?? ""));
const chars = computed(() =>
  Array.from(text.value).map((ch, idx) => ({
    key: ch >= "0" && ch <= "9" ? `d-${idx}` : `s-${idx}-${ch}`,
    ch,
    isDigit: ch >= "0" && ch <= "9",
    digitNum: ch >= "0" && ch <= "9" ? Number(ch) : 0,
  })),
);
</script>

<template>
  <span class="ui-rolling-num" :aria-label="ariaLabel ?? text">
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
