<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";

const model = defineModel<string>({ default: "" });
const props = withDefaults(
  defineProps<{
    open?: boolean;
    defaultOpen?: boolean;
    placeholder?: string;
    label?: string;
    expandedWidth?: string;
    clearable?: boolean;
    collapseOnBlur?: boolean;
  }>(),
  {
    open: undefined,
    defaultOpen: false,
    placeholder: "搜索...",
    label: "展开搜索",
    clearable: true,
    collapseOnBlur: true,
  },
);

const emit = defineEmits<{
  "update:open": [value: boolean];
  submit: [value: string];
}>();

const internalOpen = ref(Boolean(props.defaultOpen));
const triggerRef = ref<HTMLButtonElement | null>(null);
const inputRef = ref<HTMLInputElement | null>(null);

const isOpen = computed(() =>
  props.open !== undefined ? props.open : internalOpen.value,
);

const setOpen = (next: boolean) => {
  if (props.open === undefined) internalOpen.value = next;
  emit("update:open", next);
};

watch(isOpen, (opened) => {
  if (opened) {
    void nextTick(() => inputRef.value?.focus());
  }
});

const onTriggerClick = () => {
  if (!isOpen.value) {
    setOpen(true);
    return;
  }
  if (model.value.trim()) {
    emit("submit", model.value);
    return;
  }
  setOpen(false);
};

const onEscape = () => {
  setOpen(false);
  void nextTick(() => triggerRef.value?.focus());
};

const onClear = () => {
  model.value = "";
  void nextTick(() => inputRef.value?.focus());
};

const onFormFocusOut = (event: FocusEvent) => {
  if (!props.collapseOnBlur || !isOpen.value || model.value.trim()) return;
  const currentTarget = event.currentTarget as HTMLElement | null;
  const nextTarget = event.relatedTarget as Node | null;
  if (!currentTarget || !nextTarget || !currentTarget.contains(nextTarget)) {
    setOpen(false);
  }
};

const onSubmit = () => {
  emit("submit", model.value);
};
</script>

<template>
  <form
    class="ui-expandable-search"
    :data-open="isOpen ? 'true' : 'false'"
    :style="expandedWidth ? { '--ui-search-expanded-width': expandedWidth } : undefined"
    @submit.prevent="onSubmit"
    @focusout="onFormFocusOut"
  >
    <button
      ref="triggerRef"
      type="button"
      class="ui-expandable-search-trigger"
      :aria-label="label"
      :aria-expanded="isOpen"
      @click="onTriggerClick"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.3-4.3" />
      </svg>
    </button>
    <input
      ref="inputRef"
      v-model="model"
      type="search"
      class="ui-expandable-search-input"
      :placeholder="placeholder"
      :aria-label="placeholder"
      :tabindex="isOpen ? 0 : -1"
      @keydown.escape.prevent="onEscape"
    />
    <button
      v-if="clearable && isOpen && model"
      type="button"
      class="ui-expandable-search-clear"
      aria-label="清空搜索"
      @click="onClear"
    >
      ×
    </button>
  </form>
</template>
