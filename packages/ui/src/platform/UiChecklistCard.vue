<script setup lang="ts">
export interface ChecklistEntry {
  id: string;
  label: string;
  checked?: boolean;
  required?: boolean;
}

const props = withDefaults(
  defineProps<{
    title: string;
    items: ReadonlyArray<ChecklistEntry>;
  }>(),
  {},
);

const emit = defineEmits<{ toggle: [id: string, checked: boolean] }>();
</script>

<template>
  <section class="ui-checklist-card" :aria-label="title">
    <header class="ui-endpoint-head">
      <strong>{{ title }}</strong>
      <span class="ui-badge" data-tone="neutral">
        {{ props.items.filter((i) => i.checked).length }} / {{ props.items.length }}
      </span>
    </header>
    <ul class="ui-checklist-items">
      <li v-for="item in props.items" :key="item.id" class="ui-checklist-item">
        <label>
          <input
            type="checkbox"
            :checked="!!item.checked"
            @change="emit('toggle', item.id, ($event.target as HTMLInputElement).checked)"
          />
          <span>{{ item.label }}</span>
        </label>
        <span v-if="item.required" class="ui-badge" data-tone="warning">必检</span>
      </li>
    </ul>
  </section>
</template>
