<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { TabsRoot, TabsList, TabsTrigger, TabsContent } from "reka-ui";
import { trackDualSpringIndicator } from "@ai-design-system/effects";
import type { UiTab } from "../core/types";

const model = defineModel<string>();
const props = withDefaults(
  defineProps<{
    items: ReadonlyArray<UiTab>;
    label: string;
    variant?: "line" | "segment";
    activationMode?: "automatic" | "manual";
    elastic?: boolean;
    edgeFade?: boolean;
    fadeSize?: string;
    hidePanels?: boolean;
    size?: "sm" | "md";
    /** 分段控件撑满容器、等宽分布；"responsive" 在窄屏（<=640px）自动撑满。 */
    block?: boolean | "responsive";
  }>(),
  {
    variant: "line",
    activationMode: "automatic",
    elastic: true,
    edgeFade: true,
    hidePanels: false,
    size: "md",
  },
);

const listRef = ref<HTMLElement | { $el?: HTMLElement } | null>(null);
let stopIndicator: (() => void) | undefined;

const syncIndicator = () => {
  stopIndicator?.();
  stopIndicator = undefined;
  if (!props.elastic) return;
  const raw = listRef.value as { $el?: HTMLElement } | HTMLElement | null;
  const host = raw && "$el" in raw ? raw.$el : raw;
  if (host instanceof HTMLElement) {
    stopIndicator = trackDualSpringIndicator(host);
  }
};

onMounted(() => {
  void nextTick(syncIndicator);
});

watch(
  [() => props.elastic, () => props.variant, () => props.items, () => props.block, () => props.size],
  () => {
    void nextTick(syncIndicator);
  },
  { flush: "post" },
);

onBeforeUnmount(() => {
  stopIndicator?.();
  stopIndicator = undefined;
});
</script>
<template>
  <TabsRoot
    v-model="model"
    :default-value="items[0]?.value"
    :activation-mode="activationMode"
    class="ui-tabs"
    :data-variant="variant"
    :data-size="size"
    :data-block="block === 'responsive' ? 'responsive' : block ? 'true' : undefined"
  >
    <TabsList
      ref="listRef"
      :class="['ui-tabs-list', edgeFade && 'ui-scroll-x']"
      :data-edge-fade="edgeFade ? 'true' : undefined"
      :style="fadeSize ? { '--ui-tabs-fade-size': fadeSize } : undefined"
      :aria-label="label"
    >
      <TabsTrigger
        v-for="item in items"
        :key="item.value"
        class="ui-tab"
        :value="item.value"
        :disabled="item.disabled"
      >
        {{ item.label }}
        <span v-if="item.badge !== undefined" class="ui-tab-badge">{{
          item.badge
        }}</span>
      </TabsTrigger>
      <span v-if="elastic" class="ui-tabs-indicator" aria-hidden="true" />
    </TabsList>
    <template v-if="!hidePanels">
      <TabsContent
        v-for="item in items"
        :key="item.value"
        :value="item.value"
        class="ui-tab-content"
      >
        <slot :name="item.value" :value="item.value">
          <slot :value="item.value" />
        </slot>
      </TabsContent>
    </template>
  </TabsRoot>
</template>
