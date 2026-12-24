<script setup lang="ts">
import { ref } from "vue";

export interface DirectionTabItem {
  id: string;
  label: string;
  badge?: string | number;
  disabled?: boolean;
}

const props = withDefaults(
  defineProps<{
    items: ReadonlyArray<DirectionTabItem>;
    variant?: "pill" | "underline";
    size?: "sm" | "md";
    label?: string;
  }>(),
  {
    variant: "pill",
    size: "sm",
    label: "视图切换",
  },
);

const modelValue = defineModel<string>({ default: "" });
const direction = ref<"left" | "right">("right");

function activeId(): string {
  return modelValue.value || props.items[0]?.id || "";
}

function selectTab(nextId: string) {
  const prevIdx = props.items.findIndex((i) => i.id === activeId());
  const nextIdx = props.items.findIndex((i) => i.id === nextId);
  if (prevIdx >= 0 && nextIdx >= 0 && nextIdx !== prevIdx) {
    direction.value = nextIdx > prevIdx ? "right" : "left";
  }
  modelValue.value = nextId;
}

function onKeyDown(ev: KeyboardEvent) {
  const enabled = props.items.filter((i) => !i.disabled);
  if (!enabled.length) return;
  const curIdx = enabled.findIndex((i) => i.id === activeId());
  let targetIdx = -1;
  if (ev.key === "ArrowRight") targetIdx = (curIdx + 1) % enabled.length;
  else if (ev.key === "ArrowLeft") targetIdx = (curIdx - 1 + enabled.length) % enabled.length;
  else if (ev.key === "Home") targetIdx = 0;
  else if (ev.key === "End") targetIdx = enabled.length - 1;
  if (targetIdx >= 0) {
    ev.preventDefault();
    selectTab(enabled[targetIdx].id);
  }
}
</script>

<template>
  <div
    class="ui-direction-tabs"
    :data-variant="variant"
    :data-size="size"
    :data-direction="direction"
  >
    <div class="ui-direction-tabs-list" role="tablist" :aria-label="label" @keydown="onKeyDown">
      <button
        v-for="item in items"
        :key="item.id"
        type="button"
        role="tab"
        :aria-selected="item.id === activeId()"
        :tabindex="item.id === activeId() ? 0 : -1"
        :disabled="item.disabled"
        class="ui-direction-tab"
        @click="selectTab(item.id)"
      >
        <span>{{ item.label }}</span>
        <span v-if="item.badge !== undefined" class="ui-direction-tab-badge">{{ item.badge }}</span>
      </button>
    </div>
    <div v-if="$slots.default" :key="activeId()" class="ui-direction-tabs-panel" role="tabpanel" :data-direction="direction">
      <slot />
    </div>
  </div>
</template>
