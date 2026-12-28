<script setup lang="ts">
/**
 * 分段控件：无灰底衬、选中白浮起、滑动指示器（双弹簧 FLIP）。
 * 亦可直接用 `<UiTabs variant="segment" />` 获得同一质感。
 */
import { computed } from "vue";
import UiTabs from "../navigation/UiTabs.vue";
import type { UiTab } from "../core/types";

export interface UiSegmentedOption {
  value: string | number;
  label: string;
  disabled?: boolean;
  badge?: string | number;
}

const model = defineModel<string | number>({ default: "" });

const props = withDefaults(
  defineProps<{
    options: ReadonlyArray<UiSegmentedOption>;
    label?: string;
    size?: "sm" | "md";
    block?: boolean | "responsive";
    disabled?: boolean;
  }>(),
  { label: "分段选择", size: "md" },
);

const tabItems = computed<UiTab[]>(() =>
  props.options.map((opt) => ({
    value: String(opt.value),
    label: opt.label,
    disabled: props.disabled || opt.disabled,
    badge: opt.badge,
  })),
);

const tabsModel = computed<string>({
  get: () =>
    model.value === undefined || model.value === null ? "" : String(model.value),
  set: (val) => {
    const matched = props.options.find((opt) => String(opt.value) === val);
    model.value = matched ? matched.value : val;
  },
});
</script>

<template>
  <UiTabs
    v-model="tabsModel"
    variant="segment"
    :items="tabItems"
    :label="label"
    :size="size"
    :block="block"
    hide-panels
  />
</template>
