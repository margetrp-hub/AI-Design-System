<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import {
  mountGyroResonator,
  type OpticalSimpleHandle,
} from "@ai-design-system/effects";

const props = withDefaults(
  defineProps<{
    paused?: boolean;
    label?: string;
  }>(),
  { paused: false, label: "3D 陀螺光学谐振仪" },
);

const host = ref<HTMLElement>();
let handle: OpticalSimpleHandle | undefined;

onMounted(() => {
  handle = mountGyroResonator(host.value!, { paused: props.paused });
});

watch(
  () => ({ paused: props.paused }),
  (next) => handle?.update(next),
);

onBeforeUnmount(() => handle?.destroy());
</script>

<template>
  <div
    ref="host"
    class="ui-optical-stage ui-gyro-resonator"
    role="img"
    :aria-label="label"
  />
</template>
