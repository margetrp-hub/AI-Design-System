<script setup lang="ts">
import { computed, ref } from "vue";

export interface ModelOption {
  id: string;
  name: string;
  provider: string;
  contextWindow?: string;
  pricingLabel?: string;
  capabilities?: ReadonlyArray<string>;
  status?: "available" | "degraded" | "unavailable";
}

const model = defineModel<string>({ default: "" });

const props = withDefaults(
  defineProps<{
    models: ReadonlyArray<ModelOption>;
    searchable?: boolean;
    label?: string;
  }>(),
  {
    searchable: true,
    label: "模型选择",
  },
);

const query = ref("");

const grouped = computed(() => {
  const q = query.value.trim().toLowerCase();
  const map = new Map<string, ModelOption[]>();
  for (const item of props.models) {
    if (
      q &&
      ![item.name, item.provider, ...(item.capabilities ?? [])]
        .join(" ")
        .toLowerCase()
        .includes(q)
    ) {
      continue;
    }
    const list = map.get(item.provider) ?? [];
    list.push(item);
    map.set(item.provider, list);
  }
  return Array.from(map.entries());
});
</script>

<template>
  <section class="ui-model-selector" :aria-label="label">
    <input
      v-if="searchable"
      v-model="query"
      type="search"
      class="ui-input"
      placeholder="筛选模型名称或能力…"
      :aria-label="`${label}搜索`"
    />
    <div v-for="[provider, list] in grouped" :key="provider" class="ui-model-group">
      <h4 class="ui-model-group-title">{{ provider }}</h4>
      <button
        v-for="item in list"
        :key="item.id"
        type="button"
        class="ui-model-option"
        :aria-pressed="model === item.id"
        :disabled="item.status === 'unavailable'"
        @click="model = item.id"
      >
        <div>
          <strong>{{ item.name }}</strong>
          <div class="ui-model-caps">
            <span v-for="cap in item.capabilities || []" :key="cap" class="ui-badge" data-tone="neutral">
              {{ cap }}
            </span>
          </div>
        </div>
        <div class="ui-model-meta">
          <span v-if="item.contextWindow">{{ item.contextWindow }}</span>
          <span v-if="item.pricingLabel">{{ item.pricingLabel }}</span>
          <span
            v-if="item.status && item.status !== 'available'"
            class="ui-badge"
            :data-tone="item.status === 'degraded' ? 'warning' : 'danger'"
          >
            {{ item.status === "degraded" ? "降级" : "不可用" }}
          </span>
        </div>
      </button>
    </div>
  </section>
</template>
