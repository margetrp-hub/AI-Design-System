<script setup lang="ts">
withDefaults(
  defineProps<{
    collapsed?: boolean;
    label?: string;
    sidebarWidth?: number;
  }>(),
  {
    collapsed: false,
    label: "应用外壳",
    sidebarWidth: 248,
  },
);

defineSlots<{
  sidebar?: () => unknown;
  topbar?: () => unknown;
  bottomNav?: () => unknown;
  default?: () => unknown;
}>();
</script>

<template>
  <div
    class="ui-app-shell"
    role="group"
    :aria-label="label"
    :data-collapsed="collapsed ? 'true' : undefined"
    :style="{ '--ui-app-sidebar-w': `${sidebarWidth}px` }"
  >
    <a class="ui-skip-link" href="#ui-app-main">跳到主内容</a>
    <aside class="ui-app-shell-sidebar" aria-label="侧栏">
      <slot name="sidebar" />
    </aside>
    <div class="ui-app-shell-body">
      <header v-if="$slots.topbar" class="ui-app-shell-topbar">
        <slot name="topbar" />
      </header>
      <main id="ui-app-main" class="ui-app-shell-main" tabindex="-1">
        <slot />
      </main>
      <nav
        v-if="$slots.bottomNav"
        class="ui-app-shell-bottomnav"
        aria-label="底部导航"
      >
        <slot name="bottomNav" />
      </nav>
    </div>
  </div>
</template>
