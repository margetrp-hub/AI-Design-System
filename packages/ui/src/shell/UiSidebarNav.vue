<script setup lang="ts">
import { useId } from "vue";
import type { SidebarVariant } from "@ai-design-system/tokens/appearance-presets";

export type SidebarIconMotion =
  | "swing"
  | "rise"
  | "twinkle"
  | "draw"
  | "bounce"
  | "wiggle"
  | "spin";

export type SidebarNavVariant = SidebarVariant;

export interface SidebarNavItem {
  id: string;
  label: string;
  badge?: string | number;
  icon?: string;
  iconMotion?: SidebarIconMotion;
}

const activeId = defineModel<string>("activeId", { default: "" });

withDefaults(
  defineProps<{
    items: ReadonlyArray<SidebarNavItem>;
    label?: string;
    collapsed?: boolean;
    variant?: SidebarNavVariant;
  }>(),
  { collapsed: false, variant: "classic" },
);

const uid = useId();
</script>

<template>
  <nav
    class="ui-sidebar-nav"
    :data-collapsed="collapsed ? 'true' : undefined"
    :data-variant="variant !== 'classic' ? variant : undefined"
    :aria-label="label || '侧边导航'"
  >
    <button
      v-for="item in items"
      :key="item.id"
      type="button"
      class="ui-sidebar-link"
      :data-active="activeId === item.id ? 'true' : undefined"
      :aria-current="activeId === item.id ? 'page' : undefined"
      :aria-label="collapsed ? item.label : undefined"
      :aria-describedby="collapsed ? `${uid}-${item.id}-tooltip` : undefined"
      @click="activeId = item.id"
    >
      <span
        v-if="item.icon"
        class="ui-sidebar-icon"
        :data-motion="item.iconMotion"
        aria-hidden="true"
        >{{ item.icon }}</span
      >
      <span class="ui-sidebar-label">{{ item.label }}</span>
      <span
        v-if="item.badge !== undefined"
        :key="item.badge"
        class="ui-badge"
        data-tone="neutral"
        data-pop="true"
        >{{ item.badge }}</span
      >
      <span
        v-if="collapsed"
        :id="`${uid}-${item.id}-tooltip`"
        class="ui-sidebar-tooltip"
        role="tooltip"
        >{{ item.label }}</span
      >
    </button>
  </nav>
</template>
