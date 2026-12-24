<script setup lang="ts">
import { computed } from "vue";
import { useReducedMotion } from "../core/motion-preference";

export type UiThemeMode = "light" | "dark";

const model = defineModel<UiThemeMode>({ default: "light" });

const props = withDefaults(
  defineProps<{
    label?: string;
    viewTransition?: boolean;
  }>(),
  { viewTransition: true },
);

const reduced = useReducedMotion();
const isDark = computed(() => model.value === "dark");
const ariaLabel = computed(
  () => props.label ?? (isDark.value ? "切换到浅色模式" : "切换到深色模式"),
);

function toggle() {
  const next: UiThemeMode = isDark.value ? "light" : "dark";
  const doc = document as Document & {
    startViewTransition?: (callback: () => void) => unknown;
  };
  if (
    props.viewTransition &&
    !reduced.value &&
    typeof doc.startViewTransition === "function"
  ) {
    doc.startViewTransition(() => {
      model.value = next;
    });
  } else {
    model.value = next;
  }
}
</script>

<template>
  <button
    type="button"
    class="ui-theme-toggle"
    :data-mode="model"
    :aria-pressed="isDark"
    :aria-label="ariaLabel"
    @click="toggle"
  >
    <span class="ui-theme-toggle-icon" aria-hidden="true">
      <svg
        class="ui-theme-toggle-sun"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        focusable="false"
      >
        <circle cx="12" cy="12" r="4" />
        <path
          d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"
        />
      </svg>
      <svg
        class="ui-theme-toggle-moon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        focusable="false"
      >
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </svg>
    </span>
  </button>
</template>
