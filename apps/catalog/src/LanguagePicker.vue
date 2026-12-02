<script setup lang="ts">
import { ref, watch } from "vue";
import {
  UiButton,
  coreDesignChoices,
  extendedDesignChoices,
  extendedDesignIds,
  type DesignStyle,
} from "@ai-design-system/ui";
const value = defineModel<DesignStyle>({ default: "base" });
const emit = defineEmits<{ studio: [] }>();
const showExtended = ref(false);
watch(
  value,
  (next) => {
    if ((extendedDesignIds as readonly string[]).includes(next)) {
      showExtended.value = true;
    }
  },
  { immediate: true },
);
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
      ><UiButton size="sm" variant="secondary" @click="emit('studio')"
        >栖间 · 空间极简</UiButton
      ><UiButton
        size="sm"
        variant="ghost"
        :aria-expanded="showExtended"
        @click="showExtended = !showExtended"
        >{{ showExtended ? "收起归档风格" : `更多归档风格 (${extendedDesignChoices.length})` }}</UiButton
      >
      <template v-if="showExtended">
        <UiButton
          v-for="[id, label] in extendedDesignChoices"
          :key="id"
          size="sm"
          :variant="value === id ? 'primary' : 'secondary'"
          :aria-pressed="value === id"
          @click="value = id"
          >{{ label }}</UiButton
        >
      </template>
    </div>
  </div>
</template>
