<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref } from "vue";

export interface ContextMenuItem {
  id: string | number;
  label: string;
  danger?: boolean;
  disabled?: boolean;
  shortcut?: string;
}

const props = withDefaults(
  defineProps<{
    items: ReadonlyArray<ContextMenuItem>;
    label?: string;
  }>(),
  { label: "上下文菜单" },
);

const emit = defineEmits<{
  select: [id: string | number];
}>();

const open = ref(false);
const menuEl = ref<HTMLElement>();
const position = ref({ left: 0, top: 0, originX: "left", originY: "top" });
let previouslyFocused: HTMLElement | null = null;

function enabledIndexes() {
  return props.items
    .map((item, index) => (item.disabled ? -1 : index))
    .filter((index) => index >= 0);
}

function focusItem(index: number) {
  const buttons =
    menuEl.value?.querySelectorAll<HTMLButtonElement>(".ui-context-menu-item");
  buttons?.[index]?.focus();
}

async function openMenu(event: MouseEvent) {
  previouslyFocused =
    document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
  position.value = {
    left: event.clientX,
    top: event.clientY,
    originX: "left",
    originY: "top",
  };
  open.value = true;
  document.addEventListener("pointerdown", onDocumentPointerDown, true);
  window.addEventListener("resize", onWindowChange, { passive: true });
  window.addEventListener("scroll", onWindowChange, { capture: true, passive: true });
  await nextTick();
  const menu = menuEl.value;
  if (menu) {
    const margin = 8;
    const rect = menu.getBoundingClientRect();
    let { left, top } = position.value;
    let originX = "left";
    let originY = "top";
    if (left + rect.width > window.innerWidth - margin) {
      left = Math.max(margin, event.clientX - rect.width);
      originX = "right";
    }
    if (top + rect.height > window.innerHeight - margin) {
      top = Math.max(margin, event.clientY - rect.height);
      originY = "bottom";
    }
    position.value = { left, top, originX, originY };
  }
  const [first] = enabledIndexes();
  if (first !== undefined) focusItem(first);
}

function closeMenu(restoreFocus = false) {
  if (!open.value) return;
  open.value = false;
  document.removeEventListener("pointerdown", onDocumentPointerDown, true);
  window.removeEventListener("resize", onWindowChange);
  window.removeEventListener("scroll", onWindowChange, true);
  if (restoreFocus && previouslyFocused?.isConnected) {
    previouslyFocused.focus();
  }
  previouslyFocused = null;
}

function onWindowChange() {
  closeMenu();
}

function onDocumentPointerDown(event: PointerEvent) {
  if (menuEl.value?.contains(event.target as Node)) return;
  closeMenu();
}

function choose(item: ContextMenuItem) {
  if (item.disabled) return;
  closeMenu(true);
  emit("select", item.id);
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
  const indexes = enabledIndexes();
  if (!indexes.length) return;
  const buttons =
    menuEl.value?.querySelectorAll<HTMLButtonElement>(".ui-context-menu-item");
  const current = buttons
    ? [...buttons].indexOf(document.activeElement as HTMLButtonElement)
    : -1;
  const positionInEnabled = indexes.indexOf(current);
  let next: number | undefined;
  if (event.key === "ArrowDown") {
    next = indexes[(positionInEnabled + 1) % indexes.length];
  } else if (event.key === "ArrowUp") {
    next =
      indexes[
        (positionInEnabled - 1 + indexes.length) % indexes.length
      ];
  } else if (event.key === "Home") {
    next = indexes[0];
  } else if (event.key === "End") {
    next = indexes[indexes.length - 1];
  }
  if (next !== undefined) {
    event.preventDefault();
    focusItem(next);
  }
}

onBeforeUnmount(() => closeMenu());
</script>

<template>
  <div class="ui-context-menu-area" @contextmenu.prevent="openMenu">
    <slot />
    <Teleport to="body">
      <div
        v-if="open"
        ref="menuEl"
        class="ui-context-menu"
        data-open="true"
        role="menu"
        aria-orientation="vertical"
        :aria-label="label"
        :style="{
          position: 'fixed',
          left: `${position.left}px`,
          top: `${position.top}px`,
          transformOrigin: `${position.originY} ${position.originX}`,
        }"
        @keydown="onMenuKeydown"
        @contextmenu.prevent
      >
        <button
          v-for="item in items"
          :key="item.id"
          type="button"
          class="ui-context-menu-item"
          role="menuitem"
          :data-danger="item.danger ? 'true' : undefined"
          :disabled="item.disabled || undefined"
          :aria-disabled="item.disabled || undefined"
          @click="choose(item)"
        >
          <span class="ui-context-menu-label">{{ item.label }}</span>
          <span
            v-if="item.shortcut"
            class="ui-context-menu-shortcut"
            aria-hidden="true"
            >{{ item.shortcut }}</span
          >
        </button>
      </div>
    </Teleport>
  </div>
</template>
