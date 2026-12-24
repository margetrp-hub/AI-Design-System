<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, watch } from "vue";
import {
  mountBackdrop,
  type BackdropKind,
  type EffectHandle,
  type EffectState,
} from "@ai-design-system/effects";
// Token exception: default backdrop tint is an artistic effect parameter
// (mirrors the mountBackdrop default in @ai-design-system/effects); the
// shader parses hex, so it cannot default to var(--ui-*).
const props = withDefaults(
  defineProps<{
    kind?: BackdropKind;
    paused?: boolean;
    intensity?: number;
    speed?: number;
    color?: string;
    progress?: number;
    retryKey?: number;
  }>(),
  { kind: "rays", paused: false, intensity: 1, speed: 1, color: "#579eff" },
);
const emit = defineEmits<{ state: [state: EffectState] }>();
const host = ref<HTMLElement>();
let effect: EffectHandle | undefined;
onMounted(() => {
  effect = mountBackdrop(host.value!, {
    kind: props.kind,
    paused: props.paused,
    intensity: props.intensity,
    speed: props.speed,
    color: props.color,
    progress: props.progress,
    onState: (value) => emit("state", value),
  });
});
watch(
  () => ({
    kind: props.kind,
    paused: props.paused,
    intensity: props.intensity,
    speed: props.speed,
    color: props.color,
    progress: props.progress,
  }),
  (value) => effect?.update(value),
);
watch(
  () => props.retryKey,
  (next, prev) => {
    if (next !== undefined && next !== prev) effect?.retry();
  },
);
onBeforeUnmount(() => effect?.destroy());
defineExpose({ retry: () => effect?.retry() });
</script>
<template>
  <div ref="host" class="ui-backdrop" :data-kind="kind" aria-hidden="true" />
</template>
