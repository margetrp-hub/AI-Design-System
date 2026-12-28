<script lang="ts">
import {
  BOTTOM_NAV_KINETIC_VARIANTS,
  computeBottomNavOrbitSlot,
  inferBottomNavIconName,
  isKineticBottomNavVariant,
  type BottomNavKineticVariantId,
  type BottomNavKineticVariantMeta,
} from "@ai-design-system/effects";
import type { UiIconName } from "../motion/UiIcon.vue";

export type BottomNavClassicVariant =
  | "minimal"
  | "floating"
  | "grouped"
  | "indicator"
  | "expandable";

export type BottomNavKineticVariant = BottomNavKineticVariantId;
export type BottomNavVariant = BottomNavClassicVariant | BottomNavKineticVariant;
export type BottomNavVariantMeta = BottomNavKineticVariantMeta;
export { BOTTOM_NAV_KINETIC_VARIANTS };

export interface BottomNavItem {
  id: string;
  label: string;
  icon?: UiIconName;
  badge?: string | number | boolean;
  disabled?: boolean;
}

export interface BottomNavSecondaryItem {
  id: string;
  label: string;
  danger?: boolean;
  disabled?: boolean;
}
</script>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useId, useSlots, watch } from "vue";
import UiIcon from "../motion/UiIcon.vue";

const model = defineModel<string>({ default: "" });

const props = withDefaults(
  defineProps<{
    items: ReadonlyArray<BottomNavItem>;
    variant?: BottomNavVariant;
    primaryActionLabel?: string;
    secondaryItems?: ReadonlyArray<BottomNavSecondaryItem>;
    label?: string;
    scrim?: boolean;
  }>(),
  {
    variant: "indicator",
    secondaryItems: () => [],
    label: "底部导航",
    scrim: false,
  },
);

const emit = defineEmits<{
  primaryAction: [];
  selectSecondary: [id: string];
}>();

const slots = useSlots();
const uid = useId();
const menuOpen = ref(false);
const navRef = ref<HTMLElement>();
const prevIndex = ref(0);
const stepParity = ref<"a" | "b">("a");

const isKinetic = computed(() => isKineticBottomNavVariant(props.variant));
const gooFilterId = computed(() => `ui-bn-goo-${uid.replace(/[^a-zA-Z0-9_-]/g, "")}`);

const activeIndex = computed(() => {
  const idx = props.items.findIndex((item) => item.id === model.value);
  return idx >= 0 ? idx : 0;
});

watch(activeIndex, (next, prev) => {
  if (prev !== undefined && next !== prev) {
    prevIndex.value = prev;
    stepParity.value = stepParity.value === "a" ? "b" : "a";
  }
});

const splitMid = computed(() => Math.floor(props.items.length / 2));
const orbitCenterSlot = computed(() => Math.floor(Math.max(1, props.items.length - 1) / 2));

const leftIslandItems = computed(() =>
  props.items.slice(0, activeIndex.value).map((item, idx) => ({ item, idx })),
);
const activeIslandEntry = computed(() => {
  const idx = activeIndex.value;
  const item = props.items[idx];
  return item ? { item, idx } : null;
});
const rightIslandItems = computed(() =>
  props.items
    .slice(activeIndex.value + 1)
    .map((item, offset) => ({ item, idx: activeIndex.value + 1 + offset })),
);

function isActive(item: BottomNavItem, idx: number): boolean {
  if (!model.value) return idx === 0;
  return model.value === item.id;
}

function orbitSlotFor(idx: number): number {
  return computeBottomNavOrbitSlot(idx, activeIndex.value, props.items.length).slot;
}

function orbitDistFor(idx: number): number {
  return computeBottomNavOrbitSlot(idx, activeIndex.value, props.items.length).dist;
}

function itemIconName(item: BottomNavItem, idx: number): UiIconName {
  return inferBottomNavIconName(item, idx) as UiIconName;
}

function showClassicIcon(item: BottomNavItem): boolean {
  return Boolean(item.icon || slots.icon);
}

function selectItem(item: BottomNavItem) {
  if (item.disabled) return;
  model.value = item.id;
}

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
    :data-kinetic="isKinetic ? 'true' : undefined"
    :data-scrim="scrim ? 'true' : undefined"
    :data-step="stepParity"
    :aria-label="label"
    :style="{
      '--ui-nav-count': String(Math.max(1, items.length)),
      '--ui-nav-index': String(activeIndex),
      '--ui-nav-prev': String(prevIndex),
      '--ui-nav-span': String(Math.max(1, Math.abs(activeIndex - prevIndex))),
      '--ui-bn-center-slot': String(orbitCenterSlot),
    }"
  >
    <span v-if="scrim" class="ui-bottom-nav-scrim" aria-hidden="true" />
    <!-- 02 · notch-island dynamic Bezier U-notch backdrop -->
    <div v-if="variant === 'notch-island' && items.length" class="ui-bn-notch-clip" aria-hidden="true">
      <svg class="ui-bn-notch-svg" viewBox="0 0 1200 68" preserveAspectRatio="none">
        <path
          class="ui-bn-notch-fill"
          d="M 0 0 L 532 0 C 554 0 558 34 600 34 C 642 34 646 0 668 0 L 1200 0 L 1200 68 L 0 68 Z"
        />
        <path
          class="ui-bn-notch-rim"
          d="M 0 1 L 532 1 C 554 1 558 35 600 35 C 642 35 646 1 668 1 L 1200 1"
          fill="none"
        />
      </svg>
    </div>

    <!-- 10 · ink-metaball SVG gooey filter + dual-velocity droplets -->
    <template v-if="variant === 'ink-metaball' && items.length">
      <svg class="ui-bn-goo-defs" width="0" height="0" aria-hidden="true">
        <defs>
          <filter :id="gooFilterId">
            <feGaussianBlur in="SourceGraphic" stdDeviation="6.5" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>
      <div
        class="ui-bn-goo-stage"
        :style="{ filter: `url(#${gooFilterId})` }"
        aria-hidden="true"
      >
        <span class="ui-bn-goo-slot ui-bn-goo-lead"><i class="ui-bn-goo-drop" /></span>
        <span class="ui-bn-goo-slot ui-bn-goo-trail"><i class="ui-bn-goo-drop ui-bn-goo-drop-tail" /></span>
      </div>
    </template>

    <!-- 09 · split-island dual-island split & merge layout -->
    <div v-if="variant === 'split-island'" class="ui-bottom-nav-track ui-bn-split-track">
      <div
        class="ui-bn-island-group"
        data-side="left"
        :data-empty="leftIslandItems.length === 0 ? 'true' : undefined"
        :style="{ '--ui-bn-group-count': String(leftIslandItems.length) }"
      >
        <button
          v-for="{ item, idx } in leftIslandItems"
          :key="item.id"
          type="button"
          class="ui-bottom-nav-item"
          :disabled="item.disabled"
          :aria-label="item.label"
          @click="selectItem(item)"
        >
          <span
            v-if="item.badge !== undefined && item.badge !== false"
            class="ui-bottom-nav-badge"
            :data-dot="item.badge === true ? 'true' : undefined"
            aria-hidden="true"
          >
            {{ item.badge === true ? "" : item.badge }}
          </span>
          <span class="ui-bn-icon" aria-hidden="true">
            <slot name="icon" :item="item" :active="false">
              <UiIcon :name="itemIconName(item, idx)" :size="19" />
            </slot>
          </span>
          <span class="ui-bn-label">{{ item.label }}</span>
        </button>
      </div>

      <div v-if="activeIslandEntry" class="ui-bn-island-center">
        <span
          v-if="leftIslandItems.length > 0"
          class="ui-bn-bridge ui-bn-bridge-l"
          aria-hidden="true"
        />
        <button
          type="button"
          class="ui-bottom-nav-item ui-bn-island-active"
          aria-current="page"
          :disabled="activeIslandEntry.item.disabled"
          :aria-label="activeIslandEntry.item.label"
          @click="selectItem(activeIslandEntry.item)"
        >
          <span
            v-if="activeIslandEntry.item.badge !== undefined && activeIslandEntry.item.badge !== false"
            class="ui-bottom-nav-badge"
            :data-dot="activeIslandEntry.item.badge === true ? 'true' : undefined"
            aria-hidden="true"
          >
            {{ activeIslandEntry.item.badge === true ? "" : activeIslandEntry.item.badge }}
          </span>
          <span class="ui-bn-icon" aria-hidden="true">
            <slot name="icon" :item="activeIslandEntry.item" :active="true">
              <UiIcon :name="itemIconName(activeIslandEntry.item, activeIslandEntry.idx)" :size="20" />
            </slot>
          </span>
          <span class="ui-bn-label">{{ activeIslandEntry.item.label }}</span>
        </button>
        <span
          v-if="rightIslandItems.length > 0"
          class="ui-bn-bridge ui-bn-bridge-r"
          aria-hidden="true"
        />
      </div>

      <div
        class="ui-bn-island-group"
        data-side="right"
        :data-empty="rightIslandItems.length === 0 ? 'true' : undefined"
        :style="{ '--ui-bn-group-count': String(rightIslandItems.length) }"
      >
        <button
          v-for="{ item, idx } in rightIslandItems"
          :key="item.id"
          type="button"
          class="ui-bottom-nav-item"
          :disabled="item.disabled"
          :aria-label="item.label"
          @click="selectItem(item)"
        >
          <span
            v-if="item.badge !== undefined && item.badge !== false"
            class="ui-bottom-nav-badge"
            :data-dot="item.badge === true ? 'true' : undefined"
            aria-hidden="true"
          >
            {{ item.badge === true ? "" : item.badge }}
          </span>
          <span class="ui-bn-icon" aria-hidden="true">
            <slot name="icon" :item="item" :active="false">
              <UiIcon :name="itemIconName(item, idx)" :size="19" />
            </slot>
          </span>
          <span class="ui-bn-label">{{ item.label }}</span>
        </button>
      </div>
    </div>

    <!-- Standard & remaining 9 kinetic variants track -->
    <div v-else class="ui-bottom-nav-track">
      <!-- Classic indicator bar -->
      <span
        v-if="variant === 'indicator' && items.length"
        class="ui-bottom-nav-indicator-line"
        aria-hidden="true"
      />
      <!-- 03 · elastic-line sliding stretch indicator -->
      <span
        v-if="variant === 'elastic-line' && items.length"
        class="ui-bn-elastic-bar"
        aria-hidden="true"
      >
        <i class="ui-bn-elastic-pill" />
      </span>
      <!-- 04 · frosted-lens sliding convex refractive capsule -->
      <span
        v-if="variant === 'frosted-lens' && items.length"
        class="ui-bn-lens"
        aria-hidden="true"
      />
      <!-- 06 · orbit-center center raised highlight frame -->
      <span
        v-if="variant === 'orbit-center' && items.length"
        class="ui-bn-orbit-frame"
        aria-hidden="true"
      />
      <!-- 08 · spotlight volumetric cone beam -->
      <span
        v-if="variant === 'spotlight' && items.length"
        class="ui-bn-spot-beam"
        aria-hidden="true"
      >
        <i class="ui-bn-spot-lamp" />
        <i class="ui-bn-spot-cone" />
      </span>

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
          :data-bm-hue="variant === 'drawer-bookmark' ? String(idx % 5) : undefined"
          :data-orbit-dist="variant === 'orbit-center' ? String(orbitDistFor(idx)) : undefined"
          :style="
            variant === 'orbit-center'
              ? { '--ui-bn-slot': String(orbitSlotFor(idx)) }
              : undefined
          "
          :aria-current="isActive(item, idx) ? 'page' : undefined"
          :disabled="item.disabled"
          @click="selectItem(item)"
        >
          <span
            v-if="item.badge !== undefined && item.badge !== false"
            class="ui-bottom-nav-badge"
            :data-dot="item.badge === true ? 'true' : undefined"
            aria-hidden="true"
          >
            {{ item.badge === true ? "" : item.badge }}
          </span>

          <!-- 05 · flip-tile true 3D front/back card faces -->
          <span v-if="variant === 'flip-tile'" class="ui-bn-flip-card">
            <span class="ui-bn-flip-face ui-bn-flip-front" aria-hidden="true">
              <span class="ui-bn-icon">
                <slot name="icon" :item="item" :active="false">
                  <UiIcon :name="itemIconName(item, idx)" :size="19" />
                </slot>
              </span>
            </span>
            <span class="ui-bn-flip-face ui-bn-flip-back">
              <span class="ui-bn-icon" aria-hidden="true">
                <slot name="icon" :item="item" :active="true">
                  <UiIcon :name="itemIconName(item, idx)" :size="18" />
                </slot>
              </span>
              <span class="ui-bn-label">{{ item.label }}</span>
            </span>
          </span>

          <!-- Standard / other kinetic items -->
          <template v-else>
            <span
              v-if="isKinetic || showClassicIcon(item)"
              class="ui-bn-icon"
              aria-hidden="true"
            >
              <slot name="icon" :item="item" :active="isActive(item, idx)">
                <UiIcon :name="itemIconName(item, idx)" :size="19" />
              </slot>
            </span>
            <span class="ui-bn-label">{{ item.label }}</span>
          </template>
        </button>
      </template>
    </div>

    <!-- 06 · orbit-center pagination indicator dots -->
    <div v-if="variant === 'orbit-center' && items.length" class="ui-bn-orbit-dots" aria-hidden="true">
      <span
        v-for="(item, idx) in items"
        :key="`dot-${item.id}`"
        class="ui-bn-orbit-dot"
        :data-active="isActive(item, idx) ? 'true' : undefined"
      />
    </div>

    <!-- 07 · drawer-bookmark front pocket overlay -->
    <div v-if="variant === 'drawer-bookmark'" class="ui-bn-drawer-pocket" aria-hidden="true" />

    <!-- Classic expandable menu trigger & popover -->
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
