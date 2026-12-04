<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import {
  mountLiquidMorphButton,
  type LiquidMorphButtonHandle,
  type MorphButtonPhase,
} from "@ai-design-system/effects";

const props = withDefaults(
  defineProps<{
    phase?: MorphButtonPhase;
    progress?: number;
    paused?: boolean;
    label?: string;
  }>(),
  { paused: false, label: "液态玻璃变形胶囊按钮" },
);

const emit = defineEmits<{ phaseChange: [phase: MorphButtonPhase] }>();
const host = ref<HTMLElement>();
let handle: LiquidMorphButtonHandle | undefined;

onMounted(() => {
  handle = mountLiquidMorphButton(host.value!, {
    phase: props.phase,
    progress: props.progress,
    paused: props.paused,
    onPhaseChange: (phase) => emit("phaseChange", phase),
  });
});

watch(
  () => ({
    phase: props.phase,
    progress: props.progress,
    paused: props.paused,
  }),
  (next) => handle?.update(next),
);

onBeforeUnmount(() => handle?.destroy());
defineExpose({ trigger: () => handle?.trigger() });
</script>

<template>
  <div
    ref="host"
    class="ui-optical-stage ui-liquid-morph-button"
    role="button"
    tabindex="0"
    :aria-label="label"
  />
</template>
