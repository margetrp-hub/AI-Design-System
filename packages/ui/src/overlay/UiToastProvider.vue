<script setup lang="ts">
import { computed, onBeforeUnmount, provide, ref, watch } from "vue";
import {
  ToastProvider,
  ToastRoot,
  ToastTitle,
  ToastDescription,
  ToastClose,
  ToastViewport,
} from "reka-ui";
import { isUndoHotkeyEvent } from "@ai-design-system/effects";
import { portalThemeProps, useUiTheme } from "../core/theme";
import {
  resolveToastAction,
  toastKey,
  type ToastAction,
  type ToastApi,
  type ToastOptions,
} from "../core/toast";

const props = withDefaults(
  defineProps<{ duration?: number; label?: string }>(),
  {
    duration: 5000,
    label: "通知",
  },
);

interface InternalToastItem extends ToastOptions {
  id: string;
  ttl: number;
  resolvedAction?: ToastAction;
  hasProgress: boolean;
  paused: boolean;
}

const theme = useUiTheme();
const attrs = computed(() => portalThemeProps(theme?.value, "ui-portal"));
const items = ref<InternalToastItem[]>([]);
let sequence = 0;

function dismiss(id: string) {
  items.value = items.value.filter((item) => item.id !== id);
}

function undoLast(): boolean {
  for (let i = items.value.length - 1; i >= 0; i--) {
    const entry = items.value[i];
    if (entry.resolvedAction) {
      const fn = entry.resolvedAction.onClick;
      dismiss(entry.id);
      fn();
      return true;
    }
  }
  return false;
}

const api: ToastApi = {
  notify(options) {
    const id = "toast-" + ++sequence;
    const ttl = options.duration ?? props.duration;
    const resolvedAction = resolveToastAction(options);
    const hasProgress =
      (options.showProgress ?? Boolean(resolvedAction)) &&
      ttl > 0 &&
      Number.isFinite(ttl);
    items.value.push({
      ...options,
      id,
      ttl,
      resolvedAction,
      hasProgress,
      paused: false,
    });
    return id;
  },
  dismiss,
  clear() {
    items.value = [];
  },
  undoLast,
};

const latestUndoId = computed(() => {
  for (let i = items.value.length - 1; i >= 0; i--) {
    if (items.value[i].resolvedAction) return items.value[i].id;
  }
  return null;
});

function onGlobalKeyDown(event: KeyboardEvent) {
  if (!latestUndoId.value || !isUndoHotkeyEvent(event)) return;
  if (undoLast()) {
    event.preventDefault();
    event.stopPropagation();
  }
}

let listening = false;
function syncKeyListener(shouldListen: boolean) {
  if (typeof window === "undefined" || shouldListen === listening) return;
  if (shouldListen) {
    window.addEventListener("keydown", onGlobalKeyDown);
    listening = true;
  } else {
    window.removeEventListener("keydown", onGlobalKeyDown);
    listening = false;
  }
}

watch(
  () => Boolean(latestUndoId.value),
  (hasUndo) => syncKeyListener(hasUndo),
  { immediate: true },
);

onBeforeUnmount(() => syncKeyListener(false));

provide(toastKey, api);
defineExpose(api);
</script>
<template>
  <ToastProvider :duration="duration" :label="label" swipe-direction="right">
    <slot
      :notify="api.notify"
      :dismiss="api.dismiss"
      :clear="api.clear"
      :undo-last="undoLast"
    />
    <Teleport to="body">
      <div v-bind="attrs">
        <ToastRoot
          v-for="item in items"
          :key="item.id"
          class="ui-toast"
          :data-tone="item.tone || 'neutral'"
          :data-paused="item.paused ? 'true' : undefined"
          :duration="item.ttl"
          :style="item.hasProgress ? { '--ui-toast-ttl': `${item.ttl}ms` } : undefined"
          @pause="item.paused = true"
          @resume="item.paused = false"
          @update:open="
            (open) => {
              if (!open) api.dismiss(item.id);
            }
          "
        >
          <div class="ui-toast-body">
            <ToastTitle class="ui-toast-title">{{ item.title }}</ToastTitle>
            <ToastDescription
              v-if="item.description"
              class="ui-toast-description"
            >
              {{ item.description }}
            </ToastDescription>
          </div>
          <div class="ui-toast-controls">
            <button
              v-if="item.resolvedAction"
              type="button"
              class="ui-toast-action"
              :aria-label="item.resolvedAction.label"
              :aria-keyshortcuts="item.id === latestUndoId ? 'Control+Z Meta+Z' : undefined"
              @click="
                () => {
                  const fn = item.resolvedAction?.onClick;
                  api.dismiss(item.id);
                  fn?.();
                }
              "
            >
              <span>{{ item.resolvedAction.label }}</span>
              <kbd
                v-if="item.resolvedAction.shortcut"
                class="ui-kbd"
                aria-hidden="true"
              >{{ item.resolvedAction.shortcut }}</kbd>
            </button>
            <ToastClose class="ui-toast-close" aria-label="关闭通知">
              ×
            </ToastClose>
          </div>
          <span
            v-if="item.hasProgress"
            class="ui-toast-progress"
            aria-hidden="true"
          />
        </ToastRoot>
        <ToastViewport
          class="ui-toast-viewport"
          :label="label + ' ({hotkey})'"
        />
      </div>
    </Teleport>
  </ToastProvider>
</template>
