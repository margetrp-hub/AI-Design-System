<script setup lang="ts">
import { onBeforeUnmount, ref } from "vue";

const checked = defineModel<boolean>({ default: false });

const props = withDefaults(
  defineProps<{
    label?: string;
    cordLength?: number;
    disabled?: boolean;
  }>(),
  {
    label: "拉绳开关",
    cordLength: 36,
    disabled: false,
  },
);

const pulling = ref(false);
let releaseTimer: ReturnType<typeof setTimeout> | null = null;

function toggleCord() {
  if (props.disabled) return;
  pulling.value = true;
  if (releaseTimer) clearTimeout(releaseTimer);
  releaseTimer = setTimeout(() => {
    pulling.value = false;
    releaseTimer = null;
  }, 240);
  checked.value = !checked.value;
}

onBeforeUnmount(() => {
  if (releaseTimer) clearTimeout(releaseTimer);
});
</script>

<template>
  <button
    type="button"
    class="ui-pull-cord"
    role="switch"
    :aria-checked="checked"
    :aria-label="label"
    :disabled="disabled"
    :data-checked="checked ? 'true' : undefined"
    :data-pulling="pulling ? 'true' : undefined"
    :style="{ '--ui-cord-len': `${Math.max(20, Math.min(72, cordLength))}px` }"
    @click="toggleCord"
  >
    <span class="ui-pull-cord-rig" aria-hidden="true">
      <span class="ui-pull-cord-anchor" />
      <span class="ui-pull-cord-line" />
      <span class="ui-pull-cord-knob" />
    </span>
    <span class="ui-pull-cord-meta">
      <span class="ui-pull-cord-label">{{ label }}</span>
      <span class="ui-pull-cord-state">{{ checked ? "已开启" : "已关闭" }}</span>
    </span>
  </button>
</template>
