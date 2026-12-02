<script setup lang="ts">
import { computed } from "vue";
import UiButton from "../primitives/UiButton.vue";

const model = defineModel<string>({ default: "{}" });

withDefaults(
  defineProps<{
    label?: string;
  }>(),
  { label: "JSON 配置编辑" },
);

const parseError = computed(() => {
  try {
    JSON.parse(model.value || "{}");
    return "";
  } catch (err) {
    return err instanceof Error ? err.message : "JSON 语法错误";
  }
});

function formatJson() {
  try {
    model.value = JSON.stringify(JSON.parse(model.value || "{}"), null, 2);
  } catch {
    // keep raw user draft on invalid json
  }
}
</script>

<template>
  <section class="ui-json-editor" :aria-label="label">
    <header class="ui-endpoint-head">
      <strong style="font-size: var(--ui-font-caption)">{{ label }}</strong>
      <div class="ui-actions">
        <span class="ui-badge" :data-tone="parseError ? 'danger' : 'success'">
          {{ parseError ? "格式有误" : "JSON 有效" }}
        </span>
        <UiButton size="sm" variant="ghost" @click="formatJson">格式化</UiButton>
      </div>
    </header>
    <textarea v-model="model" :aria-label="label" spellcheck="false" />
    <small v-if="parseError" style="color: var(--ui-danger)">{{ parseError }}</small>
  </section>
</template>
