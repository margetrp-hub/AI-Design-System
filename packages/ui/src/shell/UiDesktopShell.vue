<script setup lang="ts">
import type {
  DesktopLayoutMode,
  DesktopMotionMode,
  DesktopSurfaceTone,
} from "@ai-design-system/tokens/desktop-shell";

withDefaults(
  defineProps<{
    layout?: DesktopLayoutMode;
    motion?: DesktopMotionMode;
    surface?: DesktopSurfaceTone;
    label?: string;
  }>(),
  {
    layout: "islands",
    motion: "system",
    surface: "cool-neutral",
    label: "桌面工作台",
  },
);
</script>

<template>
  <section
    class="ui-desktop-shell"
    :data-ui-desktop-layout="layout"
    :data-ui-motion="motion"
    :data-ui-desktop-surface="surface"
    :aria-label="label"
  >
    <header v-if="$slots.topbar" class="ui-desktop-topbar">
      <slot name="topbar" />
    </header>
    <div class="ui-desktop-body">
      <nav v-if="$slots.rail" class="ui-desktop-rail" aria-label="主导航栏">
        <slot name="rail" />
      </nav>
      <aside v-if="$slots.sidebar" class="ui-desktop-sidebar" aria-label="侧栏">
        <slot name="sidebar" />
      </aside>
      <section v-if="$slots.list" class="ui-desktop-list" aria-label="会话或列表">
        <slot name="list" />
      </section>
      <main class="ui-desktop-main">
        <slot />
      </main>
      <aside v-if="$slots.inspector" class="ui-desktop-inspector" aria-label="检查器">
        <slot name="inspector" />
      </aside>
    </div>
  </section>
</template>
