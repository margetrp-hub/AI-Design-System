<script setup lang="ts">
import { computed } from "vue";
import UiButton from "../primitives/UiButton.vue";

export interface KeyValueEntry {
  id?: string;
  key: string;
  value: string;
  masked?: boolean;
  disabled?: boolean;
}

const model = defineModel<KeyValueEntry[]>({ default: () => [] });

const props = withDefaults(
  defineProps<{
    label?: string;
    keyPlaceholder?: string;
    valuePlaceholder?: string;
    addLabel?: string;
    readonly?: boolean;
    maxItems?: number;
  }>(),
  {
    label: "键值对配置",
    keyPlaceholder: "键名 (如 API_ENDPOINT)",
    valuePlaceholder: "值",
    addLabel: "新增一行",
    readonly: false,
    maxItems: 50,
  },
);

const duplicateKey = computed(() => {
  const seen = new Set<string>();
  for (const item of model.value) {
    const k = item.key.trim();
    if (!k) continue;
    if (seen.has(k)) return k;
    seen.add(k);
  }
  return "";
});

function updateAt(index: number, patch: Partial<KeyValueEntry>) {
  model.value = model.value.map((entry, idx) =>
    idx === index ? { ...entry, ...patch } : entry,
  );
}

function removeAt(index: number) {
  model.value = model.value.filter((_, idx) => idx !== index);
}

function addRow() {
  if (props.readonly || model.value.length >= props.maxItems) return;
  model.value = [
    ...model.value,
    { id: `kv-${Date.now()}-${model.value.length}`, key: "", value: "" },
  ];
}
</script>

<template>
  <section class="ui-kv-editor" :aria-label="label">
    <header class="ui-kv-head">
      <span class="ui-kv-label">{{ label }}</span>
      <UiButton
        v-if="!readonly"
        size="sm"
        variant="secondary"
        :disabled="model.length >= maxItems"
        @click="addRow"
      >
        {{ addLabel }}
      </UiButton>
    </header>
    <div class="ui-kv-list">
      <div v-for="(item, idx) in model" :key="item.id || idx" class="ui-kv-row">
        <input
          type="text"
          class="ui-input"
          :value="item.key"
          :placeholder="keyPlaceholder"
          :aria-label="`${label} 第 ${idx + 1} 行键名`"
          :readonly="readonly || item.disabled"
          @input="updateAt(idx, { key: ($event.target as HTMLInputElement).value })"
        />
        <input
          :type="item.masked ? 'password' : 'text'"
          class="ui-input"
          :value="item.value"
          :placeholder="valuePlaceholder"
          :aria-label="`${label} 第 ${idx + 1} 行值`"
          :readonly="readonly || item.disabled"
          @input="updateAt(idx, { value: ($event.target as HTMLInputElement).value })"
        />
        <UiButton
          v-if="!readonly"
          size="sm"
          variant="ghost"
          :aria-label="`删除第 ${idx + 1} 行`"
          :disabled="item.disabled"
          @click="removeAt(idx)"
        >
          移除
        </UiButton>
      </div>
    </div>
    <p v-if="duplicateKey" class="ui-kv-error" role="alert">
      检测到重复键名：{{ duplicateKey }}
    </p>
  </section>
</template>
