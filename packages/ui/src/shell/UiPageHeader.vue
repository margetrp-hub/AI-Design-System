<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import {
  observeScrollCollapse,
  observeSmartHeader,
  resolveHeaderContrast,
} from "@ai-design-system/effects";

const props = withDefaults(
  defineProps<{
    title: string;
    eyebrow?: string;
    description?: string;
    sticky?: boolean;
    frosted?: boolean;
    collapsible?: boolean;
    autoHide?: boolean;
    windowDrag?: boolean;
    collapseThreshold?: number;
    collapseProgress?: number;
    tintColor?: string;
    contrastThreshold?: number;
  }>(),
  {
    sticky: false,
    frosted: false,
    collapsible: false,
    autoHide: false,
    windowDrag: false,
    collapseThreshold: 96,
    contrastThreshold: 0.35,
  },
);

const headerRef = ref<HTMLElement | null>(null);
let stopCollapse: (() => void) | undefined;
let stopAutoHide: (() => void) | undefined;

const contrast = computed(() =>
  props.tintColor
    ? resolveHeaderContrast(props.tintColor, props.contrastThreshold)
    : null,
);

const clampedProgress = computed(() =>
  props.collapseProgress !== undefined && Number.isFinite(props.collapseProgress)
    ? Math.min(1, Math.max(0, props.collapseProgress))
    : undefined,
);

const headerStyle = computed(() => {
  const style: Record<string, string> = {};
  if (props.tintColor && contrast.value) {
    style["--ui-header-tint"] = props.tintColor;
    style["--ui-header-fg"] = contrast.value.foreground;
    style["--ui-header-muted"] = contrast.value.muted;
    style["--ui-header-border"] = contrast.value.border;
  }
  if (clampedProgress.value !== undefined) {
    style["--ui-header-progress"] = clampedProgress.value.toFixed(3);
  }
  return Object.keys(style).length ? style : undefined;
});

const syncScrollObserver = () => {
  stopCollapse?.();
  stopCollapse = undefined;
  stopAutoHide?.();
  stopAutoHide = undefined;
  if (!headerRef.value) return;
  if (props.collapsible && clampedProgress.value === undefined) {
    stopCollapse = observeScrollCollapse(headerRef.value, {
      threshold: props.collapseThreshold,
    });
  }
  if (props.autoHide) {
    stopAutoHide = observeSmartHeader(headerRef.value);
  }
};

onMounted(syncScrollObserver);
watch(
  [
    () => props.collapsible,
    () => props.autoHide,
    () => props.collapseThreshold,
    clampedProgress,
  ],
  syncScrollObserver,
  { flush: "post" },
);
onBeforeUnmount(() => {
  stopCollapse?.();
  stopCollapse = undefined;
  stopAutoHide?.();
  stopAutoHide = undefined;
});
</script>

<template>
  <header
    ref="headerRef"
    :class="['ui-page-header', windowDrag && 'ui-window-drag']"
    :data-sticky="sticky || autoHide ? 'true' : undefined"
    :data-frosted="frosted ? 'true' : undefined"
    :data-collapsible="collapsible ? 'true' : undefined"
    :data-window-drag="windowDrag ? 'true' : undefined"
    :data-collapsed="
      clampedProgress !== undefined
        ? clampedProgress >= 0.85
          ? 'true'
          : 'false'
        : undefined
    "
    :data-tinted="tintColor && contrast ? 'true' : undefined"
    :data-contrast="contrast?.tone"
    :style="headerStyle"
  >
    <div class="ui-page-header-meta">
      <small v-if="eyebrow" class="ui-page-header-eyebrow">
        {{ eyebrow }}
      </small>
      <h2 class="ui-page-header-title">{{ title }}</h2>
      <p v-if="description" class="ui-page-header-desc">
        {{ description }}
      </p>
    </div>
    <div
      v-if="$slots.filters || $slots.status"
      class="ui-page-header-row"
      :data-has-filters="$slots.filters ? 'true' : undefined"
    >
      <div v-if="$slots.filters" class="ui-page-header-filters">
        <slot name="filters" />
      </div>
      <div
        v-if="$slots.status || $slots.actions"
        class="ui-page-header-right"
        :data-has-status="$slots.status ? 'true' : undefined"
        :data-has-actions="$slots.actions ? 'true' : undefined"
      >
        <div v-if="$slots.status" class="ui-page-header-status" role="status">
          <slot name="status" />
        </div>
        <div v-if="$slots.actions" class="ui-page-header-actions ui-actions">
          <slot name="actions" />
        </div>
      </div>
    </div>
    <div v-else-if="$slots.actions" class="ui-actions">
      <slot name="actions" />
    </div>
  </header>
</template>
