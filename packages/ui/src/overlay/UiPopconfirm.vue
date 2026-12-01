<script setup lang="ts">
import { computed, useId } from "vue";
import {
  PopoverRoot,
  PopoverTrigger,
  PopoverPortal,
  PopoverContent,
} from "reka-ui";
import { portalThemeProps, useUiTheme } from "../core/theme";
import UiButton from "../primitives/UiButton.vue";

const open = defineModel<boolean>("open", { default: false });
const props = withDefaults(
  defineProps<{
    title: string;
    description?: string;
    confirmLabel?: string;
    cancelLabel?: string;
    tone?: "default" | "warning" | "danger";
    side?: "top" | "right" | "bottom" | "left";
    align?: "start" | "center" | "end";
    loading?: boolean;
    disabled?: boolean;
    closeOnConfirm?: boolean;
  }>(),
  {
    confirmLabel: "确认",
    cancelLabel: "取消",
    tone: "danger",
    side: "top",
    align: "center",
    loading: false,
    disabled: false,
    closeOnConfirm: true,
  },
);

const emit = defineEmits<{ confirm: []; cancel: [] }>();
const theme = useUiTheme();
const attrs = computed(() => portalThemeProps(theme?.value, "ui-popconfirm"));
const titleId = useId();
const descId = useId();

function onCancel() {
  emit("cancel");
  open.value = false;
}

function onConfirm() {
  if (props.disabled || props.loading) return;
  emit("confirm");
  if (props.closeOnConfirm) open.value = false;
}
</script>
<template>
  <PopoverRoot v-model:open="open">
    <PopoverTrigger as-child><slot name="trigger" /></PopoverTrigger>
    <PopoverPortal>
      <PopoverContent
        as-child
        :side="side"
        :align="align"
        :side-offset="8"
        :collision-padding="12"
      >
        <div
          v-bind="attrs"
          role="alertdialog"
          :data-tone="tone"
          :aria-labelledby="titleId"
          :aria-describedby="description ? descId : undefined"
        >
          <div class="ui-popconfirm-head">
            <span class="ui-popconfirm-icon" aria-hidden="true">{{
              tone === "default" ? "i" : "!"
            }}</span>
            <div class="ui-popconfirm-copy">
              <strong :id="titleId">{{ title }}</strong>
              <p v-if="description" :id="descId">{{ description }}</p>
              <slot />
            </div>
          </div>
          <div class="ui-popconfirm-actions">
            <UiButton
              size="sm"
              variant="secondary"
              :disabled="loading"
              @click="onCancel"
            >
              {{ cancelLabel }}
            </UiButton>
            <UiButton
              size="sm"
              :variant="tone === 'danger' ? 'danger' : 'primary'"
              :loading="loading"
              :disabled="disabled"
              @click="onConfirm"
            >
              {{ confirmLabel }}
            </UiButton>
          </div>
        </div>
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>
