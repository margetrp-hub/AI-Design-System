<script lang="ts">
export type AppearanceTab = "theme" | "style" | "typography";

export interface AppearanceBundlePreview {
  bg: string;
  surface: string;
  accent: string;
  text?: string;
  border?: string;
  glass?: boolean;
}

export interface AppearanceBundleOption {
  id: string;
  label: string;
  description?: string;
  badge?: string;
  design: string;
  palette: string;
  mode: "light" | "dark";
  preview?: AppearanceBundlePreview;
  swatches?: readonly [string, string];
}

export interface AppearanceDesignOption {
  value: string;
  label: string;
  description?: string;
}

export interface AppearancePaletteOption {
  value: string;
  label: string;
  swatch: string;
  accent?: string;
}

export interface AppearanceFontOption {
  value: string;
  label: string;
  sample?: string;
  family: string;
  description?: string;
}

export interface AppearanceDensityOption {
  value: "comfortable" | "compact";
  label: string;
  description?: string;
}

export interface AppearanceFontSizeStop {
  value: number;
  label: string;
}

const DEFAULT_STOPS: AppearanceFontSizeStop[] = [
  { value: 14, label: "较小" },
  { value: 16, label: "标准" },
  { value: 17, label: "偏大" },
  { value: 18, label: "大号" },
];

const DEFAULT_DENSITIES: AppearanceDensityOption[] = [
  { value: "comfortable", label: "舒适", description: "均衡舒展留白" },
  { value: "compact", label: "紧凑", description: "高密多行视野" },
];

const DEFAULT_DESIGNS: AppearanceDesignOption[] = [
  { value: "glass", label: "液态玻璃", description: "通透折射棱线" },
  { value: "base", label: "经典极简", description: "标准均衡工作台" },
  { value: "geist", label: "极简线框", description: "高反差精密网格" },
  { value: "astryx", label: "轻盈层级", description: "柔和圆角景深" },
  { value: "soft", label: "柔光纸感", description: "温润低对比纸面" },
  { value: "industrial", label: "硬朗仪表", description: "0px 锐角控制台" },
];

const DEFAULT_PALETTES: AppearancePaletteOption[] = [
  { value: "glacier", label: "冰川蓝", swatch: "#0E63E5" },
  { value: "black-gold", label: "黑金流光", swatch: "#D4AF37" },
  { value: "vermilion", label: "和纸朱印", swatch: "#B83828" },
  { value: "neutral-black", label: "中性墨黑", swatch: "#282828" },
  { value: "cobalt", label: "钴蓝", swatch: "#355AE8" },
  { value: "jade", label: "翡翠绿", swatch: "#35765D" },
  { value: "iris", label: "暮紫", swatch: "#675BB2" },
];

const DEFAULT_FONTS: AppearanceFontOption[] = [
  { value: "geist", label: "极简现代", sample: "Aa", family: "'Geist Variable', 'PingFang SC', sans-serif" },
  { value: "system", label: "系统原生", sample: "Aa", family: "-apple-system, 'Microsoft YaHei UI', sans-serif" },
  { value: "editorial", label: "雅致衬线", sample: "文", family: "Georgia, 'Songti SC', serif" },
  { value: "mono", label: "极客等宽", sample: "01", family: "'Geist Mono Variable', Consolas, monospace" },
];
</script>
<script setup lang="ts">
import { computed, nextTick, ref, useId, watch } from "vue";
import UiPopover from "../overlay/UiPopover.vue";

const open = defineModel<boolean>("open", { default: false });

const props = withDefaults(
  defineProps<{
    mode?: "light" | "dark";
    design?: string;
    palette?: string;
    font?: string;
    fontSize?: number;
    density?: "comfortable" | "compact";
    bundles?: ReadonlyArray<AppearanceBundleOption>;
    designs?: ReadonlyArray<AppearanceDesignOption>;
    palettes?: ReadonlyArray<AppearancePaletteOption>;
    fonts?: ReadonlyArray<AppearanceFontOption>;
    densities?: ReadonlyArray<AppearanceDensityOption>;
    fontSizeStops?: ReadonlyArray<AppearanceFontSizeStop>;
    minFontSize?: number;
    maxFontSize?: number;
    fontSizeStep?: number;
    defaultFontSize?: number;
    defaultTab?: AppearanceTab;
    title?: string;
    label?: string;
    align?: "start" | "center" | "end";
    inline?: boolean;
    showReset?: boolean;
  }>(),
  {
    mode: "light",
    design: "glass",
    palette: "glacier",
    font: "geist",
    fontSize: 16,
    density: "comfortable",
    bundles: () => [],
    designs: () => DEFAULT_DESIGNS,
    palettes: () => DEFAULT_PALETTES,
    fonts: () => DEFAULT_FONTS,
    densities: () => DEFAULT_DENSITIES,
    fontSizeStops: () => DEFAULT_STOPS,
    minFontSize: 13,
    maxFontSize: 19,
    fontSizeStep: 1,
    defaultFontSize: 16,
    defaultTab: "theme",
    title: "外观设置",
    label: "外观与主题",
    align: "end",
    inline: false,
    showReset: false,
  },
);

const emit = defineEmits<{
  "update:mode": [value: "light" | "dark"];
  "select-bundle": [bundle: AppearanceBundleOption];
  "update:design": [value: string];
  "update:palette": [value: string];
  "update:font": [value: string];
  "update:fontSize": [value: number];
  "update:density": [value: "comfortable" | "compact"];
  reset: [];
}>();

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

const tabOrder: ReadonlyArray<{ id: AppearanceTab; label: string }> = [
  { id: "theme", label: "主题" },
  { id: "style", label: "风格" },
  { id: "typography", label: "字体" },
];

function onTabKeyDown(event: KeyboardEvent, index: number) {
  let targetIndex = -1;
  if (event.key === "ArrowRight") targetIndex = (index + 1) % tabOrder.length;
  else if (event.key === "ArrowLeft") targetIndex = (index - 1 + tabOrder.length) % tabOrder.length;
  else if (event.key === "Home") targetIndex = 0;
  else if (event.key === "End") targetIndex = tabOrder.length - 1;
  if (targetIndex < 0) return;
  event.preventDefault();
  const nextTab = tabOrder[targetIndex].id;
  activeTab.value = nextTab;
  void nextTick(() => tabRefs.value[nextTab]?.focus());
}

const safeMin = computed(() =>
  Number.isFinite(props.minFontSize) && Number.isFinite(props.maxFontSize)
    ? Math.min(props.minFontSize, props.maxFontSize)
    : 13,
);
const safeMax = computed(() =>
  Number.isFinite(props.minFontSize) && Number.isFinite(props.maxFontSize)
    ? Math.max(props.minFontSize, props.maxFontSize)
    : 19,
);
const safeStep = computed(() =>
  Number.isFinite(props.fontSizeStep) && props.fontSizeStep > 0 ? props.fontSizeStep : 1,
);
const safeDefaultFontSize = computed(() => {
  const raw = Number.isFinite(props.defaultFontSize) ? props.defaultFontSize : 16;
  return Math.max(safeMin.value, Math.min(safeMax.value, Math.round(raw)));
});
const safeSize = computed(() => {
  const raw = Number.isFinite(props.fontSize) ? props.fontSize : safeDefaultFontSize.value;
  return Math.max(safeMin.value, Math.min(safeMax.value, Math.round(raw)));
});
const rangeSpan = computed(() => Math.max(1, safeMax.value - safeMin.value));
const fillPercent = computed(() => ((safeSize.value - safeMin.value) / rangeSpan.value) * 100);
const tickCount = computed(() =>
  Math.max(2, Math.floor(rangeSpan.value / safeStep.value) + 1),
);
const activeFontFamily = computed(
  () => props.fonts.find((item) => item.value === props.font)?.family ?? props.fonts[0]?.family,
);
const sizeBadgeLabel = computed(() => {
  const exact = props.fontSizeStops.find((s) => s.value === safeSize.value);
  if (exact) return exact.label;
  if (safeSize.value <= 13) return "极小";
  if (safeSize.value === 15) return "略小";
  if (safeSize.value >= 19) return "特大";
  return `${safeSize.value}px`;
});
const activeDesignLabel = computed(
  () => props.designs.find((d) => d.value === props.design)?.label ?? props.design,
);
const activePaletteLabel = computed(
  () => props.palettes.find((p) => p.value === props.palette)?.label.replace("（默认）", "") ?? props.palette,
);
const activeFontLabel = computed(
  () => props.fonts.find((f) => f.value === props.font)?.label ?? props.font,
);
const activeDensityLabel = computed(
  () => props.densities.find((d) => d.value === props.density)?.label.split("（")[0] ?? props.density,
);

const modeCards = [
  {
    value: "light" as const,
    label: "浅色模式",
    sub: "通透明亮",
    bg: "#f3f6fb",
    surface: "#ffffff",
    rail: "#e2e8f0",
    accent: "#0e63e5",
    line: "#334155",
  },
  {
    value: "dark" as const,
    label: "深色模式",
    sub: "低眩护眼",
    bg: "#0e1118",
    surface: "#1a1f2c",
    rail: "#262d3d",
    accent: "#d4af37",
    line: "#cbd5e1",
  },
];

function bundlePreview(bundle: AppearanceBundleOption): AppearanceBundlePreview {
  if (bundle.preview) return bundle.preview;
  const isDark = bundle.mode === "dark";
  const bg = bundle.swatches?.[0] ?? (isDark ? "#0d111a" : "#eff5fc");
  const accent = bundle.swatches?.[1] ?? (isDark ? "#5cb2ff" : "#0e63e5");
  return {
    bg,
    surface: isDark ? "rgba(255,255,255,0.09)" : "rgba(255,255,255,0.86)",
    accent,
    text: isDark ? "#f1f5f9" : "#1e293b",
    border: isDark ? "rgba(255,255,255,0.16)" : "rgba(15,23,42,0.12)",
    glass: bundle.design === "glass" || bundle.design === "liquid-glass",
  };
}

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
      <span :id="titleId" class="ui-ap-title">{{ title }}</span>
      <div class="ui-ap-tabs" role="tablist" aria-label="外观设置分组">
        <button
          v-for="(tab, tabIdx) in tabOrder"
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
          <div class="ui-ap-section-head">
            <span class="ui-ap-section-label">明暗外观</span>
            <span class="ui-ap-section-meta">{{ mode === "dark" ? "深色" : "浅色" }}</span>
          </div>
          <div class="ui-ap-mode-grid">
            <button
              v-for="item in modeCards"
              :key="item.value"
              type="button"
              class="ui-ap-card"
              :data-active="mode === item.value ? 'true' : undefined"
              :aria-pressed="mode === item.value"
              @click="emit('update:mode', item.value)"
            >
              <span v-if="mode === item.value" class="ui-ap-check" aria-hidden="true">
                <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                  <path d="M2.5 6.3 5 8.8 9.7 3.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </span>
              <div class="ui-ap-mini-win" :style="{ background: item.bg }">
                <div class="ui-ap-mini-bar">
                  <span class="ui-ap-mini-dot" style="background: #f87171" />
                  <span class="ui-ap-mini-dot" style="background: #fbbf24" />
                  <span class="ui-ap-mini-dot" style="background: #34d399" />
                  <span class="ui-ap-mini-pill" :style="{ background: item.accent }" />
                </div>
                <div class="ui-ap-mini-cols">
                  <div class="ui-ap-mini-rail" :style="{ background: item.rail }" />
                  <div class="ui-ap-mini-main" :style="{ background: item.surface }">
                    <span class="ui-ap-mini-line" :style="{ background: item.line }" />
                    <span class="ui-ap-mini-line-short" :style="{ background: item.line }" />
                  </div>
                </div>
              </div>
              <div class="ui-ap-card-caption">
                <span class="ui-ap-card-name">{{ item.label }}</span>
                <span class="ui-ap-card-sub">{{ item.sub }}</span>
              </div>
            </button>
          </div>
        </div>
        <div v-if="bundles.length" class="ui-ap-section">
          <div class="ui-ap-section-head">
            <span class="ui-ap-section-label">精选主题</span>
            <span class="ui-ap-section-meta">点击直切</span>
          </div>
          <div
            class="ui-ap-bundle-grid"
            :data-cols="bundles.length === 4 || bundles.length <= 2 ? '2' : '3'"
          >
            <button
              v-for="bundle in bundles"
              :key="bundle.id"
              type="button"
              class="ui-ap-card"
              :title="bundle.description || bundle.label"
              :data-active="design === bundle.design && palette === bundle.palette && mode === bundle.mode ? 'true' : undefined"
              :aria-pressed="design === bundle.design && palette === bundle.palette && mode === bundle.mode"
              @click="emit('select-bundle', bundle)"
            >
              <span v-if="design === bundle.design && palette === bundle.palette && mode === bundle.mode" class="ui-ap-check" aria-hidden="true">
                <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                  <path d="M2.5 6.3 5 8.8 9.7 3.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </span>
              <div
                class="ui-ap-mini-win"
                :data-glass="bundlePreview(bundle).glass ? 'true' : undefined"
                :style="{ background: bundlePreview(bundle).bg, borderColor: bundlePreview(bundle).border }"
              >
                <div class="ui-ap-mini-bar">
                  <span class="ui-ap-mini-dot" :style="{ background: bundlePreview(bundle).accent }" />
                  <span class="ui-ap-mini-pill" :style="{ background: bundlePreview(bundle).accent }" />
                </div>
                <div class="ui-ap-mini-main" :style="{ background: bundlePreview(bundle).surface, flex: 1 }">
                  <span class="ui-ap-mini-line" :style="{ background: bundlePreview(bundle).text || bundlePreview(bundle).accent }" />
                  <span class="ui-ap-mini-line-short" :style="{ background: bundlePreview(bundle).accent }" />
                </div>
              </div>
              <div class="ui-ap-card-caption">
                <span class="ui-ap-card-name">{{ bundle.label.split('·')[0].trim() }}</span>
              </div>
            </button>
          </div>
        </div>
        <div v-if="palettes.length" class="ui-ap-section">
          <div class="ui-ap-section-head">
            <span class="ui-ap-section-label">主题配色</span>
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
                  <path d="M2.5 6.3 5 8.8 9.7 3.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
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
            <span class="ui-ap-section-label">字体大小</span>
            <span class="ui-ap-size-pill">{{ safeSize }}px · {{ sizeBadgeLabel }}</span>
          </div>
          <div class="ui-ap-slider-row">
            <button type="button" class="ui-ap-step-btn" aria-label="减小字号" :disabled="safeSize <= safeMin" style="font-size: 11px" @click="setFontSize(safeSize - safeStep)">A-</button>
            <div class="ui-ap-range-wrap">
              <div class="ui-ap-range-track" aria-hidden="true"><div class="ui-ap-range-fill" :style="{ width: `${fillPercent}%` }" /></div>
              <div class="ui-ap-range-ticks" aria-hidden="true"><span v-for="i in tickCount" :key="i" class="ui-ap-range-tick" /></div>
              <input
                type="range"
                class="ui-ap-range-input"
                aria-label="调整全站字体大小"
                :aria-valuetext="`${safeSize}px (${sizeBadgeLabel})`"
                :min="safeMin"
                :max="safeMax"
                :step="safeStep"
                :value="safeSize"
                @input="setFontSize(Number(($event.target as HTMLInputElement).value))"
              />
            </div>
            <button type="button" class="ui-ap-step-btn" aria-label="增大字号" :disabled="safeSize >= safeMax" style="font-size: 13px" @click="setFontSize(safeSize + safeStep)">A+</button>
          </div>
        </div>
      </template>
      <template v-else-if="activeTab === 'style'">
        <div v-if="designs.length" class="ui-ap-section">
          <div class="ui-ap-section-head">
            <span class="ui-ap-section-label">视觉语言</span>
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
                  <path d="M2.5 6.3 5 8.8 9.7 3.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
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
        <div v-if="densities.length" class="ui-ap-section">
          <div class="ui-ap-section-head">
            <span class="ui-ap-section-label">信息密度</span>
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
                  <path d="M2.5 6.3 5 8.8 9.7 3.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </span>
              <div class="ui-ap-density-preview" :data-density="item.value">
                <span v-for="i in (item.value === 'compact' ? 3 : 2)" :key="i" class="ui-ap-density-row" />
              </div>
              <div class="ui-ap-card-caption">
                <span class="ui-ap-card-name">{{ item.label.split('（')[0] }}</span>
                <span class="ui-ap-card-sub">{{ item.description ?? (item.value === 'compact' ? '高密度' : '标准间距') }}</span>
              </div>
            </button>
          </div>
        </div>
      </template>
      <template v-else>
        <div class="ui-ap-slider-box">
          <div class="ui-ap-slider-top">
            <span class="ui-ap-section-label">字体大小</span>
            <div style="display: inline-flex; align-items: center; gap: 6px">
              <span class="ui-ap-size-pill">{{ safeSize }}px · {{ sizeBadgeLabel }}</span>
              <button
                v-if="safeSize !== safeDefaultFontSize"
                type="button"
                class="ui-ap-reset-btn"
                @click="setFontSize(safeDefaultFontSize)"
              >
                默认
              </button>
            </div>
          </div>
          <div class="ui-ap-slider-row">
            <button type="button" class="ui-ap-step-btn" aria-label="减小字号" :disabled="safeSize <= safeMin" style="font-size: 11px" @click="setFontSize(safeSize - safeStep)">A-</button>
            <div class="ui-ap-range-wrap">
              <div class="ui-ap-range-track" aria-hidden="true"><div class="ui-ap-range-fill" :style="{ width: `${fillPercent}%` }" /></div>
              <div class="ui-ap-range-ticks" aria-hidden="true"><span v-for="i in tickCount" :key="i" class="ui-ap-range-tick" /></div>
              <input
                type="range"
                class="ui-ap-range-input"
                aria-label="调整全站字体大小"
                :aria-valuetext="`${safeSize}px (${sizeBadgeLabel})`"
                :min="safeMin"
                :max="safeMax"
                :step="safeStep"
                :value="safeSize"
                @input="setFontSize(Number(($event.target as HTMLInputElement).value))"
              />
            </div>
            <button type="button" class="ui-ap-step-btn" aria-label="增大字号" :disabled="safeSize >= safeMax" style="font-size: 13px" @click="setFontSize(safeSize + safeStep)">A+</button>
          </div>
          <div v-if="fontSizeStops.length" class="ui-ap-stops">
            <button v-for="stop in fontSizeStops" :key="stop.value" type="button" class="ui-ap-stop-btn" :data-active="safeSize === stop.value ? 'true' : undefined" :aria-pressed="safeSize === stop.value" @click="setFontSize(stop.value)">
              {{ stop.label }} {{ stop.value }}
            </button>
          </div>
        </div>
        <div class="ui-ap-live-sample" :style="{ fontFamily: activeFontFamily }">
          <span :style="{ fontSize: `${safeSize}px`, fontWeight: 600, lineHeight: 1.35 }">实时字号预览 · {{ safeSize }}px</span>
          <span :style="{ fontSize: `${Math.max(11, safeSize - 3)}px`, opacity: 0.72 }">Requests 1,280 · P90 245ms · 99.8%</span>
        </div>
        <div v-if="fonts.length" class="ui-ap-section">
          <div class="ui-ap-section-head">
            <span class="ui-ap-section-label">字体风格</span>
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
                  <path d="M2.5 6.3 5 8.8 9.7 3.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </span>
              <div class="ui-ap-font-specimen" :style="{ fontFamily: item.family }">
                <span class="ui-ap-font-glyph">{{ item.sample || 'Aa' }}</span>
                <span class="ui-ap-font-demo">中英 0123</span>
              </div>
              <div class="ui-ap-card-caption"><span class="ui-ap-card-name" :style="{ fontFamily: item.family }">{{ item.label }}</span></div>
            </button>
          </div>
        </div>
      </template>
    </div>
    <div class="ui-ap-foot">
      <span>{{ mode === "dark" ? "深色" : "浅色" }} · {{ activeDesignLabel }} · {{ safeSize }}px</span>
      <button v-if="showReset" type="button" class="ui-ap-reset-btn" @click="emit('reset')">恢复默认</button>
    </div>
  </div>
  <UiPopover v-else v-model:open="open" :label="label" side="bottom" :align="align">
    <template #trigger>
      <slot name="trigger">
        <button type="button" class="ui-ap-trigger" :aria-label="label" :aria-expanded="open">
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
      :design="design"
      :palette="palette"
      :font="font"
      :font-size="fontSize"
      :density="density"
      :bundles="bundles"
      :designs="designs"
      :palettes="palettes"
      :fonts="fonts"
      :densities="densities"
      :font-size-stops="fontSizeStops"
      :min-font-size="minFontSize"
      :max-font-size="maxFontSize"
      :font-size-step="fontSizeStep"
      :default-font-size="defaultFontSize"
      :default-tab="defaultTab"
      :title="title"
      :show-reset="showReset"
      @update:mode="emit('update:mode', $event)"
      @select-bundle="emit('select-bundle', $event)"
      @update:design="emit('update:design', $event)"
      @update:palette="emit('update:palette', $event)"
      @update:font="emit('update:font', $event)"
      @update:font-size="emit('update:fontSize', $event)"
      @update:density="emit('update:density', $event)"
      @reset="emit('reset')"
    />
  </UiPopover>
</template>
