<script setup lang="ts">
defineProps<{
  name: string;
  sampleValue?: string;
  required?: boolean;
}>();

const emit = defineEmits<{ select: [name: string] }>();
</script>

<template>
  <button type="button" class="ui-var-chip" @click="emit('select', name)">
    <span>&#123;&#123;{{ name }}&#125;&#125;</span>
    <small v-if="sampleValue" style="color: var(--ui-muted)">= {{ sampleValue }}</small>
    <span v-if="required" style="color: var(--ui-danger)">*</span>
  </button>
</template>
