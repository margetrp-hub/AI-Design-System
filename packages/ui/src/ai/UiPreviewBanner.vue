<script setup lang="ts">
import { onBeforeUnmount, onMounted, watch } from "vue";

const props = withDefaults(
  defineProps<{
    active?: boolean;
    label?: string;
    subject: string;
    badge?: string;
    sticky?: boolean;
    tone?: "accent" | "surface" | "warning";
    primaryLabel?: string;
    secondaryLabel?: string;
    exitLabel?: string;
    escapeToExit?: boolean;
    ariaLabel?: string;
  }>(),
  {
    active: true,
    label: "正在实时试穿",
    sticky: true,
    tone: "accent",
    exitLabel: "退出预览",
    escapeToExit: true,
    ariaLabel: "实时预览确认条",
  },
);

const emit = defineEmits<{
  primary: [];
  secondary: [];
  exit: [];
}>();

function handleKeydown(event: KeyboardEvent) {
  if (props.active && props.escapeToExit && event.key === "Escape") {
    emit("exit");
  }
}

let listening = false;
function syncListener() {
  if (typeof window === "undefined") return;
  const shouldListen = props.active && props.escapeToExit;
  if (shouldListen && !listening) {
    window.addEventListener("keydown", handleKeydown);
    listening = true;
  } else if (!shouldListen && listening) {
    window.removeEventListener("keydown", handleKeydown);
    listening = false;
  }
}

onMounted(syncListener);
watch(() => [props.active, props.escapeToExit], syncListener);
onBeforeUnmount(() => {
  if (typeof window !== "undefined" && listening) {
    window.removeEventListener("keydown", handleKeydown);
    listening = false;
  }
});
</script>

<template>
  <aside
    v-if="active"
    class="ui-preview-banner"
    role="status"
    aria-live="polite"
    :aria-label="ariaLabel"
    :data-sticky="sticky ? 'true' : undefined"
    :data-tone="tone"
  >
    <div class="ui-preview-banner-info">
      <span class="ui-preview-banner-dot" aria-hidden="true" />
      <span>{{ label }}</span>
      <strong class="ui-preview-banner-subject">{{ subject }}</strong>
      <span v-if="badge" class="ui-preview-banner-badge">{{ badge }}</span>
    </div>
    <div class="ui-preview-banner-actions">
      <slot name="actions" />
      <button
        v-if="secondaryLabel"
        type="button"
        class="ui-preview-banner-btn"
        @click="emit('secondary')"
      >
        {{ secondaryLabel }}
      </button>
      <button
        v-if="primaryLabel"
        type="button"
        class="ui-preview-banner-btn"
        data-primary="true"
        @click="emit('primary')"
      >
        {{ primaryLabel }}
      </button>
      <button
        type="button"
        class="ui-preview-banner-btn"
        @click="emit('exit')"
      >
        <span>{{ exitLabel }}</span>
        <kbd v-if="escapeToExit" class="ui-preview-banner-kbd">Esc</kbd>
      </button>
    </div>
  </aside>
</template>
