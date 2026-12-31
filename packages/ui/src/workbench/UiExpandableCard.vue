<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from "vue";
import UiButton from "../primitives/UiButton.vue";

const expanded = defineModel<boolean>("expanded", { default: false });

const props = withDefaults(
  defineProps<{
    title: string;
    subtitle?: string;
    mode?: "overlay" | "inline";
    expandLabel?: string;
    collapseLabel?: string;
  }>(),
  {
    mode: "overlay",
    expandLabel: "展开详情",
    collapseLabel: "收起",
  },
);

const triggerRef = ref<HTMLElement | null>(null);

function toggle() {
  expanded.value = !expanded.value;
}

function collapse() {
  if (!expanded.value) return;
  expanded.value = false;
  nextTick(() => {
    const btn = triggerRef.value?.querySelector<HTMLElement>("button");
    btn?.focus();
  });
}

function onKeydown(event: KeyboardEvent) {
  if (expanded.value && event.key === "Escape") {
    event.preventDefault();
    collapse();
  }
}

watch(
  expanded,
  (isOpen) => {
    if (typeof document === "undefined") return;
    document.removeEventListener("keydown", onKeydown);
    if (isOpen) document.addEventListener("keydown", onKeydown);
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  if (typeof document !== "undefined") {
    document.removeEventListener("keydown", onKeydown);
  }
});
</script>

<template>
  <div
    v-if="expanded && mode === 'overlay'"
    class="ui-expand-card-backdrop"
    aria-hidden="true"
    @click="collapse"
  />
  <article
    class="ui-expand-card"
    :data-expanded="expanded ? 'true' : undefined"
    :data-mode="mode"
    :role="expanded && mode === 'overlay' ? 'dialog' : undefined"
    :aria-modal="expanded && mode === 'overlay' ? 'true' : undefined"
    :aria-label="title"
  >
    <header class="ui-expand-card-head">
      <div class="ui-expand-card-copy">
        <h3 class="ui-expand-card-title">{{ title }}</h3>
        <p v-if="subtitle" class="ui-expand-card-sub">{{ subtitle }}</p>
      </div>
      <div ref="triggerRef" class="ui-expand-card-actions">
        <slot name="actions" :expanded="expanded" />
        <UiButton
          size="sm"
          :variant="expanded ? 'secondary' : 'ghost'"
          :aria-expanded="expanded"
          @click="expanded ? collapse() : toggle()"
        >
          {{ expanded ? `${collapseLabel} · Esc` : expandLabel }}
        </UiButton>
      </div>
    </header>

    <div class="ui-expand-card-body">
      <slot :expanded="expanded" />
    </div>

    <div v-if="expanded && $slots.detail" class="ui-expand-card-detail">
      <slot name="detail" />
    </div>
  </article>
</template>
