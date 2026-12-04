<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import {
  mountOrbitalMagnifier,
  type OpticalSimpleHandle,
} from "@ai-design-system/effects";

const props = withDefaults(
  defineProps<{
    title?: string;
    paused?: boolean;
    label?: string;
  }>(),
  { title: "Optics", paused: false, label: "轨道光学放大镜" },
);

const host = ref<HTMLElement>();
let handle: OpticalSimpleHandle | undefined;

onMounted(() => {
  handle = mountOrbitalMagnifier(host.value!, {
    title: props.title,
    paused: props.paused,
  });
});

watch(
  () => ({ title: props.title, paused: props.paused }),
  (next) => handle?.update(next),
);

onBeforeUnmount(() => handle?.destroy());
</script>

<template>
  <div
    ref="host"
    class="ui-optical-stage ui-orbital-magnifier"
    role="img"
    :aria-label="label"
  />
</template>
