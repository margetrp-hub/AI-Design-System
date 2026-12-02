<script setup lang="ts">
const rating = defineModel<number>({ default: 0 });

withDefaults(
  defineProps<{
    max?: number;
    label?: string;
  }>(),
  { max: 5, label: "评分选择" },
);
</script>

<template>
  <div class="ui-rating-input" role="radiogroup" :aria-label="label">
    <button
      v-for="idx in max"
      :key="idx"
      type="button"
      class="ui-rating-star"
      :data-active="idx <= rating ? 'true' : 'false'"
      :aria-checked="rating === idx"
      :aria-label="`${idx} 星`"
      @click="rating = idx"
    >
      ★
    </button>
  </div>
</template>
