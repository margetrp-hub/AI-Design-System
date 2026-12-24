<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";

export interface SidePanelOverviewItem {
  id: string;
  label: string;
  badge?: string | number;
  deltaAdd?: number;
  deltaRemove?: number;
  active?: boolean;
  hasSubmenu?: boolean;
}

export interface SidePanelOverviewStat {
  id: string;
  label: string;
  count: string | number;
}

withDefaults(
  defineProps<{
    title?: string;
    panelOpen: boolean;
    toggleLabel?: string;
    toggleShortcut?: string;
    overviewLabel?: string;
    items: ReadonlyArray<SidePanelOverviewItem>;
    stats?: ReadonlyArray<SidePanelOverviewStat>;
    showMore?: boolean;
  }>(),
  {
    title: "概览",
    toggleLabel: "切换侧边面板",
    toggleShortcut: "Ctrl+Shift+B",
    overviewLabel: "打开面板概览",
    stats: () => [],
    showMore: false,
  },
);

const emit = defineEmits<{
  togglePanel: [];
  select: [id: string];
  more: [];
}>();

const menuOpen = ref(false);
const wrapRef = ref<HTMLElement | null>(null);

function onPointerDown(ev: PointerEvent) {
  if (!menuOpen.value) return;
  if (wrapRef.value && !wrapRef.value.contains(ev.target as Node)) {
    menuOpen.value = false;
  }
}

function onKeyDown(ev: KeyboardEvent) {
  if (menuOpen.value && ev.key === "Escape") {
    ev.stopPropagation();
    menuOpen.value = false;
  }
}

onMounted(() => {
  window.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("keydown", onKeyDown);
});

onBeforeUnmount(() => {
  window.removeEventListener("pointerdown", onPointerDown);
  window.removeEventListener("keydown", onKeyDown);
});

function pick(id: string) {
  menuOpen.value = false;
  emit("select", id);
}
</script>

<template>
  <div ref="wrapRef" class="ui-sidepanel-overview">
    <button
      type="button"
      class="ui-sidepanel-icon-btn"
      :data-active="menuOpen ? 'true' : undefined"
      :aria-label="overviewLabel"
      aria-haspopup="menu"
      :aria-expanded="menuOpen"
      :title="overviewLabel"
      @click="menuOpen = !menuOpen"
    >
      <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <rect x="2" y="2.5" width="12" height="11" rx="2" stroke="currentColor" stroke-width="1.45" />
        <path d="M5 6h6M5 9h6M5 11.5h3.5" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" />
      </svg>
    </button>

    <button
      type="button"
      class="ui-sidepanel-icon-btn is-toggle"
      :data-active="panelOpen ? 'true' : undefined"
      :aria-label="toggleLabel"
      :aria-pressed="panelOpen"
      :title="toggleShortcut ? `${toggleLabel} ${toggleShortcut}` : toggleLabel"
      @click="emit('togglePanel')"
    >
      <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <rect x="2" y="2.5" width="12" height="11" rx="2" stroke="currentColor" stroke-width="1.45" />
        <rect
          x="9.5"
          y="3.2"
          width="3.8"
          height="9.6"
          rx="1"
          fill="currentColor"
          :fill-opacity="panelOpen ? 0.92 : 0.28"
        />
        <path d="M9.5 2.5v11" stroke="currentColor" stroke-width="1.3" />
      </svg>
    </button>

    <div v-if="menuOpen" class="ui-sidepanel-popover" role="menu" :aria-label="title">
      <div class="ui-sidepanel-popover-head">
        <span>{{ title }}</span>
        <button
          v-if="showMore"
          type="button"
          class="ui-sidepanel-more-btn"
          aria-label="更多操作"
          @click="menuOpen = false; emit('more')"
        >
          ⋮
        </button>
      </div>

      <div class="ui-sidepanel-popover-list">
        <button
          v-for="item in items"
          :key="item.id"
          type="button"
          role="menuitem"
          class="ui-sidepanel-popover-item"
          :data-active="item.active ? 'true' : undefined"
          @click="pick(item.id)"
        >
          <span class="ui-sidepanel-popover-item-main">
            <span>{{ item.label }}</span>
            <span v-if="item.deltaAdd !== undefined || item.deltaRemove !== undefined" class="ui-sidepanel-delta">
              <em v-if="item.deltaAdd !== undefined" class="is-add">+{{ item.deltaAdd }}</em>
              <em v-if="item.deltaRemove !== undefined" class="is-del">-{{ item.deltaRemove }}</em>
            </span>
          </span>
          <span v-if="item.badge !== undefined" class="ui-sidepanel-count">{{ item.badge }}</span>
          <span v-else-if="item.hasSubmenu" class="ui-sidepanel-caret" aria-hidden="true">›</span>
        </button>
      </div>

      <div v-if="stats.length" class="ui-sidepanel-popover-stats">
        <button
          v-for="st in stats"
          :key="st.id"
          type="button"
          role="menuitem"
          class="ui-sidepanel-stat-row"
          @click="pick(st.id)"
        >
          <span>{{ st.label }}</span>
          <span class="ui-sidepanel-count">{{ st.count }}</span>
        </button>
      </div>

      <div v-if="$slots.footer" class="ui-sidepanel-popover-foot">
        <slot name="footer" />
      </div>
    </div>
  </div>
</template>
