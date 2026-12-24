<script setup lang="ts">
import { computed, ref } from "vue";
import type { KineticFeel, KineticSurface } from "@ai-design-system/effects";
import UiCraftCard from "./UiCraftCard.vue";

export interface StackedDeckItem {
  id?: string;
  title: string;
  meta?: string;
  value?: string;
  tone?: "default" | "success" | "warning" | "danger";
}

const props = withDefaults(
  defineProps<{
    title: string;
    subtitle?: string;
    badge?: string;
    expandLabel?: string;
    collapseLabel?: string;
    items: ReadonlyArray<StackedDeckItem>;
    defaultOpen?: boolean;
    modelValue?: boolean;
    surface?: KineticSurface;
    feel?: KineticFeel;
  }>(),
  {
    expandLabel: "展开明细",
    collapseLabel: "收起明细",
    defaultOpen: false,
    modelValue: undefined,
    surface: "porcelain",
    feel: "fluid",
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: boolean];
}>();

const localOpen = ref(props.defaultOpen);
const isOpen = computed(() => (props.modelValue !== undefined ? props.modelValue : localOpen.value));

function toggle() {
  const next = !isOpen.value;
  if (props.modelValue === undefined) localOpen.value = next;
  emit("update:modelValue", next);
}

function layerStyle(idx: number) {
  if (isOpen.value) {
    return {
      zIndex: 20 - idx,
      marginTop: "8px",
      transform: "translateY(0) scale(1)",
      opacity: 1,
      transitionDelay: `${idx * 36}ms`,
    };
  }
  if (idx >= 3) return { display: "none" };
  return {
    zIndex: 20 - idx,
    marginTop: idx === 0 ? "-42px" : "-48px",
    transform: `translateY(${(idx + 1) * 7}px) scale(${1 - (idx + 1) * 0.032})`,
    opacity: Math.max(0.24, 0.74 - idx * 0.22),
    pointerEvents: "none" as const,
    transitionDelay: `${idx * 24}ms`,
  };
}

function toneColor(tone?: StackedDeckItem["tone"]) {
  if (tone === "danger") return "var(--ui-danger)";
  if (tone === "success") return "var(--ui-success)";
  if (tone === "warning") return "var(--ui-warning)";
  return "var(--ui-text)";
}
</script>

<template>
  <div class="ui-stacked-deck" :data-open="isOpen ? 'true' : 'false'" :data-feel="feel">
    <UiCraftCard :surface="surface" :feel="feel" interactive class="ui-stacked-deck-head" :aria-label="title" @click="toggle">
      <div class="ui-stacked-deck-head-body">
        <div style="min-width: 0">
          <div class="ui-stacked-deck-title">
            <span>{{ title }}</span>
            <span v-if="badge" class="ui-stacked-deck-badge">{{ badge }}</span>
          </div>
          <div v-if="subtitle" class="ui-stacked-deck-sub">{{ subtitle }}</div>
        </div>
        <span class="ui-stacked-deck-cta" :aria-expanded="isOpen">
          <span>{{ isOpen ? collapseLabel : expandLabel }}</span>
          <span class="ui-stacked-deck-chev" aria-hidden="true">↓</span>
        </span>
      </div>
    </UiCraftCard>

    <div v-if="items.length > 0" class="ui-stacked-deck-layers">
      <div v-for="(item, idx) in items" :key="item.id ?? `${item.title}-${idx}`" class="ui-stacked-deck-layer" :style="layerStyle(idx)">
        <UiCraftCard :surface="surface" :feel="feel">
          <div class="ui-stacked-deck-item">
            <div style="min-width: 0">
              <div style="font-weight: 500; color: var(--ui-text)">{{ item.title }}</div>
              <div v-if="item.meta" style="font-size: 11.5px; color: var(--ui-muted); margin-top: var(--ui-space-05)">{{ item.meta }}</div>
            </div>
            <span v-if="item.value" :style="{ fontFamily: 'var(--ui-font-mono, ui-monospace, monospace)', fontVariantNumeric: 'tabular-nums', color: toneColor(item.tone), flexShrink: 0 }">
              {{ item.value }}
            </span>
          </div>
        </UiCraftCard>
      </div>
    </div>

    <div v-if="isOpen && $slots.default" style="margin-top: 10px">
      <slot />
    </div>
  </div>
</template>
