<script setup lang="ts">
import UiButton from "../primitives/UiButton.vue";

const targetFormat = defineModel<string>("targetFormat", { default: "webp" });

withDefaults(
  defineProps<{
    sourceName: string;
    formats?: ReadonlyArray<string>;
  }>(),
  { formats: () => ["webp", "png", "avif", "mp4"] },
);

const emit = defineEmits<{ convert: [format: string] }>();
</script>

<template>
  <div class="ui-format-converter">
    <span style="font-size: var(--ui-font-caption)">{{ sourceName }} →</span>
    <select v-model="targetFormat" class="ui-select" aria-label="目标输出格式">
      <option v-for="fmt in formats" :key="fmt" :value="fmt">{{ fmt.toUpperCase() }}</option>
    </select>
    <UiButton size="sm" variant="primary" @click="emit('convert', targetFormat)">转换导出</UiButton>
  </div>
</template>
