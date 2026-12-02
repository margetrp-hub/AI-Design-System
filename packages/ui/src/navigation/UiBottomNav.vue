<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";

export interface BottomNavItem {
  id: string;
  label: string;
  badge?: string | number | boolean;
  disabled?: boolean;
}

export interface BottomNavSecondaryItem {
  id: string;
  label: string;
  danger?: boolean;
  disabled?: boolean;
}

const model = defineModel<string>({ default: "" });

const props = withDefaults(
  defineProps<{
    items: ReadonlyArray<BottomNavItem>;
    variant?: "minimal" | "floating" | "grouped" | "indicator" | "expandable";
    primaryActionLabel?: string;
    secondaryItems?: ReadonlyArray<BottomNavSecondaryItem>;
    label?: string;
  }>(),
  {
    variant: "indicator",
    secondaryItems: () => [],
    label: "底部导航",
  },
);

const emit = defineEmits<{
  primaryAction: [];
  selectSecondary: [id: string];
}>();

const menuOpen = ref(false);
const navRef = ref<HTMLElement>();

const activeIndex = computed(() => {
  const idx = props.items.findIndex((item) => item.id === model.value);
  return idx >= 0 ? idx : 0;
});

const splitMid = computed(() => Math.floor(props.items.length / 2));

function handleOutside(event: PointerEvent) {
  if (menuOpen.value && !navRef.value?.contains(event.target as Node)) {
    menuOpen.value = false;
  }
}

function handleEscape(event: KeyboardEvent) {
  if (event.key === "Escape" && menuOpen.value) {
    menuOpen.value = false;
  }
}

onMounted(() => {
  document.addEventListener("pointerdown", handleOutside);
  document.addEventListener("keydown", handleEscape);
});

onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", handleOutside);
  document.removeEventListener("keydown", handleEscape);
});
</script>

<template>
  <nav
    ref="navRef"
    class="ui-bottom-nav"
    :data-variant="variant"
    :aria-label="label"
    :style="{
      '--ui-nav-count': String(Math.max(1, items.length)),
      '--ui-nav-index': String(activeIndex),
    }"
  >
    <div class="ui-bottom-nav-track">
      <span
        v-if="variant === 'indicator' && items.length"
        class="ui-bottom-nav-indicator-line"
        aria-hidden="true"
      />
      <template v-for="(item, idx) in items" :key="item.id">
        <button
          v-if="variant === 'floating' && primaryActionLabel && idx === splitMid"
          type="button"
          class="ui-bottom-nav-fab"
          :aria-label="primaryActionLabel"
          @click="emit('primaryAction')"
        >
          {{ primaryActionLabel }}
        </button>
        <button
          type="button"
          class="ui-bottom-nav-item"
          :class="{
            'ui-bottom-nav-trail':
              variant === 'grouped' && items.length > 1 && idx === items.length - 1,
          }"
          :aria-current="model === item.id ? 'page' : undefined"
          :disabled="item.disabled"
          @click="model = item.id"
        >
          <span
            v-if="item.badge !== undefined && item.badge !== false"
            class="ui-bottom-nav-badge"
            :data-dot="item.badge === true ? 'true' : undefined"
            aria-hidden="true"
          >
            {{ item.badge === true ? "" : item.badge }}
          </span>
          <span>{{ item.label }}</span>
        </button>
      </template>
    </div>
    <button
      v-if="variant === 'expandable' && secondaryItems.length"
      type="button"
      class="ui-bottom-nav-more"
      aria-haspopup="menu"
      :aria-expanded="menuOpen"
      aria-label="展开更多菜单"
      @click="menuOpen = !menuOpen"
    >
      更多
    </button>
    <div
      v-if="variant === 'expandable' && menuOpen && secondaryItems.length"
      class="ui-bottom-nav-panel"
      role="menu"
    >
      <button
        v-for="sec in secondaryItems"
        :key="sec.id"
        type="button"
        role="menuitem"
        class="ui-menu-item"
        :data-danger="sec.danger || undefined"
        :disabled="sec.disabled"
        @click="
          emit('selectSecondary', sec.id);
          menuOpen = false;
        "
      >
        <span>{{ sec.label }}</span>
      </button>
    </div>
  </nav>
</template>
