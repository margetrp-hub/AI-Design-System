<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import {
  mountLiquidGlassDock,
  type LiquidGlassDockHandle,
  type OpticalDockItem,
} from "@ai-design-system/effects";

const props = withDefaults(
  defineProps<{
    items?: OpticalDockItem[];
    activeIndex?: number;
    paused?: boolean;
    autoCycle?: boolean;
    label?: string;
  }>(),
  { paused: false, autoCycle: true, label: "液态玻璃悬浮 Dock" },
);

const emit = defineEmits<{ select: [index: number, item: OpticalDockItem] }>();
const host = ref<HTMLElement>();
let handle: LiquidGlassDockHandle | undefined;

onMounted(() => {
  handle = mountLiquidGlassDock(host.value!, {
    items: props.items,
    activeIndex: props.activeIndex,
    paused: props.paused,
    autoCycle: props.autoCycle,
    onSelect: (index, item) => emit("select", index, item),
  });
});

watch(
  () => ({
    items: props.items,
    activeIndex: props.activeIndex,
    paused: props.paused,
  }),
  (next) => handle?.update(next),
);

onBeforeUnmount(() => handle?.destroy());
defineExpose({ select: (index: number) => handle?.select(index) });
</script>

<template>
  <div
    ref="host"
    class="ui-optical-stage ui-liquid-glass-dock"
    role="region"
    :aria-label="label"
  />
</template>
