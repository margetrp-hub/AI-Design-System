<script setup lang="ts">
import { computed, ref, watch } from "vue";
import {
  ListboxRoot,
  ListboxFilter,
  ListboxContent,
  ListboxGroup,
  ListboxGroupLabel,
  ListboxItem,
} from "reka-ui";
import { findZeroResultSuggestions } from "@ai-design-system/effects";
import UiDialog from "../overlay/UiDialog.vue";
import type { UiMenuItem } from "../core/types";

const open = defineModel<boolean>("open", { default: false });
const props = withDefaults(
  defineProps<{
    items: ReadonlyArray<UiMenuItem>;
    title?: string;
    description?: string;
    placeholder?: string;
    emptyText?: string;
    variant?: "default" | "desktop";
  }>(),
  {
    title: "快捷命令",
    description: "",
    placeholder: "搜索或输入指令…",
    emptyText: "没有匹配的命令",
    variant: "default",
  },
);
const emit = defineEmits<{ select: [id: string] }>();
const query = ref("");

function splitShortcutTokens(shortcut?: string): string[] {
  if (!shortcut) return [];
  const parts = shortcut
    .split(/\s*\+\s*|\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
  return parts.length ? parts : [shortcut];
}

const actionableItems = computed(() =>
  props.items.filter((item) => !item.separator),
);

function matchesQuery(item: UiMenuItem, q: string): boolean {
  if (!q) return true;
  const fields = [
    item.label,
    item.group,
    item.description,
    item.shortcut,
    ...(item.keywords ?? []),
  ];
  return fields.some(
    (field) => field && field.toLocaleLowerCase().includes(q),
  );
}

const results = computed(() => {
  const q = query.value.trim().toLocaleLowerCase();
  return actionableItems.value.filter((item) => matchesQuery(item, q));
});

const groupedResults = computed(() => {
  const sections: Array<{ group: string | null; items: UiMenuItem[] }> = [];
  const indexByGroup = new Map<string | null, number>();
  for (const item of results.value) {
    const key = item.group?.trim() || null;
    const existing = indexByGroup.get(key);
    if (existing !== undefined) {
      sections[existing].items.push(item);
    } else {
      indexByGroup.set(key, sections.length);
      sections.push({ group: key, items: [item] });
    }
  }
  return sections;
});

const suggestions = computed(() => {
  const q = query.value.trim();
  if (!q || results.value.length > 0) return [];
  return findZeroResultSuggestions(
    q,
    actionableItems.value.filter((item) => !item.disabled),
    {
      limit: 3,
      getText: (item) => [
        item.label,
        item.group ?? "",
        ...(item.keywords ?? []),
      ],
    },
  );
});

watch(open, (value) => {
  if (value) query.value = "";
});

function clearQuery() {
  query.value = "";
}

function select(value: unknown) {
  if (
    typeof value !== "string" ||
    !props.items.some((item) => item.id === value && !item.disabled)
  )
    return;
  open.value = false;
  emit("select", value);
}
</script>
<template>
  <UiDialog v-model:open="open" :title="title" :description="description">
    <template v-if="$slots.trigger" #trigger><slot name="trigger" /></template>
    <ListboxRoot
      :model-value="undefined"
      loop
      highlight-on-hover
      @update:model-value="select"
    >
      <ListboxFilter
        v-model="query"
        auto-focus
        class="ui-input"
        aria-label="搜索命令"
        :placeholder="placeholder"
      />
      <ListboxContent
        v-if="results.length"
        :class="
          props.variant === 'desktop'
            ? 'ui-command-list ui-desktop-command-list'
            : 'ui-command-list'
        "
        aria-label="命令结果"
      >
        <template
          v-for="(section, sIdx) in groupedResults"
          :key="section.group ?? `ungrouped-${sIdx}`"
        >
          <ListboxGroup v-if="section.group">
            <ListboxGroupLabel class="ui-command-group-label">
              {{ section.group }}
            </ListboxGroupLabel>
            <ListboxItem
              v-for="item in section.items"
              :key="item.id"
              :value="item.id"
              :disabled="item.disabled"
              class="ui-menu-item"
              :data-danger="item.danger || undefined"
            >
              <span>
                {{ item.label }}
                <small v-if="item.description">{{ item.description }}</small>
              </span>
              <span
                v-if="item.shortcut && props.variant === 'desktop'"
                class="ui-desktop-kbd-group"
              >
                <kbd
                  v-for="(token, kIdx) in splitShortcutTokens(item.shortcut)"
                  :key="`${item.id}-${token}-${kIdx}`"
                  class="ui-kbd"
                >
                  {{ token }}
                </kbd>
              </span>
              <kbd v-else-if="item.shortcut" class="ui-kbd">{{ item.shortcut }}</kbd>
            </ListboxItem>
          </ListboxGroup>
          <template v-else>
            <ListboxItem
              v-for="item in section.items"
              :key="item.id"
              :value="item.id"
              :disabled="item.disabled"
              class="ui-menu-item"
              :data-danger="item.danger || undefined"
            >
              <span>
                {{ item.label }}
                <small v-if="item.description">{{ item.description }}</small>
              </span>
              <span
                v-if="item.shortcut && props.variant === 'desktop'"
                class="ui-desktop-kbd-group"
              >
                <kbd
                  v-for="(token, kIdx) in splitShortcutTokens(item.shortcut)"
                  :key="`${item.id}-${token}-${kIdx}`"
                  class="ui-kbd"
                >
                  {{ token }}
                </kbd>
              </span>
              <kbd v-else-if="item.shortcut" class="ui-kbd">{{ item.shortcut }}</kbd>
            </ListboxItem>
          </template>
        </template>
      </ListboxContent>
      <div v-else class="ui-command-empty" role="status">
        <slot
          name="empty"
          :query="query"
          :clear="clearQuery"
          :suggestions="suggestions"
        >
          <p class="ui-menu-message">{{ emptyText }}</p>
          <div v-if="suggestions.length" class="ui-command-suggestions">
            <button
              v-for="sug in suggestions"
              :key="sug.id"
              type="button"
              class="ui-filter-chip"
              @click="select(sug.id)"
            >
              {{ sug.label }}
            </button>
          </div>
          <button
            v-if="query.trim()"
            type="button"
            class="ui-filter-clear"
            @click="clearQuery"
          >
            清空
          </button>
        </slot>
      </div>
    </ListboxRoot>
  </UiDialog>
</template>
