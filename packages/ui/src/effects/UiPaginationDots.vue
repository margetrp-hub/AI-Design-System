<script setup lang="ts">
const active = defineModel<number>({ default: 0 });

const props = withDefaults(
  defineProps<{
    total: number;
    label?: string;
  }>(),
  {
    label: "分页指示器",
  },
);

function select(index: number) {
  const safeTotal = Math.max(1, props.total);
  active.value = Math.max(0, Math.min(safeTotal - 1, index));
}

function onKeyDown(event: KeyboardEvent) {
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    select(active.value - 1);
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    select(active.value + 1);
  }
}
</script>

<template>
  <nav class="ui-pagination-dots" :aria-label="label" @keydown="onKeyDown">
    <button
      v-for="idx in Math.max(1, total)"
      :key="idx"
      type="button"
      class="ui-pagination-dot"
      :data-active="active === idx - 1 ? 'true' : 'false'"
      :aria-current="active === idx - 1 ? 'true' : undefined"
      :aria-label="`第 ${idx} 页，共 ${total} 页`"
      @click="select(idx - 1)"
    />
  </nav>
</template>
