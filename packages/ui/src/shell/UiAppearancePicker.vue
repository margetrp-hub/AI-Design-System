<script lang="ts">
export {
  DEFAULT_BUNDLES,
  DEFAULT_FONT_STOPS,
  DEFAULT_FONT_SIZE_STOPS,
  DEFAULT_DENSITIES,
  DEFAULT_DESIGNS,
  DEFAULT_PALETTES,
  DEFAULT_FONTS,
  type AppearanceTab,
  type AppearanceBundlePreview,
  type AppearanceBundleOption,
  type AppearanceDesignOption,
  type AppearancePaletteOption,
  type AppearanceFontOption,
  type AppearanceDensityOption,
  type AppearanceFontSizeStop,
} from "@ai-design-system/tokens/appearance-presets";
</script>
<script setup lang="ts">
import { computed, nextTick, ref, useId, watch } from "vue";
import {
  APPEARANCE_MODE_CARDS,
  APPEARANCE_TAB_ORDER,
  DEFAULT_DENSITIES,
  DEFAULT_DESIGNS,
  DEFAULT_FONTS,
  DEFAULT_FONT_STOPS,
  DEFAULT_PALETTES,
  formatAppearanceFontSizeTag,
  normalizeAppearanceFontMetrics,
  resolveAppearanceBundlePreview,
  type AppearanceBundleOption,
  type AppearanceDensityOption,
  type AppearanceDesignOption,
  type AppearanceFontOption,
  type AppearanceFontSizeStop,
  type AppearancePaletteOption,
  type AppearanceTab,
} from "@ai-design-system/tokens/appearance-presets";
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
    fontSizeStops: () => DEFAULT_FONT_STOPS,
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

const activeFontFamily = computed(
  () => props.fonts.find((item) => item.value === props.font)?.family ?? props.fonts[0]?.family,
);
const sizeBadgeLabel = computed(() =>
  formatAppearanceFontSizeTag(safeSize.value, props.fontSizeStops),
);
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

const resolvedBundles = computed(() =>
  props.bundles.map((bundle) => ({
    bundle,
    preview: resolveAppearanceBundlePreview(bundle),
    shortLabel: bundle.label.split("·")[0].trim(),
    active:
      props.design === bundle.design &&
      props.palette === bundle.palette &&
      props.mode === bundle.mode,
  })),
);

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
          v-for="(tab, tabIdx) in APPEARANCE_TAB_ORDER"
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
              v-for="item in APPEARANCE_MODE_CARDS"
              :key="item.value"
              type="button"
              class="ui-ap-card"
              :data-active="mode === item.value ? 'true' : undefined"
              :aria-pressed="mode === item.value"
              @click="emit('update:mode', item.value)"
            >
              <span v-if="mode === item.value" class="ui-ap-check" aria-hidden="true">
                <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                  <path :d="CHECK_PATH" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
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
        <div v-if="resolvedBundles.length" class="ui-ap-section">
          <div class="ui-ap-section-head">
            <span class="ui-ap-section-label">精选主题</span>
            <span class="ui-ap-section-meta">点击直切</span>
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
                  <path :d="CHECK_PATH" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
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
                  <path :d="CHECK_PATH" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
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
