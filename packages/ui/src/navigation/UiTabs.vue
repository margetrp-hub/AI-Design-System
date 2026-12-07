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
  }>(),
  { variant: "line", activationMode: "automatic", elastic: true, edgeFade: true, hidePanels: false },
);

const listRef = ref<HTMLElement | { $el?: HTMLElement } | null>(null);
let stopIndicator: (() => void) | undefined;

const syncIndicator = () => {
  stopIndicator?.();
  stopIndicator = undefined;
  if (!props.elastic || props.variant !== "line") return;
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
  [() => props.elastic, () => props.variant, () => props.items],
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
    ><TabsList
      ref="listRef"
      :class="['ui-tabs-list', edgeFade && 'ui-scroll-x']"
      :data-edge-fade="edgeFade ? 'true' : undefined"
      :style="fadeSize ? { '--ui-tabs-fade-size': fadeSize } : undefined"
      :aria-label="label"
      ><TabsTrigger
        v-for="item in items"
        :key="item.value"
        class="ui-tab"
        :value="item.value"
        :disabled="item.disabled"
        >{{ item.label }}</TabsTrigger
      ><span
        v-if="elastic && variant === 'line'"
        class="ui-tabs-indicator"
        aria-hidden="true"
    /></TabsList
    ><template v-if="!hidePanels"
      ><TabsContent
        v-for="item in items"
        :key="item.value"
        :value="item.value"
        class="ui-tab-content"
        ><slot :name="item.value" :value="item.value"
          ><slot :value="item.value" /></slot></TabsContent
    ></template
  ></TabsRoot>
</template>
