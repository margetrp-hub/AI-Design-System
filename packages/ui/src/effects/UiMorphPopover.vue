<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  ref,
  useId,
  watch,
} from "vue";

const props = withDefaults(
  defineProps<{
    triggerLabel: string;
    open?: boolean;
    defaultOpen?: boolean;
    label?: string;
  }>(),
  {
    open: undefined,
    defaultOpen: false,
  },
);

const emit = defineEmits<{
  "update:open": [open: boolean];
}>();

const panelId = useId();
const rootRef = ref<HTMLElement>();
const triggerRef = ref<HTMLButtonElement>();
const innerOpen = ref(props.defaultOpen);

const isOpen = computed(() =>
  props.open !== undefined ? props.open : innerOpen.value,
);

function setOpen(next: boolean, restoreFocus = false) {
  if (props.open === undefined) {
    innerOpen.value = next;
  }
  emit("update:open", next);
  if (!next && restoreFocus) {
    void nextTick(() => triggerRef.value?.focus());
  }
}

function onDocKeyDown(event: KeyboardEvent) {
  if (event.key === "Escape" && isOpen.value) {
    event.preventDefault();
    setOpen(false, true);
  }
}

function onDocPointerDown(event: PointerEvent) {
  if (!isOpen.value || !rootRef.value) return;
  const target = event.target as Node | null;
  if (target && !rootRef.value.contains(target)) {
    const hadFocus = rootRef.value.contains(document.activeElement);
    setOpen(false, Boolean(hadFocus));
  }
}

function detachGlobalListeners() {
  if (typeof document === "undefined") return;
  document.removeEventListener("keydown", onDocKeyDown);
  document.removeEventListener("pointerdown", onDocPointerDown);
}

watch(
  isOpen,
  (open) => {
    if (typeof document === "undefined") return;
    if (open) {
      document.addEventListener("keydown", onDocKeyDown);
      document.addEventListener("pointerdown", onDocPointerDown);
    } else {
      detachGlobalListeners();
    }
  },
  { immediate: true },
);

onBeforeUnmount(() => detachGlobalListeners());
</script>

<template>
  <div
    ref="rootRef"
    class="ui-morph-popover"
    :data-state="isOpen ? 'open' : 'closed'"
  >
    <button
      ref="triggerRef"
      type="button"
      class="ui-morph-popover-trigger"
      :aria-expanded="isOpen ? 'true' : 'false'"
      aria-haspopup="dialog"
      :aria-controls="panelId"
      @click="setOpen(!isOpen, isOpen)"
    >
      <span>{{ triggerLabel }}</span>
      <span class="ui-morph-popover-chevron" aria-hidden="true" />
    </button>
    <div
      :id="panelId"
      role="dialog"
      aria-modal="false"
      :aria-label="label || triggerLabel"
      class="ui-morph-popover-surface"
      :data-state="isOpen ? 'open' : 'closed'"
      :hidden="!isOpen"
      tabindex="-1"
    >
      <slot />
    </div>
  </div>
</template>
