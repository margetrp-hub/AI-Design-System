<script setup lang="ts">
/**
 * @deprecated 推荐直接使用 `<UiTabs variant="segment" />`，本组件作为兼容薄壳保留。
 */
import { computed } from "vue";
import UiTabs from "../navigation/UiTabs.vue";
import type { UiOption, UiTab } from "../core/types";

const model = defineModel<string | number>({ default: "" });

const props = withDefaults(
  defineProps<{
    options: ReadonlyArray<UiOption>;
    label?: string;
  }>(),
  { label: "分段选择" },
);

const tabItems = computed<UiTab[]>(() =>
  props.options.map((opt) => ({
    value: String(opt.value),
    label: opt.label,
    disabled: opt.disabled,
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
  <!-- @deprecated 推荐直接使用 <UiTabs variant="segment" /> -->
  <UiTabs
    v-model="tabsModel"
    variant="segment"
    :items="tabItems"
    :label="label"
    :elastic="false"
    :edge-fade="false"
    hide-panels
  />
</template>
