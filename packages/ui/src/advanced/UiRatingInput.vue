<script setup lang="ts">
const rating = defineModel<number>({ default: 0 });

const props = withDefaults(
  defineProps<{
    max?: number;
    label?: string;
  }>(),
  { max: 5, label: "评分选择" },
);

function stepRating(delta: number) {
  rating.value = Math.min(props.max, Math.max(1, (rating.value || 1) + delta));
}
</script>

<template>
  <div class="ui-rating-input" role="radiogroup" :aria-label="label">
    <button
      v-for="idx in max"
      :key="idx"
      type="button"
      role="radio"
      class="ui-rating-star"
      :data-active="idx <= rating ? 'true' : 'false'"
      :aria-checked="rating === idx"
      :aria-label="`${idx} 星`"
      @click="rating = idx"
      @keydown.right.prevent="stepRating(1)"
      @keydown.up.prevent="stepRating(1)"
      @keydown.left.prevent="stepRating(-1)"
      @keydown.down.prevent="stepRating(-1)"
    >
      ★
    </button>
  </div>
</template>
