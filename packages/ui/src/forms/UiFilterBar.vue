<script setup lang="ts">
import { ref } from "vue";
import UiButton from "../primitives/UiButton.vue";

export interface ActiveFilterChip {
  id: string;
  label: string;
  value: string;
}

const searchModel = defineModel<string>("search", { default: "" });

withDefaults(
  defineProps<{
    searchPlaceholder?: string;
    searchLabel?: string;
    activeFilters?: ReadonlyArray<ActiveFilterChip>;
    matchedCount?: number;
    totalCount?: number;
    countUnit?: string;
    moreLabel?: string;
    clearLabel?: string;
    label?: string;
  }>(),
  {
    searchPlaceholder: "搜索…",
    searchLabel: "筛选搜索",
    activeFilters: () => [],
    countUnit: "条",
    moreLabel: "筛选",
    clearLabel: "清空",
    label: "筛选",
  },
);

const emit = defineEmits<{
  removeFilter: [id: string];
  clearFilters: [];
}>();

const moreOpen = ref(false);
</script>

<template>
  <section class="ui-filter-bar" :aria-label="label">
    <div v-if="$slots.tabs" class="ui-filter-tabs">
      <slot name="tabs" />
    </div>
    <div class="ui-filter-row">
      <div class="ui-filter-search">
        <input
          v-model="searchModel"
          type="search"
          class="ui-input"
          :placeholder="searchPlaceholder"
          :aria-label="searchLabel"
          @keydown.esc="
            if (searchModel) {
              $event.preventDefault();
              searchModel = '';
            }
          "
        />
      </div>
      <div v-if="$slots.filters" class="ui-filter-group">
        <slot name="filters" />
      </div>
      <div v-if="matchedCount !== undefined || $slots.more || $slots.actions" class="ui-filter-actions">
        <span v-if="matchedCount !== undefined" class="ui-filter-count" aria-live="polite">
          匹配 <strong>{{ matchedCount }}</strong><template v-if="totalCount !== undefined"> / {{ totalCount }}</template> {{ countUnit }}
        </span>
        <UiButton
          v-if="$slots.more"
          variant="secondary"
          size="sm"
          :aria-expanded="moreOpen"
          @click="moreOpen = !moreOpen"
        >
          {{ moreLabel }}
        </UiButton>
        <slot name="actions" />
      </div>
    </div>
    <div v-if="$slots.more && moreOpen" class="ui-filter-more">
      <slot name="more" />
    </div>
    <div v-if="activeFilters.length" class="ui-filter-chips">
      <button
        v-for="chip in activeFilters"
        :key="chip.id"
        type="button"
        class="ui-filter-chip"
        :aria-label="`移除筛选：${chip.label} ${chip.value}`"
        @click="emit('removeFilter', chip.id)"
      >
        <span>{{ chip.label }}: {{ chip.value }}</span>
        <span aria-hidden="true">×</span>
      </button>
      <button
        type="button"
        class="ui-filter-clear"
        @click="emit('clearFilters')"
      >
        {{ clearLabel }}
      </button>
    </div>
  </section>
</template>
