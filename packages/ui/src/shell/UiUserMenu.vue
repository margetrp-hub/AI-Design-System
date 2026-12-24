<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref } from "vue";

export interface UserMenuItem {
  id: string;
  label: string;
  icon?: string;
  danger?: boolean;
  disabled?: boolean;
  shortcut?: string;
}

const props = defineProps<{
  name: string;
  email?: string;
  avatarText?: string;
  items: ReadonlyArray<UserMenuItem>;
}>();

const emit = defineEmits<{ select: [id: string] }>();

const avatarLabel = computed(
  () => props.avatarText ?? Array.from(props.name.trim())[0] ?? "",
);

const open = ref(false);
const rootEl = ref<HTMLElement>();
const triggerEl = ref<HTMLButtonElement>();
const popoverEl = ref<HTMLElement>();

function enabledIndexes() {
  return props.items
    .map((item, index) => (item.disabled ? -1 : index))
    .filter((index) => index >= 0);
}

function focusItem(index: number) {
  const buttons =
    popoverEl.value?.querySelectorAll<HTMLButtonElement>(".ui-user-menu-item");
  buttons?.[index]?.focus();
}

async function openMenu(focus: "first" | "last" = "first") {
  if (open.value) return;
  open.value = true;
  document.addEventListener("pointerdown", onDocumentPointerDown, true);
  await nextTick();
  const indexes = enabledIndexes();
  const target = focus === "last" ? indexes[indexes.length - 1] : indexes[0];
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

function choose(item: UserMenuItem) {
  if (item.disabled) return;
  closeMenu(true);
  emit("select", item.id);
}

function onTriggerKeydown(event: KeyboardEvent) {
  if (event.key === "ArrowDown") {
    event.preventDefault();
    void openMenu("first");
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    void openMenu("last");
  } else if (event.key === "Escape" && open.value) {
    event.preventDefault();
    closeMenu(true);
  }
}

function onPopoverKeydown(event: KeyboardEvent) {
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
    popoverEl.value?.querySelectorAll<HTMLButtonElement>(".ui-user-menu-item");
  const current = buttons
    ? [...buttons].indexOf(document.activeElement as HTMLButtonElement)
    : -1;
  const position = indexes.indexOf(current);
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
  <div ref="rootEl" class="ui-user-menu" :data-open="open || undefined">
    <button
      ref="triggerEl"
      type="button"
      class="ui-user-menu-trigger"
      aria-haspopup="menu"
      :aria-expanded="open"
      @click="toggleMenu"
      @keydown="onTriggerKeydown"
    >
      <span class="ui-user-menu-avatar" aria-hidden="true">{{
        avatarLabel
      }}</span>
      <span class="ui-user-menu-meta">
        <strong class="ui-user-menu-name">{{ name }}</strong>
        <small v-if="email" class="ui-user-menu-email">{{ email }}</small>
      </span>
      <svg
        class="ui-user-menu-chevron"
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
        <path d="m6 14 6-6 6 6" />
      </svg>
    </button>
    <div
      v-if="open"
      ref="popoverEl"
      class="ui-user-menu-popover"
      role="menu"
      :aria-label="name"
      @keydown="onPopoverKeydown"
    >
      <button
        v-for="item in items"
        :key="item.id"
        type="button"
        class="ui-user-menu-item"
        role="menuitem"
        tabindex="-1"
        :data-danger="item.danger || undefined"
        :disabled="item.disabled"
        @click="choose(item)"
      >
        <span v-if="item.icon" class="ui-user-menu-item-icon" aria-hidden="true">{{
          item.icon
        }}</span>
        <span class="ui-user-menu-item-label">{{ item.label }}</span>
        <kbd v-if="item.shortcut" class="ui-user-menu-item-shortcut">{{
          item.shortcut
        }}</kbd>
      </button>
    </div>
  </div>
</template>
