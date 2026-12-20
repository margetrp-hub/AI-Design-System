<script setup lang="ts">
import { computed } from "vue";
import { splitSlotCharacters } from "@ai-design-system/effects";

const props = withDefaults(
  defineProps<{
    value: number;
    decimals?: number;
    prefix?: string;
    suffix?: string;
    label?: string;
    format?: Intl.NumberFormatOptions;
    locale?: string;
  }>(),
  {
    decimals: 0,
    prefix: "",
    suffix: "",
  },
);

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

const parsed = computed(() =>
  splitSlotCharacters(props.value, props.decimals, props.prefix, props.suffix, props.format, props.locale),
);

const srText = computed(() =>
  props.label ? `${props.label}: ${parsed.value.formatted}` : parsed.value.formatted,
);
</script>

<template>
  <span class="ui-slot-counter" role="status" aria-live="polite" :aria-label="srText">
    <span class="ui-slot-counter-sr">{{ srText }}</span>
    <span class="ui-slot-counter-visual" aria-hidden="true">
      <template v-for="token in parsed.tokens" :key="token.key">
        <span
          v-if="token.kind === 'digit'"
          class="ui-slot-counter-reel"
        >
          <span
            class="ui-slot-counter-strip"
            :style="{ '--ui-slot-digit': String(token.digit ?? 0) }"
          >
            <span v-for="d in DIGITS" :key="d" class="ui-slot-counter-cell">
              {{ d }}
            </span>
          </span>
        </span>
        <span
          v-else-if="token.kind === 'prefix' || token.kind === 'suffix'"
          class="ui-slot-counter-affix"
        >
          {{ token.char }}
        </span>
        <span v-else class="ui-slot-counter-sep">{{ token.char }}</span>
      </template>
    </span>
  </span>
</template>
