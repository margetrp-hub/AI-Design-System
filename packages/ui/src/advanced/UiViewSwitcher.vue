<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { trackDualSpringIndicator } from "@ai-design-system/effects";

export interface ViewOption {
  id: string;
  label: string;
  badge?: string | number;
  disabled?: boolean;
}

const model = defineModel<string>({ default: "" });

const props = withDefaults(
  defineProps<{
    views: ReadonlyArray<ViewOption>;
    label?: string;
    size?: "sm" | "md";
    block?: boolean;
  }>(),
  { label: "视图切换", size: "md" },
);

const tabbableId = computed(
  () =>
    props.views.find((view) => view.id === model.value && !view.disabled)?.id ??
    props.views.find((view) => !view.disabled)?.id,
);
const hostRef = ref<HTMLElement | null>(null);
let stopIndicator: (() => void) | undefined;
function syncIndicator() {
  stopIndicator?.();
  stopIndicator = hostRef.value
    ? trackDualSpringIndicator(hostRef.value, {
        selector: '[aria-pressed="true"]',
      })
    : undefined;
}
onMounted(() => void nextTick(syncIndicator));
watch(
  () => [props.views, props.block, props.size],
  () => void nextTick(syncIndicator),
  { flush: "post" },
);
onBeforeUnmount(() => stopIndicator?.());

function onKeydown(event: KeyboardEvent) {
  if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
  const enabled = props.views.filter((view) => !view.disabled);
  if (!enabled.length) return;
  event.preventDefault();
  const current = enabled.findIndex((view) => view.id === model.value);
  const next =
    event.key === "Home"
      ? enabled[0]
      : event.key === "End"
        ? enabled[enabled.length - 1]
        : enabled[
            (current + (event.key === "ArrowRight" ? 1 : -1) + enabled.length) %
              enabled.length
          ];
  model.value = next.id;
  void nextTick(() => {
    hostRef.value
      ?.querySelector<HTMLElement>('[aria-pressed="true"]')
      ?.focus();
  });
}
</script>

<template>
  <div
    ref="hostRef"
    class="ui-view-switcher"
    role="group"
    :aria-label="label"
    :data-size="size"
    :data-block="block ? 'true' : undefined"
    @keydown="onKeydown"
  >
    <button
      v-for="item in views"
      :key="item.id"
      type="button"
      class="ui-seg-btn"
      :aria-pressed="model === item.id"
      :disabled="item.disabled"
      :tabindex="tabbableId === item.id ? 0 : -1"
      @click="model = item.id"
    >
      {{ item.label }}
      <span v-if="item.badge !== undefined" class="ui-tab-badge">{{
        item.badge
      }}</span>
    </button>
    <span class="ui-seg-indicator" aria-hidden="true" />
  </div>
</template>
