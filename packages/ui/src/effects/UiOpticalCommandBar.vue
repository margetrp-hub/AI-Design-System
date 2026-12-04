<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import {
  mountOpticalCommandBar,
  type OpticalCommandBarHandle,
  type OpticalCommandItem,
} from "@ai-design-system/effects";

const props = withDefaults(
  defineProps<{
    commands?: OpticalCommandItem[];
    paused?: boolean;
    label?: string;
  }>(),
  { paused: false, label: "光学扫光命令栏" },
);

const emit = defineEmits<{ command: [index: number, item: OpticalCommandItem] }>();
const host = ref<HTMLElement>();
let handle: OpticalCommandBarHandle | undefined;

onMounted(() => {
  handle = mountOpticalCommandBar(host.value!, {
    commands: props.commands,
    paused: props.paused,
    onCommand: (index, item) => emit("command", index, item),
  });
});

watch(
  () => ({ commands: props.commands, paused: props.paused }),
  (next) => handle?.update(next),
);

onBeforeUnmount(() => handle?.destroy());
defineExpose({ nextBeat: () => handle?.nextBeat() });
</script>

<template>
  <div
    ref="host"
    class="ui-optical-stage ui-optical-command-bar"
    role="region"
    :aria-label="label"
  />
</template>
