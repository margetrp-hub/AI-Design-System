<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import {
  mountMagneticVernier,
  type MagneticVernierHandle,
} from "@ai-design-system/effects";

const props = withDefaults(
  defineProps<{
    minMm?: number;
    maxMm?: number;
    valueMm?: number;
    paused?: boolean;
    label?: string;
  }>(),
  { minMm: 16, maxMm: 85, paused: false, label: "精密磁吸游标尺" },
);

const emit = defineEmits<{ change: [focalMm: number] }>();
const host = ref<HTMLElement>();
let handle: MagneticVernierHandle | undefined;

onMounted(() => {
  handle = mountMagneticVernier(host.value!, {
    minMm: props.minMm,
    maxMm: props.maxMm,
    valueMm: props.valueMm,
    paused: props.paused,
    onChange: (mm) => emit("change", mm),
  });
});

watch(
  () => ({ valueMm: props.valueMm, paused: props.paused }),
  (next) => handle?.update(next),
);

onBeforeUnmount(() => handle?.destroy());
defineExpose({ setFocalMm: (mm: number) => handle?.setFocalMm(mm) });
</script>

<template>
  <div
    ref="host"
    class="ui-optical-stage ui-magnetic-vernier"
    role="slider"
    :aria-label="label"
    :aria-valuemin="minMm"
    :aria-valuemax="maxMm"
    :aria-valuenow="valueMm"
  />
</template>
