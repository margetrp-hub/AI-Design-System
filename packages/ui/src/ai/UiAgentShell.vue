<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
const props = withDefaults(
  defineProps<{
    mode?: "standalone" | "embedded" | "qa";
    title?: string;
    subtitle?: string;
    status?: "idle" | "thinking" | "streaming" | "error";
    sidebarOpen?: boolean;
    inspectorOpen?: boolean;
    label?: string;
    autoFollow?: boolean;
  }>(),
  {
    mode: "standalone",
    status: "idle",
    sidebarOpen: true,
    inspectorOpen: true,
    label: "Agent 工作区",
    autoFollow: true,
  },
);
const streamEl = ref<HTMLElement | null>(null);
const pinnedToBottom = ref(true);
const showJump = ref(false);
let observer: MutationObserver | null = null;
let scrollRaf = 0;

function checkNearBottom(el: HTMLElement) {
  return el.scrollHeight - el.scrollTop - el.clientHeight <= 48;
}

function jumpToBottom() {
  const el = streamEl.value;
  if (!el) return;
  pinnedToBottom.value = true;
  showJump.value = false;
  el.scrollTop = el.scrollHeight;
}

function onStreamScroll() {
  if (scrollRaf) return;
  scrollRaf = requestAnimationFrame(() => {
    scrollRaf = 0;
    const el = streamEl.value;
    if (!el) return;
    const near = checkNearBottom(el);
    pinnedToBottom.value = near;
    showJump.value = props.autoFollow && !near && el.scrollHeight > el.clientHeight + 24;
  });
}

onMounted(() => {
  const el = streamEl.value;
  if (!el || typeof MutationObserver === "undefined") return;
  observer = new MutationObserver(() => {
    if (!props.autoFollow) return;
    if (pinnedToBottom.value) {
      el.scrollTop = el.scrollHeight;
      showJump.value = false;
    } else if (el.scrollHeight > el.clientHeight + 24) {
      showJump.value = true;
    }
  });
  observer.observe(el, { childList: true, subtree: true, characterData: true });
});

onBeforeUnmount(() => {
  observer?.disconnect();
  observer = null;
  if (scrollRaf) {
    cancelAnimationFrame(scrollRaf);
    scrollRaf = 0;
  }
});
</script>

<template>
  <section
    class="ui-agent-shell"
    :data-mode="mode"
    :data-status="status"
    :data-sidebar-open="sidebarOpen"
    :data-inspector-open="inspectorOpen"
    :aria-label="label || title"
  >
    <aside
      v-if="mode === 'standalone' && sidebarOpen && $slots.sidebar"
      class="ui-agent-sidebar"
      aria-label="会话与导航"
    >
      <slot name="sidebar" />
    </aside>
    <div class="ui-agent-main">
      <header v-if="title || subtitle || $slots.header" class="ui-agent-header">
        <div class="ui-agent-title-wrap">
          <h2 v-if="title" class="ui-agent-title">
            <span class="ui-agent-status-dot" aria-hidden="true" />
            <span>{{ title }}</span>
          </h2>
          <p v-if="subtitle" class="ui-agent-subtitle">{{ subtitle }}</p>
        </div>
        <div v-if="$slots.header" class="ui-agent-header-actions">
          <slot name="header" />
        </div>
      </header>
      <div class="ui-agent-stream-wrap">
        <div
          ref="streamEl"
          class="ui-agent-stream"
          role="log"
          aria-live="polite"
          @scroll.passive="onStreamScroll"
        >
          <slot />
        </div>
        <button
          v-if="showJump"
          type="button"
          class="ui-agent-jump-bottom"
          @click="jumpToBottom"
        >
          回到底部 ↓
        </button>
      </div>
      <div v-if="$slots.composer" class="ui-agent-composer">
        <slot name="composer" />
      </div>
    </div>
    <aside
      v-if="mode === 'standalone' && inspectorOpen && $slots.inspector"
      class="ui-agent-inspector"
      aria-label="人设与巡检信息"
    >
      <slot name="inspector" />
    </aside>
  </section>
</template>
