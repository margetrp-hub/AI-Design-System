<script setup lang="ts">
import { computed } from "vue";

export interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
  note?: string;
}

const items = defineModel<ChecklistItem[]>({ required: true });

const props = withDefaults(
  defineProps<{
    title?: string;
    showProgress?: boolean;
  }>(),
  {
    title: "任务清单",
    showProgress: true,
  },
);

const doneCount = computed(() => items.value.filter((item) => item.done).length);

function toggleItem(id: string) {
  items.value = items.value.map((item) =>
    item.id === id ? { ...item, done: !item.done } : item,
  );
}
</script>

<template>
  <section class="ui-checklist" :aria-label="title">
    <header v-if="title || showProgress" class="ui-checklist-head">
      <strong>{{ title }}</strong>
      <span v-if="showProgress" class="ui-badge ui-tabular-nums" :data-tone="doneCount === items.length && items.length > 0 ? 'success' : 'neutral'">
        {{ doneCount }} / {{ items.length }}
      </span>
    </header>
    <ul class="ui-checklist-list">
      <li
        v-for="item in items"
        :key="item.id"
        class="ui-checklist-row"
        :data-done="item.done ? 'true' : 'false'"
      >
        <label class="ui-checklist-trigger">
          <input
            type="checkbox"
            class="ui-checklist-input"
            :checked="item.done"
            @change="toggleItem(item.id)"
          />
          <span class="ui-checklist-box" aria-hidden="true">
            <svg viewBox="0 0 14 14" width="12" height="12">
              <path d="M2.5 7.2 5.6 10.2 11.5 3.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </span>
          <span class="ui-checklist-copy">
            <span class="ui-checklist-label">{{ item.label }}</span>
            <small v-if="item.note" class="ui-checklist-note">{{ item.note }}</small>
          </span>
        </label>
      </li>
    </ul>
  </section>
</template>
