<script setup lang="ts">
import {
  UiButton,
  coreDesignChoices,
  type DesignStyle,
} from "@ai-design-system/ui";
const value = defineModel<DesignStyle>({ default: "base" });
</script>
<template>
  <div class="language-picker" role="group" aria-label="视觉语言">
    <span class="language-picker-label">视觉语言</span>
    <div class="language-picker-options">
      <UiButton
        v-for="[id, label] in coreDesignChoices"
        :key="id"
        size="sm"
        :variant="value === id ? 'primary' : 'secondary'"
        :aria-pressed="value === id"
        @click="value = id"
        >{{ label }}</UiButton
      >
    </div>
  </div>
</template>
