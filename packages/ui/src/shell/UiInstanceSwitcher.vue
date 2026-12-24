<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref } from "vue";

export interface InstanceOption {
  id: string;
  label: string;
  status?: "online" | "offline" | "degraded";
  locked?: boolean;
  hint?: string;
}

const model = defineModel<string>({ default: "" });

const props = withDefaults(
  defineProps<{
    instances: ReadonlyArray<InstanceOption>;
    label?: string;
  }>(),
  { label: "切换实例" },
);

const emit = defineEmits<{ change: [id: string] }>();

const current = computed(
  () =>
    props.instances.find((instance) => instance.id === model.value) ??
    props.instances[0],
);

const open = ref(false);
const rootEl = ref<HTMLElement>();
const triggerEl = ref<HTMLButtonElement>();
const menuEl = ref<HTMLElement>();

function enabledIndexes() {
  return props.instances
    .map((instance, index) => (instance.locked ? -1 : index))
    .filter((index) => index >= 0);
}

function focusItem(index: number) {
  const buttons =
    menuEl.value?.querySelectorAll<HTMLButtonElement>(".ui-instance-item");
  buttons?.[index]?.focus();
}

async function openMenu() {
  if (open.value) return;
  open.value = true;
  document.addEventListener("pointerdown", onDocumentPointerDown, true);
  await nextTick();
  const indexes = enabledIndexes();
  const selected = props.instances.findIndex(
    (instance) => instance.id === model.value && !instance.locked,
  );
  const target = selected >= 0 ? selected : indexes[0];
  if (target !== undefined) focusItem(target);
}

function closeMenu(restoreFocus = false) {
  if (!open.value) return;
  open.value = false;
  document.removeEventListener("pointerdown", onDocumentPointerDown, true);
  if (restoreFocus) triggerEl.value?.focus();
}

function onDocumentPointerDown(event: PointerEvent) {
  if (rootEl.value?.contains(event.target as Node)) return;
  closeMenu();
}

function toggleMenu() {
  if (open.value) closeMenu();
  else void openMenu();
}

function choose(instance: InstanceOption) {
  if (instance.locked) return;
  const changed = model.value !== instance.id;
  model.value = instance.id;
  closeMenu(true);
  if (changed) emit("change", instance.id);
}

function onTriggerKeydown(event: KeyboardEvent) {
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    void openMenu();
  } else if (event.key === "Escape" && open.value) {
    event.preventDefault();
    closeMenu(true);
  }
}

function onMenuKeydown(event: KeyboardEvent) {
  if (event.key === "Escape") {
    event.preventDefault();
    closeMenu(true);
    return;
  }
  if (event.key === "Tab") {
    closeMenu();
    return;
  }
  if (
    event.key !== "ArrowDown" &&
    event.key !== "ArrowUp" &&
    event.key !== "Home" &&
    event.key !== "End"
  ) {
    return;
  }
  const indexes = enabledIndexes();
  if (!indexes.length) return;
  event.preventDefault();
  if (event.key === "Home") {
    focusItem(indexes[0]);
    return;
  }
  if (event.key === "End") {
    focusItem(indexes[indexes.length - 1]);
    return;
  }
  const buttons =
    menuEl.value?.querySelectorAll<HTMLButtonElement>(".ui-instance-item");
  const currentIndex = buttons
    ? [...buttons].indexOf(document.activeElement as HTMLButtonElement)
    : -1;
  const position = indexes.indexOf(currentIndex);
  const delta = event.key === "ArrowDown" ? 1 : -1;
  const next =
    position === -1
      ? delta === 1
        ? indexes[0]
        : indexes[indexes.length - 1]
      : indexes[(position + delta + indexes.length) % indexes.length];
  focusItem(next);
}

onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", onDocumentPointerDown, true);
});
</script>

<template>
  <div ref="rootEl" class="ui-instance-switcher" :data-open="open || undefined">
    <button
      ref="triggerEl"
      type="button"
      class="ui-instance-switcher-trigger"
      aria-haspopup="listbox"
      :aria-expanded="open"
      :aria-label="label"
      @click="toggleMenu"
      @keydown="onTriggerKeydown"
    >
      <span
        class="ui-instance-dot"
        :data-status="current?.status"
        aria-hidden="true"
      />
      <span class="ui-instance-label">{{ current?.label ?? label }}</span>
      <svg
        class="ui-instance-chevron"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </button>
    <div
      v-if="open"
      ref="menuEl"
      class="ui-instance-menu"
      role="listbox"
      :aria-label="label"
      @keydown="onMenuKeydown"
    >
      <button
        v-for="instance in instances"
        :key="instance.id"
        type="button"
        class="ui-instance-item"
        role="option"
        tabindex="-1"
        :aria-selected="instance.id === model"
        :data-locked="instance.locked || undefined"
        :disabled="instance.locked"
        @click="choose(instance)"
      >
        <span
          class="ui-instance-dot"
          :data-status="instance.status"
          aria-hidden="true"
        />
        <span class="ui-instance-item-label">{{ instance.label }}</span>
        <span v-if="instance.locked" class="ui-instance-lock" aria-hidden="true"
          >🔒</span
        >
        <small v-if="instance.hint" class="ui-instance-hint">{{
          instance.hint
        }}</small>
      </button>
    </div>
  </div>
</template>
