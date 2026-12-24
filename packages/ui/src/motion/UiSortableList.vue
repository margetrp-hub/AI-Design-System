<script setup lang="ts" generic="T extends SortableItem">
import { nextTick, ref } from "vue";

export interface SortableItem {
  id: string | number;
  label?: string;
  disabled?: boolean;
}

const props = withDefaults(
  defineProps<{
    items: ReadonlyArray<T>;
    label?: string;
  }>(),
  { label: "可排序列表" },
);

const emit = defineEmits<{
  reorder: [items: T[]];
  "update:items": [items: T[]];
}>();

defineSlots<{
  default?: (props: { item: T; index: number }) => unknown;
}>();

const listEl = ref<HTMLElement>();
const draggingId = ref<string | number | null>(null);
const dropTargetId = ref<string | number | null>(null);
const dropPosition = ref<"before" | "after">("before");

function commit(next: T[]) {
  emit("update:items", next);
  emit("reorder", next);
}

function moveItem(fromIndex: number, toIndex: number) {
  if (fromIndex === toIndex) return;
  const next = [...props.items];
  const [moved] = next.splice(fromIndex, 1);
  if (!moved) return;
  next.splice(toIndex, 0, moved);
  commit(next);
}

function onDragStart(event: DragEvent, item: T, index: number) {
  if (item.disabled) {
    event.preventDefault();
    return;
  }
  draggingId.value = item.id;
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = "move";
    // Firefox only starts a drag when data is set.
    event.dataTransfer.setData("text/plain", String(item.id));
    const row = listEl.value?.children[index] as HTMLElement | undefined;
    if (row) {
      const rect = row.getBoundingClientRect();
      event.dataTransfer.setDragImage(
        row,
        Math.min(rect.width / 2, 24),
        rect.height / 2,
      );
    }
  }
}

function onDragOver(event: DragEvent, item: T) {
  if (draggingId.value === null || draggingId.value === item.id) return;
  event.preventDefault();
  if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
  const row = event.currentTarget as HTMLElement;
  const rect = row.getBoundingClientRect();
  dropTargetId.value = item.id;
  dropPosition.value =
    event.clientY < rect.top + rect.height / 2 ? "before" : "after";
}

function onDrop(event: DragEvent, targetIndex: number) {
  event.preventDefault();
  const fromIndex = props.items.findIndex((i) => i.id === draggingId.value);
  if (fromIndex === -1) return;
  let toIndex =
    dropPosition.value === "after" ? targetIndex + 1 : targetIndex;
  if (fromIndex < toIndex) toIndex -= 1;
  moveItem(fromIndex, toIndex);
  clearDragState();
}

function clearDragState() {
  draggingId.value = null;
  dropTargetId.value = null;
}

async function onKeydown(event: KeyboardEvent, item: T, index: number) {
  if (!event.altKey || item.disabled) return;
  const delta =
    event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0;
  if (!delta) return;
  const toIndex = index + delta;
  if (toIndex < 0 || toIndex >= props.items.length) return;
  event.preventDefault();
  moveItem(index, toIndex);
  await nextTick();
  const row = listEl.value?.querySelector<HTMLElement>(
    `[data-sortable-id="${CSS.escape(String(item.id))}"]`,
  );
  row?.focus();
}
</script>

<template>
  <div ref="listEl" class="ui-sortable" role="list" :aria-label="label">
    <div
      v-for="(item, index) in items"
      :key="item.id"
      class="ui-sortable-item"
      role="listitem"
      :data-sortable-id="item.id"
      :data-dragging="draggingId === item.id ? 'true' : undefined"
      :data-drop-target="
        dropTargetId === item.id && draggingId !== item.id
          ? dropPosition
          : undefined
      "
      :data-disabled="item.disabled ? 'true' : undefined"
      :tabindex="item.disabled ? -1 : 0"
      :aria-grabbed="draggingId === item.id"
      :aria-label="`${item.label ?? item.id}，第 ${index + 1} 项，共 ${items.length} 项；按住 Alt 加上下方向键排序，或拖拽手柄排序`"
      @dragover="onDragOver($event, item)"
      @drop="onDrop($event, index)"
      @keydown="onKeydown($event, item, index)"
    >
      <span
        class="ui-sortable-handle"
        aria-hidden="true"
        :draggable="!item.disabled"
        @dragstart="onDragStart($event, item, index)"
        @dragend="clearDragState"
        >⠿</span
      >
      <slot :item="item" :index="index">{{ item.label ?? item.id }}</slot>
    </div>
  </div>
</template>
