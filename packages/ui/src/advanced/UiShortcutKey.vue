<script setup lang="ts">
defineProps<{
  keys: ReadonlyArray<string>;
}>();
</script>

<template>
  <span class="ui-actions" style="gap: 4px">
    <kbd v-for="(k, idx) in keys" :key="k + idx" class="ui-kbd">{{ k }}</kbd>
  </span>
</template>
