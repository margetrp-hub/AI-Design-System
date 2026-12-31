<script setup lang="ts">
import { computed, onBeforeUnmount, watch } from "vue";
import UiDialog from "./UiDialog.vue";
import UiButton from "../primitives/UiButton.vue";

export interface DrawerPager {
  current: number;
  total: number;
  prevLabel?: string;
  nextLabel?: string;
  hasPrev?: boolean;
  hasNext?: boolean;
}

const open = defineModel<boolean>("open", { default: false });
const props = withDefaults(
  defineProps<{
    title: string;
    description?: string;
    side?: "right" | "bottom";
    preventClose?: boolean;
    returnFocus?: HTMLElement | null;
    pager?: DrawerPager;
  }>(),
  { side: "right" },
);
const emit = defineEmits<{ closeRequest: []; prev: []; next: [] }>();

const canPrev = computed(() =>
  props.pager
    ? (props.pager.hasPrev ?? props.pager.current > 1)
    : false,
);
const canNext = computed(() =>
  props.pager
    ? (props.pager.hasNext ?? props.pager.current < props.pager.total)
    : false,
);

function onKeydown(event: KeyboardEvent) {
  if (!open.value || !props.pager || event.isComposing) return;
  const target = event.target as HTMLElement | null;
  if (
    target &&
    (target.tagName === "INPUT" ||
      target.tagName === "TEXTAREA" ||
      target.tagName === "SELECT" ||
      target.isContentEditable)
  ) {
    return;
  }
  if ((event.key === "[" || (event.altKey && event.key === "ArrowUp")) && canPrev.value) {
    event.preventDefault();
    emit("prev");
  } else if ((event.key === "]" || (event.altKey && event.key === "ArrowDown")) && canNext.value) {
    event.preventDefault();
    emit("next");
  }
}

watch(
  open,
  (isOpen) => {
    if (typeof document === "undefined") return;
    document.removeEventListener("keydown", onKeydown);
    if (isOpen && props.pager) document.addEventListener("keydown", onKeydown);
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
  <UiDialog
    v-model:open="open"
    :title="title"
    :description="description"
    :placement="side"
    :prevent-close="preventClose"
    :return-focus="returnFocus"
    @close-request="emit('closeRequest')"
    ><template v-if="$slots.trigger" #trigger><slot name="trigger" /></template
    ><template v-if="pager || $slots.headerActions" #headerActions
      ><div v-if="pager" class="ui-drawer-pager" role="group" aria-label="记录切换">
        <UiButton
          size="sm"
          variant="ghost"
          :disabled="!canPrev"
          :aria-label="pager.prevLabel || '上一条'"
          @click="emit('prev')"
          >↑ {{ pager.prevLabel || "上一条" }}</UiButton
        >
        <span class="ui-drawer-pager-pos">{{ pager.current }} / {{ pager.total }}</span>
        <UiButton
          size="sm"
          variant="ghost"
          :disabled="!canNext"
          :aria-label="pager.nextLabel || '下一条'"
          @click="emit('next')"
          >{{ pager.nextLabel || "下一条" }} ↓</UiButton
        >
      </div>
      <slot name="headerActions" /></template
    ><slot /><template v-if="$slots.footer" #footer
      ><slot name="footer" /></template
  ></UiDialog>
</template>
