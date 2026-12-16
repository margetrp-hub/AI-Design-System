<script lang="ts">
export {
  ALL_FONTS,
  ALL_PALETTES,
  DEFAULT_BUNDLES,
  DEFAULT_DECORATIONS,
  DEFAULT_FONT_STOPS,
  DEFAULT_FONT_SIZE_STOPS,
  DEFAULT_DENSITIES,
  DEFAULT_DESIGNS,
  DEFAULT_PALETTES,
  DEFAULT_FONTS,
  LEGACY_THEME_PACK_ALIASES,
  THEME_PACKS,
  THEME_PACK_LIST,
  THEME_PRESETS,
  applyAppearanceToRoot,
  resolveThemePack,
  withThemeTransition,
  type AppearanceTab,
  type AppearanceBundlePreview,
  type AppearanceBundleOption,
  type AppearanceDecorationOption,
  type AppearanceDesignOption,
  type AppearancePaletteOption,
  type AppearanceFontOption,
  type AppearanceDensityOption,
  type AppearanceFontSizeStop,
  type AppearanceRootState,
  type ApplyAppearanceOptions,
  type ThemePackName,
  type ThemePackOption,
} from "@ai-design-system/tokens/appearance-presets";
</script>
<script setup lang="ts">
import { computed, getCurrentInstance, nextTick, ref, useId, watch } from "vue";
import {
  ALL_FONTS,
  ALL_PALETTES,
  APPEARANCE_TAB_ORDER,
  DEFAULT_BUNDLES,
  DEFAULT_DENSITIES,
  DEFAULT_DESIGNS,
  DEFAULT_FONTS,
  DEFAULT_FONT_STOPS,
  DEFAULT_PALETTES,
  formatAppearanceFontSizeTag,
  normalizeAppearanceFontMetrics,
  resolveAppearanceBundlePreview,
  type AppearanceBundleOption,
  type AppearanceDecorationOption,
  type AppearanceDensityOption,
  type AppearanceDesignOption,
  type AppearanceFontOption,
  type AppearanceFontSizeStop,
  type AppearancePaletteOption,
  type AppearanceTab,
} from "@ai-design-system/tokens/appearance-presets";
import { getUiMessages, type UiLocale } from "@ai-design-system/tokens/i18n";
import { useUiLocale } from "../core/theme";
import UiPopover from "../overlay/UiPopover.vue";

const open = defineModel<boolean>("open", { default: false });

const props = withDefaults(
  defineProps<{
    mode?: "light" | "dark";
    modePreference?: "light" | "dark" | "system";
    allowSystemMode?: boolean;
    systemMode?: "light" | "dark";
    modeLocked?: boolean;
    modeLockedHint?: string;
    design?: string;
    palette?: string;
    pack?: string;
    decoration?: string;
    font?: string;
    fontSize?: number;
    density?: "comfortable" | "compact";
    bundles?: ReadonlyArray<AppearanceBundleOption>;
    designs?: ReadonlyArray<AppearanceDesignOption>;
    palettes?: ReadonlyArray<AppearancePaletteOption>;
    decorations?: ReadonlyArray<AppearanceDecorationOption>;
    fonts?: ReadonlyArray<AppearanceFontOption>;
    densities?: ReadonlyArray<AppearanceDensityOption>;
    fontSizeStops?: ReadonlyArray<AppearanceFontSizeStop>;
    minFontSize?: number;
    maxFontSize?: number;
    fontSizeStep?: number;
    defaultFontSize?: number;
    defaultTab?: AppearanceTab;
    locale?: UiLocale;
    adaptivePreview?: boolean;
    title?: string;
    label?: string;
    align?: "start" | "center" | "end";
    inline?: boolean;
    showReset?: boolean;
  }>(),
  {
    mode: "light",
    modePreference: undefined,
    allowSystemMode: false,
    systemMode: undefined,
    modeLocked: false,
    modeLockedHint: undefined,
    design: "ios",
    palette: "ios",
    pack: undefined,
    decoration: undefined,
    font: "geist",
    fontSize: 16,
    density: "comfortable",
    bundles: () => DEFAULT_BUNDLES,
    designs: () => DEFAULT_DESIGNS,
    palettes: () => DEFAULT_PALETTES,
    decorations: undefined,
    fonts: () => DEFAULT_FONTS,
    densities: () => DEFAULT_DENSITIES,
    fontSizeStops: () => DEFAULT_FONT_STOPS,
    minFontSize: 13,
    maxFontSize: 19,
    fontSizeStep: 1,
    defaultFontSize: 16,
    defaultTab: "theme",
    locale: undefined,
    adaptivePreview: false,
    title: undefined,
    label: undefined,
    align: "end",
    inline: false,
    showReset: undefined,
  },
);

const emit = defineEmits<{
  "update:mode": [value: "light" | "dark"];
  "update:modePreference": [value: "light" | "dark" | "system"];
  "select-bundle": [bundle: AppearanceBundleOption];
  "update:design": [value: string];
  "update:palette": [value: string];
  "update:decoration": [value: string];
  "update:font": [value: string];
  "update:fontSize": [value: number];
  "update:density": [value: "comfortable" | "compact"];
  reset: [];
}>();

const CHECK_PATH = "M2.5 6.3 5 8.8 9.7 3.5";
const baseId = useId();
const titleId = `${baseId}-title`;
const activeTab = ref<AppearanceTab>(props.defaultTab);
const tabRefs = ref<Partial<Record<AppearanceTab, HTMLButtonElement | null>>>({});

watch(
  () => props.defaultTab,
  (next) => {
    activeTab.value = next;
  },
);

function onTabKeyDown(event: KeyboardEvent, index: number) {
  let targetIndex = -1;
  if (event.key === "ArrowRight") targetIndex = (index + 1) % APPEARANCE_TAB_ORDER.length;
  else if (event.key === "ArrowLeft")
    targetIndex = (index - 1 + APPEARANCE_TAB_ORDER.length) % APPEARANCE_TAB_ORDER.length;
  else if (event.key === "Home") targetIndex = 0;
  else if (event.key === "End") targetIndex = APPEARANCE_TAB_ORDER.length - 1;
  if (targetIndex < 0) return;
  event.preventDefault();
  const nextTab = APPEARANCE_TAB_ORDER[targetIndex].id;
  activeTab.value = nextTab;
  void nextTick(() => tabRefs.value[nextTab]?.focus());
}

const metrics = computed(() =>
  normalizeAppearanceFontMetrics({
    fontSize: props.fontSize,
    defaultFontSize: props.defaultFontSize,
    minFontSize: props.minFontSize,
    maxFontSize: props.maxFontSize,
    fontSizeStep: props.fontSizeStep,
  }),
);
const safeMin = computed(() => metrics.value.safeMin);
const safeMax = computed(() => metrics.value.safeMax);
const safeStep = computed(() => metrics.value.safeStep);
const safeDefaultFontSize = computed(() => metrics.value.safeDefaultSize);
const safeSize = computed(() => metrics.value.safeSize);
const fillPercent = computed(() => metrics.value.fillPercent);
const tickCount = computed(() => metrics.value.tickCount);

const instance = getCurrentInstance();
const themeLocale = useUiLocale();
const msg = computed(() =>
  props.locale ? getUiMessages(props.locale).appearance : themeLocale.messages.value.appearance,
);
const resolvedTitle = computed(() => props.title ?? msg.value.title);
const resolvedLabel = computed(() => props.label ?? msg.value.triggerLabel);
const tabItems = computed(() => [
  { id: "theme" as const, label: msg.value.tabTheme },
  { id: "style" as const, label: msg.value.tabStyle },
  { id: "typography" as const, label: msg.value.tabTypography },
]);
const showSystemMode = computed(
  () => props.allowSystemMode || props.modePreference !== undefined,
);
const activeModePref = computed<"light" | "dark" | "system">(
  () => props.modePreference ?? props.mode,
);
const effectiveMode = computed<"light" | "dark">(() => {
  if (activeModePref.value === "system") {
    if (props.systemMode) return props.systemMode;
    if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
      return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    return props.mode;
  }
  return activeModePref.value;
});
const modeFooterLabel = computed(() =>
  activeModePref.value === "system"
    ? msg.value.shortSystem
    : effectiveMode.value === "dark"
      ? msg.value.shortDark
      : msg.value.shortLight,
);
const shouldShowReset = computed(
  () => props.showReset ?? Boolean(instance?.vnode.props?.onReset),
);

function selectModePref(next: "light" | "dark" | "system") {
  if (props.modeLocked) return;
  emit("update:modePreference", next);
  if (next === "light" || next === "dark") {
    emit("update:mode", next);
  } else {
    const resolved =
      props.systemMode ??
      (typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light");
    emit("update:mode", resolved);
  }
}

const activeFontFamily = computed(
  () =>
    props.fonts.find((item) => item.value === props.font)?.family ??
    ALL_FONTS.find((item) => item.value === props.font)?.family ??
    props.fonts[0]?.family,
);
const sizeBadgeLabel = computed(() =>
  formatAppearanceFontSizeTag(safeSize.value, props.fontSizeStops),
);
const activeDesignLabel = computed(
  () => props.designs.find((d) => d.value === props.design)?.label ?? props.design,
);
const activeDecorationLabel = computed(
  () => props.decorations?.find((d) => d.value === props.decoration)?.label ?? props.decoration ?? "",
);
const activePaletteLabel = computed(
  () =>
    (
      props.palettes.find((p) => p.value === props.palette) ??
      ALL_PALETTES.find((p) => p.value === props.palette)
    )?.label.replace("（默认）", "") ?? props.palette,
);
const activeFontLabel = computed(
  () =>
    props.fonts.find((f) => f.value === props.font)?.label ??
    ALL_FONTS.find((f) => f.value === props.font)?.label ??
    props.font,
);
const activeDensityLabel = computed(
  () => props.densities.find((d) => d.value === props.density)?.label.split("（")[0] ?? props.density,
);

const resolvedBundles = computed(() => {
  const pairCounts = new Map<string, number>();
  for (const b of props.bundles) {
    const k = `${b.design}::${b.palette}`;
    pairCounts.set(k, (pairCounts.get(k) ?? 0) + 1);
  }
  return props.bundles.map((bundle) => {
    const key = `${bundle.design}::${bundle.palette}`;
    const hasDuplicatePair = (pairCounts.get(key) ?? 0) > 1;
    const active = props.pack
      ? props.pack === (bundle.packId ?? bundle.id)
      : props.design === bundle.design &&
        props.palette === bundle.palette &&
        (!hasDuplicatePair || effectiveMode.value === bundle.mode);
    return {
      bundle,
      preview: resolveAppearanceBundlePreview(
        bundle,
        props.adaptivePreview ? effectiveMode.value : undefined,
      ),
      shortLabel: bundle.badge || bundle.label.split("·")[0].trim(),
      active,
    };
  });
});

function setFontSize(next: number) {
  if (!Number.isFinite(next)) return;
  const clamped = Math.max(safeMin.value, Math.min(safeMax.value, next));
  emit("update:fontSize", clamped);
}
</script>
<template>
  <div
    v-if="inline"
    class="ui-ap-panel"
    role="region"
    :aria-labelledby="titleId"
    data-slot="appearance-picker"
    data-inline="true"
  >
    <div class="ui-ap-head">
      <span :id="titleId" class="ui-ap-title">{{ resolvedTitle }}</span>
      <div class="ui-ap-tabs" role="tablist" :aria-label="msg.tabsAriaLabel">
        <button
          v-for="(tab, tabIdx) in tabItems"
          :id="`${baseId}-tab-${tab.id}`"
          :key="tab.id"
          :ref="(el) => { tabRefs[tab.id] = el as HTMLButtonElement | null; }"
          type="button"
          role="tab"
          :aria-selected="activeTab === tab.id"
          :aria-controls="`${baseId}-panel-${tab.id}`"
          :tabindex="activeTab === tab.id ? 0 : -1"
          class="ui-ap-tab"
          @click="activeTab = tab.id"
          @keydown="onTabKeyDown($event, tabIdx)"
        >
          {{ tab.label }}
        </button>
      </div>
    </div>
    <div
      :id="`${baseId}-panel-${activeTab}`"
      role="tabpanel"
      :aria-labelledby="`${baseId}-tab-${activeTab}`"
      tabindex="0"
      class="ui-ap-body"
    >
      <template v-if="activeTab === 'theme'">
        <div class="ui-ap-section">
          <div class="ui-ap-mode-row">
            <span class="ui-ap-section-label">{{ msg.modeLabel }}</span>
            <div class="ui-ap-mode-icons" role="group" :aria-label="msg.modeGroupLabel">
              <button
                type="button"
                class="ui-ap-mode-icon-btn ui-hit-expand"
                :data-active="activeModePref === 'light' ? 'true' : undefined"
                :aria-pressed="activeModePref === 'light'"
                :aria-label="msg.modeLight"
                :title="msg.modeLight"
                :disabled="modeLocked"
                @click="selectModePref('light')"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                </svg>
              </button>
              <button
                type="button"
                class="ui-ap-mode-icon-btn ui-hit-expand"
                :data-active="activeModePref === 'dark' ? 'true' : undefined"
                :aria-pressed="activeModePref === 'dark'"
                :aria-label="msg.modeDark"
                :title="msg.modeDark"
                :disabled="modeLocked"
                @click="selectModePref('dark')"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                </svg>
              </button>
              <button
                v-if="showSystemMode"
                type="button"
                class="ui-ap-mode-icon-btn ui-hit-expand"
                :data-active="activeModePref === 'system' ? 'true' : undefined"
                :aria-pressed="activeModePref === 'system'"
                :aria-label="msg.modeSystem"
                :title="msg.modeSystem"
                :disabled="modeLocked"
                @click="selectModePref('system')"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <rect x="2" y="3" width="20" height="14" rx="2" />
                  <path d="M8 21h8M12 17v4" />
                </svg>
              </button>
            </div>
          </div>
          <p v-if="modeLocked" class="ui-ap-mode-lock-hint" role="note">
            {{ modeLockedHint || msg.modeLockedDefault }}
          </p>
        </div>
        <div v-if="resolvedBundles.length" class="ui-ap-section">
          <div class="ui-ap-section-head">
            <span class="ui-ap-section-label">{{ msg.bundlesLabel }}</span>
            <span class="ui-ap-section-meta">{{ msg.bundlesMeta }}</span>
          </div>
          <div
            class="ui-ap-bundle-grid"
            :data-cols="resolvedBundles.length === 4 || resolvedBundles.length <= 2 ? '2' : '3'"
          >
            <button
              v-for="entry in resolvedBundles"
              :key="entry.bundle.id"
              type="button"
              class="ui-ap-card"
              :title="entry.bundle.description || entry.bundle.label"
              :data-active="entry.active ? 'true' : undefined"
              :aria-pressed="entry.active"
              @click="emit('select-bundle', entry.bundle)"
            >
              <span v-if="entry.active" class="ui-ap-check" aria-hidden="true">
                <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                  <path :d="CHECK_PATH" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </span>
              <div
                class="ui-ap-mini-win"
                :data-glass="entry.preview.glass ? 'true' : undefined"
                :style="{ background: entry.preview.bg, borderColor: entry.preview.border }"
              >
                <div class="ui-ap-mini-bar">
                  <span class="ui-ap-mini-dot" :style="{ background: entry.preview.accent }" />
                  <span class="ui-ap-mini-pill" :style="{ background: entry.preview.accent }" />
                </div>
                <div class="ui-ap-mini-main" :style="{ background: entry.preview.surface, flex: 1 }">
                  <span class="ui-ap-mini-line" :style="{ background: entry.preview.text || entry.preview.accent }" />
                  <span class="ui-ap-mini-line-short" :style="{ background: entry.preview.accent }" />
                </div>
              </div>
              <div class="ui-ap-card-caption">
                <span class="ui-ap-card-name">{{ entry.shortLabel }}</span>
              </div>
            </button>
          </div>
        </div>
        <div v-if="palettes.length" class="ui-ap-section">
          <div class="ui-ap-section-head">
            <span class="ui-ap-section-label">{{ msg.palettesLabel }}</span>
            <span class="ui-ap-section-meta">{{ activePaletteLabel }}</span>
          </div>
          <div class="ui-ap-palette-grid">
            <button
              v-for="item in palettes"
              :key="item.value"
              type="button"
              class="ui-ap-palette-card"
              :data-active="palette === item.value ? 'true' : undefined"
              :aria-pressed="palette === item.value"
              @click="emit('update:palette', item.value)"
            >
              <span v-if="palette === item.value" class="ui-ap-check" aria-hidden="true">
                <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                  <path :d="CHECK_PATH" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </span>
              <div class="ui-ap-palette-top">
                <span
                  class="ui-ap-swatch-orb"
                  :style="{
                    background: item.accent
                      ? `linear-gradient(135deg, ${item.swatch}, ${item.accent})`
                      : item.swatch,
                  }"
                />
                <span class="ui-ap-card-name">{{ item.label.replace('（默认）', '') }}</span>
              </div>
              <span
                class="ui-ap-palette-bar"
                :style="{
                  background: `linear-gradient(90deg, ${item.swatch}, color-mix(in srgb, ${item.swatch} 28%, transparent))`,
                }"
              />
            </button>
          </div>
        </div>
        <div class="ui-ap-slider-box" data-compact="true">
          <div class="ui-ap-slider-top">
            <span class="ui-ap-section-label">{{ msg.fontSizeLabel }}</span>
            <span class="ui-ap-size-pill">{{ safeSize }}px · {{ sizeBadgeLabel }}</span>
          </div>
          <div class="ui-ap-slider-row">
            <button type="button" class="ui-ap-step-btn" :aria-label="msg.fontSizeDecrease" :disabled="safeSize <= safeMin" style="font-size: 11px" @click="setFontSize(safeSize - safeStep)">A-</button>
            <div class="ui-ap-range-wrap">
              <div class="ui-ap-range-track" aria-hidden="true"><div class="ui-ap-range-fill" :style="{ width: `${fillPercent}%` }" /></div>
              <div class="ui-ap-range-ticks" aria-hidden="true"><span v-for="i in tickCount" :key="i" class="ui-ap-range-tick" /></div>
              <input
                type="range"
                class="ui-ap-range-input"
                :aria-label="msg.fontSizeSliderLabel"
                :aria-valuetext="`${safeSize}px (${sizeBadgeLabel})`"
                :min="safeMin"
                :max="safeMax"
                :step="safeStep"
                :value="safeSize"
                @input="setFontSize(Number(($event.target as HTMLInputElement).value))"
              />
            </div>
            <button type="button" class="ui-ap-step-btn" :aria-label="msg.fontSizeIncrease" :disabled="safeSize >= safeMax" style="font-size: 13px" @click="setFontSize(safeSize + safeStep)">A+</button>
          </div>
        </div>
      </template>
      <template v-else-if="activeTab === 'style'">
        <div v-if="designs.length" class="ui-ap-section">
          <div class="ui-ap-section-head">
            <span class="ui-ap-section-label">{{ msg.designsLabel }}</span>
            <span class="ui-ap-section-meta">{{ activeDesignLabel }}</span>
          </div>
          <div class="ui-ap-design-grid">
            <button
              v-for="item in designs"
              :key="item.value"
              type="button"
              :title="item.description"
              class="ui-ap-card"
              :data-active="design === item.value ? 'true' : undefined"
              :aria-pressed="design === item.value"
              @click="emit('update:design', item.value)"
            >
              <span v-if="design === item.value" class="ui-ap-check" aria-hidden="true">
                <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                  <path :d="CHECK_PATH" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </span>
              <div class="ui-ap-design-stage" :data-ap-style="item.value">
                <div class="ui-ap-design-tile">
                  <span class="ui-ap-mini-line" style="background: currentColor; width: 78%" />
                  <span class="ui-ap-mini-line-short" style="background: currentColor" />
                </div>
                <div class="ui-ap-design-accent" />
              </div>
              <div class="ui-ap-card-caption"><span class="ui-ap-card-name">{{ item.label }}</span></div>
              <span v-if="item.description" class="ui-ap-card-sub" style="padding-inline: 2px">{{ item.description.split('·')[0].trim() }}</span>
            </button>
          </div>
        </div>
        <div v-if="decorations && decorations.length" class="ui-ap-section">
          <div class="ui-ap-section-head">
            <span class="ui-ap-section-label">{{ msg.decorationsLabel }}</span>
            <span class="ui-ap-section-meta">{{ activeDecorationLabel }}</span>
          </div>
          <div class="ui-ap-decoration-grid">
            <button
              v-for="item in decorations"
              :key="item.value"
              type="button"
              :title="item.description || item.label"
              class="ui-ap-decoration-chip"
              :data-active="decoration === item.value ? 'true' : undefined"
              :aria-pressed="decoration === item.value"
              @click="emit('update:decoration', item.value)"
            >
              <span class="ui-ap-card-name">{{ item.label }}</span>
              <span v-if="item.description" class="ui-ap-card-sub">{{ item.description }}</span>
            </button>
          </div>
        </div>
        <div v-if="densities.length" class="ui-ap-section">
          <div class="ui-ap-section-head">
            <span class="ui-ap-section-label">{{ msg.densitiesLabel }}</span>
            <span class="ui-ap-section-meta">{{ activeDensityLabel }}</span>
          </div>
          <div class="ui-ap-density-grid">
            <button
              v-for="item in densities"
              :key="item.value"
              type="button"
              class="ui-ap-card"
              :data-active="density === item.value ? 'true' : undefined"
              :aria-pressed="density === item.value"
              @click="emit('update:density', item.value)"
            >
              <span v-if="density === item.value" class="ui-ap-check" aria-hidden="true">
                <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                  <path :d="CHECK_PATH" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </span>
              <div class="ui-ap-density-preview" :data-density="item.value">
                <span v-for="i in (item.value === 'compact' ? 3 : 2)" :key="i" class="ui-ap-density-row" />
              </div>
              <div class="ui-ap-card-caption">
                <span class="ui-ap-card-name">{{ item.label.split('（')[0] }}</span>
                <span class="ui-ap-card-sub">{{ item.description ?? (item.value === 'compact' ? msg.densityCompactFallback : msg.densityComfortableFallback) }}</span>
              </div>
            </button>
          </div>
        </div>
      </template>
      <template v-else>
        <div class="ui-ap-slider-box">
          <div class="ui-ap-slider-top">
            <span class="ui-ap-section-label">{{ msg.fontSizeLabel }}</span>
            <div style="display: inline-flex; align-items: center; gap: 6px">
              <span class="ui-ap-size-pill">{{ safeSize }}px · {{ sizeBadgeLabel }}</span>
              <button
                v-if="safeSize !== safeDefaultFontSize"
                type="button"
                class="ui-ap-reset-btn"
                @click="setFontSize(safeDefaultFontSize)"
              >
                {{ msg.fontSizeReset }}
              </button>
            </div>
          </div>
          <div class="ui-ap-slider-row">
            <button type="button" class="ui-ap-step-btn" :aria-label="msg.fontSizeDecrease" :disabled="safeSize <= safeMin" style="font-size: 11px" @click="setFontSize(safeSize - safeStep)">A-</button>
            <div class="ui-ap-range-wrap">
              <div class="ui-ap-range-track" aria-hidden="true"><div class="ui-ap-range-fill" :style="{ width: `${fillPercent}%` }" /></div>
              <div class="ui-ap-range-ticks" aria-hidden="true"><span v-for="i in tickCount" :key="i" class="ui-ap-range-tick" /></div>
              <input
                type="range"
                class="ui-ap-range-input"
                :aria-label="msg.fontSizeSliderLabel"
                :aria-valuetext="`${safeSize}px (${sizeBadgeLabel})`"
                :min="safeMin"
                :max="safeMax"
                :step="safeStep"
                :value="safeSize"
                @input="setFontSize(Number(($event.target as HTMLInputElement).value))"
              />
            </div>
            <button type="button" class="ui-ap-step-btn" :aria-label="msg.fontSizeIncrease" :disabled="safeSize >= safeMax" style="font-size: 13px" @click="setFontSize(safeSize + safeStep)">A+</button>
          </div>
          <div v-if="fontSizeStops.length" class="ui-ap-stops">
            <button v-for="stop in fontSizeStops" :key="stop.value" type="button" class="ui-ap-stop-btn" :data-active="safeSize === stop.value ? 'true' : undefined" :aria-pressed="safeSize === stop.value" @click="setFontSize(stop.value)">
              {{ stop.label }} {{ stop.value }}
            </button>
          </div>
        </div>
        <div class="ui-ap-live-sample" :style="{ fontFamily: activeFontFamily }">
          <span :style="{ fontSize: `${safeSize}px`, fontWeight: 600, lineHeight: 1.35 }">{{ msg.fontSizePreviewTitle }} · {{ safeSize }}px</span>
          <span :style="{ fontSize: `${Math.max(11, safeSize - 3)}px`, opacity: 0.72 }">Requests 1,280 · P90 245ms · 99.8%</span>
        </div>
        <div v-if="fonts.length" class="ui-ap-section">
          <div class="ui-ap-section-head">
            <span class="ui-ap-section-label">{{ msg.fontsLabel }}</span>
            <span class="ui-ap-section-meta">{{ activeFontLabel }}</span>
          </div>
          <div class="ui-ap-font-grid">
            <button
              v-for="item in fonts"
              :key="item.value"
              type="button"
              class="ui-ap-card"
              :data-active="font === item.value ? 'true' : undefined"
              :aria-pressed="font === item.value"
              @click="emit('update:font', item.value)"
            >
              <span v-if="font === item.value" class="ui-ap-check" aria-hidden="true">
                <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                  <path :d="CHECK_PATH" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </span>
              <div class="ui-ap-font-specimen" :style="{ fontFamily: item.family }">
                <span class="ui-ap-font-glyph">{{ item.sample || 'Aa' }}</span>
                <span class="ui-ap-font-demo">{{ msg.fontDemoText }}</span>
              </div>
              <div class="ui-ap-card-caption"><span class="ui-ap-card-name" :style="{ fontFamily: item.family }">{{ item.label }}</span></div>
            </button>
          </div>
        </div>
      </template>
    </div>
    <div class="ui-ap-foot">
      <span>{{ modeFooterLabel }} · {{ activeDesignLabel }} · {{ safeSize }}px</span>
      <button v-if="shouldShowReset" type="button" class="ui-ap-reset-btn" @click="emit('reset')">{{ msg.resetLabel }}</button>
    </div>
  </div>
  <UiPopover v-else v-model:open="open" :label="resolvedLabel" side="bottom" :align="align">
    <template #trigger>
      <slot name="trigger">
        <button type="button" class="ui-ap-trigger" :aria-label="resolvedLabel" :aria-expanded="open">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
            <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
            <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
            <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
            <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.6-.7 1.6-1.6 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.7-1.6 1.6-1.6H16c3.3 0 6-2.7 6-6 0-5-4.5-8.6-10-8.6Z" />
          </svg>
        </button>
      </slot>
    </template>
    <UiAppearancePicker
      inline
      :mode="mode"
      :mode-preference="modePreference"
      :allow-system-mode="allowSystemMode"
      :system-mode="systemMode"
      :mode-locked="modeLocked"
      :mode-locked-hint="modeLockedHint"
      :design="design"
      :palette="palette"
      :pack="pack"
      :decoration="decoration"
      :font="font"
      :font-size="fontSize"
      :density="density"
      :bundles="bundles"
      :designs="designs"
      :palettes="palettes"
      :decorations="decorations"
      :fonts="fonts"
      :densities="densities"
      :font-size-stops="fontSizeStops"
      :min-font-size="minFontSize"
      :max-font-size="maxFontSize"
      :font-size-step="fontSizeStep"
      :default-font-size="defaultFontSize"
      :default-tab="defaultTab"
      :locale="locale"
      :adaptive-preview="adaptivePreview"
      :title="title"
      :show-reset="shouldShowReset"
      @update:mode="emit('update:mode', $event)"
      @update:mode-preference="emit('update:modePreference', $event)"
      @select-bundle="emit('select-bundle', $event)"
      @update:design="emit('update:design', $event)"
      @update:palette="emit('update:palette', $event)"
      @update:decoration="emit('update:decoration', $event)"
      @update:font="emit('update:font', $event)"
      @update:font-size="emit('update:fontSize', $event)"
      @update:density="emit('update:density', $event)"
      @reset="emit('reset')"
    />
  </UiPopover>
</template>
