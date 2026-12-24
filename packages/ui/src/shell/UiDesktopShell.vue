<script setup lang="ts">
import type {
  DesktopLayoutMode,
  DesktopMotionMode,
  DesktopSurfaceTone,
} from "@ai-design-system/tokens/desktop-shell";
import UiPaneResizer from "./UiPaneResizer.vue";

const leftWidth = defineModel<number>("leftWidth", { default: 236 });
const rightWidth = defineModel<number>("rightWidth", { default: 320 });

withDefaults(
  defineProps<{
    layout?: DesktopLayoutMode;
    motion?: DesktopMotionMode;
    surface?: DesktopSurfaceTone;
    label?: string;
    leftCollapsed?: boolean;
    rightCollapsed?: boolean;
    resizable?: boolean;
    defaultLeftWidth?: number;
    minLeftWidth?: number;
    maxLeftWidth?: number;
    defaultRightWidth?: number;
    minRightWidth?: number;
    maxRightWidth?: number;
  }>(),
  {
    layout: "islands",
    motion: "system",
    surface: "cool-neutral",
    label: "桌面工作台",
    leftCollapsed: false,
    rightCollapsed: false,
    resizable: false,
    defaultLeftWidth: 236,
    minLeftWidth: 188,
    maxLeftWidth: 420,
    defaultRightWidth: 320,
    minRightWidth: 260,
    maxRightWidth: 620,
  },
);
</script>

<template>
  <section
    class="ui-desktop-shell"
    :data-ui-desktop-layout="layout"
    :data-ui-motion="motion"
    :data-ui-desktop-surface="surface"
    :data-left-collapsed="leftCollapsed ? 'true' : undefined"
    :data-right-collapsed="rightCollapsed ? 'true' : undefined"
    :aria-label="label"
  >
    <header v-if="$slots.topbar" class="ui-desktop-topbar">
      <slot name="topbar" />
    </header>
    <div class="ui-desktop-body">
      <nav v-if="$slots.rail" class="ui-desktop-rail" aria-label="主导航栏">
        <slot name="rail" />
      </nav>
      <aside
        v-if="$slots.sidebar && !leftCollapsed"
        class="ui-desktop-sidebar"
        aria-label="侧栏"
        :style="resizable ? { '--ui-desk-sidebar-w': `${leftWidth}px`, width: `${leftWidth}px` } : undefined"
      >
        <slot name="sidebar" />
      </aside>
      <UiPaneResizer
        v-if="resizable && $slots.sidebar && !leftCollapsed"
        side="left"
        v-model:width="leftWidth"
        :min-width="minLeftWidth"
        :max-width="maxLeftWidth"
        :default-width="defaultLeftWidth"
      />
      <section v-if="$slots.list" class="ui-desktop-list" aria-label="会话或列表">
        <slot name="list" />
      </section>
      <main class="ui-desktop-main">
        <slot />
      </main>
      <UiPaneResizer
        v-if="resizable && $slots.inspector && !rightCollapsed"
        side="right"
        v-model:width="rightWidth"
        :min-width="minRightWidth"
        :max-width="maxRightWidth"
        :default-width="defaultRightWidth"
      />
      <aside
        v-if="$slots.inspector && !rightCollapsed"
        class="ui-desktop-inspector"
        aria-label="检查器"
        :style="resizable ? { width: `${rightWidth}px` } : undefined"
      >
        <slot name="inspector" />
      </aside>
    </div>
  </section>
</template>
