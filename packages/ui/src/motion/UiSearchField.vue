<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, useId } from "vue";

const props = withDefaults(
  defineProps<{
    modelValue: string;
    placeholder?: string;
    /** Global focus shortcut hint, e.g. "⌘K". Empty string disables it. */
    shortcut?: string;
    suggestions?: string[];
    loading?: boolean;
    label?: string;
  }>(),
  {
    placeholder: "搜索",
    shortcut: "⌘K",
    suggestions: () => [],
    loading: false,
    label: "搜索",
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: string];
  search: [value: string];
  select: [value: string];
  clear: [];
}>();

const inputEl = ref<HTMLInputElement>();
const focused = ref(false);
const listOpen = ref(false);
const activeIndex = ref(-1);
const listId = useId();

const visibleSuggestions = computed(() => {
  const query = props.modelValue.trim().toLowerCase();
  if (!query) return props.suggestions;
  return props.suggestions.filter((s) => s.toLowerCase().includes(query));
});

const showSuggestions = computed(
  () => listOpen.value && visibleSuggestions.value.length > 0,
);

const activeDescendant = computed(() =>
  showSuggestions.value && activeIndex.value >= 0
    ? `${listId}-option-${activeIndex.value}`
    : undefined,
);

function openList() {
  listOpen.value = true;
  activeIndex.value = -1;
}

function closeList() {
  listOpen.value = false;
  activeIndex.value = -1;
}

function onInput(event: Event) {
  emit("update:modelValue", (event.target as HTMLInputElement).value);
  openList();
}

function onFocus() {
  focused.value = true;
  openList();
}

function onBlur() {
  focused.value = false;
  closeList();
}

function selectSuggestion(value: string) {
  emit("update:modelValue", value);
  emit("select", value);
  closeList();
}

function clear() {
  emit("update:modelValue", "");
  emit("clear");
  inputEl.value?.focus();
  openList();
}

function onKeydown(event: KeyboardEvent) {
  const count = visibleSuggestions.value.length;
  if (event.key === "ArrowDown" && count > 0) {
    event.preventDefault();
    if (!listOpen.value) openList();
    activeIndex.value = (activeIndex.value + 1) % count;
  } else if (event.key === "ArrowUp" && count > 0) {
    event.preventDefault();
    if (!listOpen.value) openList();
    activeIndex.value = (activeIndex.value - 1 + count) % count;
  } else if (event.key === "Enter") {
    event.preventDefault();
    const picked =
      showSuggestions.value && activeIndex.value >= 0
        ? visibleSuggestions.value[activeIndex.value]
        : undefined;
    if (picked !== undefined) selectSuggestion(picked);
    else {
      emit("search", props.modelValue);
      closeList();
    }
  } else if (event.key === "Escape") {
    if (listOpen.value) {
      event.preventDefault();
      closeList();
    } else {
      inputEl.value?.blur();
    }
  }
}

function onGlobalKeydown(event: KeyboardEvent) {
  if (!props.shortcut) return;
  const key = props.shortcut.slice(-1).toLowerCase();
  const needsMeta = props.shortcut.includes("⌘") || /ctrl/i.test(props.shortcut);
  const needsAlt = props.shortcut.includes("⌥") || /alt/i.test(props.shortcut);
  const needsShift = props.shortcut.includes("⇧") || /shift/i.test(props.shortcut);
  if (event.key.toLowerCase() !== key) return;
  if (needsMeta && !(event.metaKey || event.ctrlKey)) return;
  if (needsAlt && !event.altKey) return;
  if (needsShift && !event.shiftKey) return;
  event.preventDefault();
  inputEl.value?.focus();
  inputEl.value?.select();
}

onMounted(() => document.addEventListener("keydown", onGlobalKeydown));
onUnmounted(() => document.removeEventListener("keydown", onGlobalKeydown));
</script>

<template>
  <div
    class="ui-search-field"
    :data-focused="focused || undefined"
    :data-loading="loading || undefined"
  >
    <svg
      class="ui-search-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      aria-hidden="true"
    >
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5" />
    </svg>
    <input
      ref="inputEl"
      class="ui-search-input"
      type="text"
      role="combobox"
      autocomplete="off"
      :value="modelValue"
      :placeholder="placeholder"
      :aria-label="label"
      :aria-expanded="showSuggestions"
      :aria-controls="listId"
      :aria-activedescendant="activeDescendant"
      aria-autocomplete="list"
      :aria-busy="loading || undefined"
      @input="onInput"
      @focus="onFocus"
      @blur="onBlur"
      @keydown="onKeydown"
    />
    <span v-if="loading" class="ui-search-spinner" aria-hidden="true" />
    <button
      v-if="modelValue"
      type="button"
      class="ui-search-clear"
      aria-label="清除搜索"
      @mousedown.prevent
      @click="clear"
    >
      ×
    </button>
    <kbd
      v-else-if="shortcut && !focused"
      class="ui-search-shortcut"
      aria-hidden="true"
    >
      {{ shortcut }}
    </kbd>
    <ul
      v-if="showSuggestions"
      :id="listId"
      class="ui-search-suggestions"
      role="listbox"
      :aria-label="`${label}建议`"
    >
      <li
        v-for="(suggestion, i) in visibleSuggestions"
        :id="`${listId}-option-${i}`"
        :key="suggestion"
        class="ui-search-suggestion"
        role="option"
        :aria-selected="i === activeIndex"
        :data-active="i === activeIndex || undefined"
        @mousedown.prevent="selectSuggestion(suggestion)"
        @mouseenter="activeIndex = i"
      >
        {{ suggestion }}
      </li>
    </ul>
  </div>
</template>
