<script setup lang="ts">
withDefaults(
  defineProps<{
    mode?: "standalone" | "embedded" | "qa";
    title?: string;
    subtitle?: string;
    status?: "idle" | "thinking" | "streaming" | "error";
    sidebarOpen?: boolean;
    inspectorOpen?: boolean;
    label?: string;
  }>(),
  {
    mode: "standalone",
    status: "idle",
    sidebarOpen: true,
    inspectorOpen: true,
    label: "Agent 工作区",
  },
);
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
      <div class="ui-agent-stream" role="log" aria-live="polite">
        <slot />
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
