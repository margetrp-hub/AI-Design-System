<script setup lang="ts">
defineProps<{
  keys: ReadonlyArray<string>;
  label?: string;
}>();
</script>

<template>
  <span class="ui-actions" style="gap: 3px" :aria-label="label">
    <kbd v-for="(k, idx) in keys" :key="k + idx" class="ui-kbd">{{ k }}</kbd>
  </span>
</template>
