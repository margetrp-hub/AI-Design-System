<script setup lang="ts">
import { computed } from "vue";
import { SUPPORTED_LOCALES, normalizeLocale, type LocaleOption, type UiLocale } from "@ai-design-system/tokens/i18n";
import { useUiLocale } from "../core/theme";

const props = withDefaults(
  defineProps<{
    modelValue?: UiLocale;
    locales?: ReadonlyArray<LocaleOption>;
    variant?: "segmented" | "select" | "pill";
    ariaLabel?: string;
  }>(),
  {
    locales: () => SUPPORTED_LOCALES,
    variant: "segmented",
  },
);

const emit = defineEmits<{
  (e: "update:modelValue", value: UiLocale): void;
}>();

const { locale, t } = useUiLocale();
const currentLocale = computed(() => normalizeLocale(props.modelValue ?? locale.value));
const resolvedLabel = computed(() => props.ariaLabel ?? t("locale.switcherLabel"));
</script>

<template>
  <select
    v-if="variant === 'select'"
    class="ui-select ui-locale-switcher-select"
    :value="currentLocale"
    :aria-label="resolvedLabel"
    @change="emit('update:modelValue', normalizeLocale(($event.target as HTMLSelectElement).value))"
  >
    <option v-for="item in locales" :key="item.code" :value="item.code">
      {{ item.nativeLabel }}
    </option>
  </select>

  <div
    v-else
    class="ui-locale-switcher"
    :data-variant="variant"
    role="group"
    :aria-label="resolvedLabel"
  >
    <button
      v-for="item in locales"
      :key="item.code"
      type="button"
      class="ui-locale-switcher-btn"
      :lang="item.code"
      :aria-pressed="currentLocale === item.code"
      @click="emit('update:modelValue', item.code)"
    >
      {{ variant === "pill" ? item.shortLabel : item.nativeLabel }}
    </button>
  </div>
</template>
