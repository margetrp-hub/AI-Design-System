<script setup lang="ts">
import { computed, ref, watch } from "vue";

export interface SlashCommandItem {
  id: string;
  trigger?: string;
  label: string;
  description?: string;
  group?: string;
  shortcut?: string;
  disabled?: boolean;
}

const props = withDefaults(
  defineProps<{
    open?: boolean;
    items: ReadonlyArray<SlashCommandItem>;
    query?: string;
    label?: string;
  }>(),
  {
    open: false,
    query: "",
    label: "斜杠指令与上下文菜单",
  },
);

const emit = defineEmits<{
  select: [id: string];
  close: [];
}>();

const highlighted = ref(0);

const filtered = computed(() => {
  const q = props.query.trim().toLowerCase();
  if (!q) return props.items;
  return props.items.filter((item) =>
    [item.trigger ?? "", item.label, item.description ?? "", item.group ?? ""]
      .join(" ")
      .toLowerCase()
      .includes(q),
  );
});

const grouped = computed(() => {
  const map = new Map<string, Array<SlashCommandItem & { _index: number }>>();
  filtered.value.forEach((item, index) => {
    const g = item.group || "快捷指令";
    const list = map.get(g) ?? [];
    list.push({ ...item, _index: index });
    map.set(g, list);
  });
  return Array.from(map.entries());
});

watch(filtered, () => {
  highlighted.value = 0;
});

function onKeydown(event: KeyboardEvent) {
  if (!props.open) return;
  if (event.key === "Escape") {
    event.preventDefault();
    emit("close");
    return;
  }
  if (!filtered.value.length) return;
  if (event.key === "ArrowDown") {
    event.preventDefault();
    highlighted.value = (highlighted.value + 1) % filtered.value.length;
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    highlighted.value =
      (highlighted.value - 1 + filtered.value.length) % filtered.value.length;
  } else if (event.key === "Enter") {
    const active = filtered.value[highlighted.value];
    if (active && !active.disabled) {
      event.preventDefault();
      emit("select", active.id);
    }
  }
}
</script>

<template>
  <div
    v-if="open"
    class="ui-slash-menu"
    role="listbox"
    :aria-label="label"
    tabindex="-1"
    @keydown="onKeydown"
  >
    <p v-if="!filtered.length" class="ui-slash-menu-empty" role="status">
      没有匹配的指令或上下文
    </p>
    <template v-for="[groupName, groupItems] in grouped" :key="groupName">
      <div class="ui-slash-menu-group">{{ groupName }}</div>
      <button
        v-for="item in groupItems"
        :key="item.id"
        type="button"
        role="option"
        class="ui-slash-menu-item"
        :aria-selected="highlighted === item._index"
        :data-highlighted="highlighted === item._index || undefined"
        :disabled="item.disabled"
        @mouseenter="highlighted = item._index"
        @click="emit('select', item.id)"
      >
        <span class="ui-slash-menu-main">
          <span>
            <span v-if="item.trigger" class="ui-slash-menu-trigger">{{
              item.trigger
            }}</span>
            <strong>{{ item.label }}</strong>
          </span>
          <span v-if="item.description" class="ui-slash-menu-desc">{{
            item.description
          }}</span>
        </span>
        <kbd v-if="item.shortcut">{{ item.shortcut }}</kbd>
      </button>
    </template>
  </div>
</template>
