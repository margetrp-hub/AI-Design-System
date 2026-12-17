<script lang="ts">
export {
  ALL_BUNDLES,
  ALL_FONTS,
  ALL_PALETTES,
  CURATED_THEME_PACK_IDS,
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
import { computed, getCurrentInstance, useId } from "vue";
import {
  ALL_FONTS,
  ALL_PALETTES,
  DEFAULT_BUNDLES,
  DEFAULT_DENSITIES,
  DEFAULT_DESIGNS,
  DEFAULT_FONTS,
  DEFAULT_FONT_STOPS,
  DEFAULT_PALETTES,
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
    hideMode?: boolean;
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
    hideMode: false,
    modeLocked: false,
    modeLockedHint: undefined,
    design: "astryx",
    palette: "vermilion",
    pack: undefined,
    decoration: undefined,
    font: "geist",
    fontSize: 15,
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
    defaultFontSize: 15,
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

const EN_BUNDLE_LABELS: Record<string, string> = {
  paper: "Paper Ink",
  liquid: "Liquid Glass",
  "frost-gold": "Obsidian Gold",
  ink: "Minimal Grid",
  frost: "Glacier",
  tonal: "Tonal",
  atelier: "Gallery",
  bento: "Bento",
  obsidian: "Obsidian",
  nexus: "Nexus",
  wasteland: "Industrial",
  pop: "Pop Brutal",
};

const BUNDLE_CRAFT_TAGS: Record<string, [string, string]> = {
  paper: ["宣纸衬线", "Paper Serif"],
  liquid: ["磨砂悬浮", "Frosted Glass"],
  "frost-gold": ["曜石鎏金", "Obsidian 24K"],
  ink: ["锐角网格", "Sharp Grid"],
};

const EN_PALETTE_LABELS: Record<string, string> = {
  vermilion: "Vermilion",
  ios: "Sky Blue",
  "black-gold": "Gold",
  jade: "Jade",
  iris: "Iris",
  "neutral-black": "Ink",
};

const EN_FONT_LABELS: Record<string, string> = {
  geist: "Sans",
  "noto-serif": "Serif",
  "plex-mono": "Mono",
  system: "System",
};

const EN_DENSITY_LABELS: Record<string, string> = {
  comfortable: "Comfy",
  compact: "Compact",
};

const EN_STOP_LABELS: Record<number, string> = {
  14: "S",
  15: "M",
  16: "L",
  17: "XL",
};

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
const safeSize = computed(() => metrics.value.safeSize);

const instance = getCurrentInstance();
const themeLocale = useUiLocale();
const resolvedLocale = computed(() => props.locale ?? themeLocale.locale.value ?? "zh-CN");
const isEn = computed(() => String(resolvedLocale.value).toLowerCase().startsWith("en"));
const msg = computed(() =>
  props.locale ? getUiMessages(props.locale).appearance : themeLocale.messages.value.appearance,
);
const resolvedTitle = computed(() => props.title ?? msg.value.title);
const resolvedLabel = computed(() => props.label ?? msg.value.triggerLabel);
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

function labelForBundle(bundle: AppearanceBundleOption): string {
  if (isEn.value) {
    const mapped = EN_BUNDLE_LABELS[bundle.packId ?? bundle.id];
    if (mapped) return mapped;
  }
  return bundle.badge || bundle.label.split("·")[0].trim();
}

function craftTagForBundle(bundle: AppearanceBundleOption): string {
  const pair = BUNDLE_CRAFT_TAGS[bundle.packId ?? bundle.id];
  if (!pair) return "";
  return isEn.value ? pair[1] : pair[0];
}

function labelForPalette(item: AppearancePaletteOption): string {
  if (isEn.value && EN_PALETTE_LABELS[item.value]) return EN_PALETTE_LABELS[item.value];
  return item.label.replace("（默认）", "");
}

function labelForFont(item: AppearanceFontOption): string {
  if (isEn.value && EN_FONT_LABELS[item.value]) return EN_FONT_LABELS[item.value];
  return item.label;
}

function labelForDensity(item: AppearanceDensityOption): string {
  if (isEn.value && EN_DENSITY_LABELS[item.value]) return EN_DENSITY_LABELS[item.value];
  return item.label.split("（")[0];
}

function labelForStop(stop: AppearanceFontSizeStop): string {
  if (isEn.value && EN_STOP_LABELS[stop.value]) return EN_STOP_LABELS[stop.value];
  return stop.label;
}

const activePaletteLabel = computed(() => {
  const found =
    props.palettes.find((p) => p.value === props.palette) ??
    ALL_PALETTES.find((p) => p.value === props.palette);
  return found ? labelForPalette(found) : props.palette;
});

const activeFontLabel = computed(() => {
  const found =
    props.fonts.find((f) => f.value === props.font) ??
    ALL_FONTS.find((f) => f.value === props.font);
  return found ? labelForFont(found) : props.font;
});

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
      shortLabel: labelForBundle(bundle),
      craftTag: craftTagForBundle(bundle),
      packKey: bundle.packId ?? bundle.id,
      active,
    };
  });
});

const activeThemeShortLabel = computed(() => {
  const activeEntry = resolvedBundles.value.find((e) => e.active);
  if (activeEntry) return activeEntry.shortLabel;
  return activePaletteLabel.value;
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
      <div v-if="!hideMode" class="ui-ap-mode-icons" role="group" :aria-label="msg.modeGroupLabel">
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
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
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
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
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
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="2" y="3" width="20" height="14" rx="2" />
            <path d="M8 21h8M12 17v4" />
          </svg>
        </button>
      </div>
    </div>

    <div class="ui-ap-body">
      <p v-if="!hideMode && modeLocked" class="ui-ap-mode-lock-hint" role="note">
        {{ modeLockedHint || msg.modeLockedDefault }}
      </p>

      <div v-if="resolvedBundles.length" class="ui-ap-section">
        <div class="ui-ap-section-head">
          <span class="ui-ap-section-label">{{ msg.bundlesLabel }}</span>
          <span class="ui-ap-section-meta">{{ activeThemeShortLabel }}</span>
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
              :data-pack="entry.packKey"
              :data-design="entry.bundle.design"
              :data-glass="entry.preview.glass ? 'true' : undefined"
              :data-dark-lock="entry.bundle.previewDarkLock ? 'true' : undefined"
              :style="{ background: entry.preview.bg, borderColor: entry.preview.border }"
            >
              <div class="ui-ap-mini-bar">
                <span class="ui-ap-mini-dot" :style="{ background: entry.preview.accent }" />
                <span class="ui-ap-mini-dot-muted" :style="{ background: entry.preview.text || entry.preview.accent }" />
                <span class="ui-ap-mini-pill" :style="{ background: entry.preview.accent }" />
              </div>
              <div class="ui-ap-mini-cols">
                <span class="ui-ap-mini-rail" :style="{ background: entry.preview.surface }" />
                <div class="ui-ap-mini-main" :style="{ background: entry.preview.surface }">
                  <span class="ui-ap-mini-line" :style="{ background: entry.preview.text || entry.preview.accent }" />
                  <span class="ui-ap-mini-line-short" :style="{ background: entry.preview.accent }" />
                </div>
              </div>
            </div>
            <div class="ui-ap-card-caption">
              <span class="ui-ap-card-name">{{ entry.shortLabel }}</span>
              <span v-if="entry.craftTag" class="ui-ap-card-sub">{{ entry.craftTag }}</span>
            </div>
          </button>
        </div>
      </div>

      <div v-if="palettes.length" class="ui-ap-section">
        <div class="ui-ap-section-head">
          <span class="ui-ap-section-label">{{ msg.palettesLabel }}</span>
          <span class="ui-ap-section-meta">{{ activePaletteLabel }}</span>
        </div>
        <div class="ui-ap-swatch-row" role="group" :aria-label="msg.palettesLabel">
          <button
            v-for="item in palettes"
            :key="item.value"
            type="button"
            class="ui-ap-swatch-dot"
            :data-active="palette === item.value ? 'true' : undefined"
            :aria-pressed="palette === item.value"
            :aria-label="labelForPalette(item)"
            :title="labelForPalette(item)"
            :style="{
              background: item.accent
                ? `linear-gradient(135deg, ${item.swatch}, ${item.accent})`
                : item.swatch,
            }"
            @click="emit('update:palette', item.value)"
          >
            <svg v-if="palette === item.value" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path :d="CHECK_PATH" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </div>
      </div>

      <div class="ui-ap-compact-controls">
        <div v-if="fontSizeStops.length" class="ui-ap-compact-row">
          <span class="ui-ap-section-label">{{ msg.fontSizeLabel }}</span>
          <div class="ui-ap-seg-group" role="group" :aria-label="msg.fontSizeLabel">
            <button
              v-for="stop in fontSizeStops"
              :key="stop.value"
              type="button"
              class="ui-ap-seg-btn"
              :data-active="safeSize === stop.value ? 'true' : undefined"
              :aria-pressed="safeSize === stop.value"
              :title="`${stop.value}px`"
              @click="setFontSize(stop.value)"
            >
              {{ labelForStop(stop) }}
            </button>
          </div>
        </div>

        <div v-if="fonts.length" class="ui-ap-compact-row">
          <span class="ui-ap-section-label">{{ msg.fontsLabel }}</span>
          <div class="ui-ap-seg-group" role="group" :aria-label="msg.fontsLabel">
            <button
              v-for="item in fonts"
              :key="item.value"
              type="button"
              class="ui-ap-seg-btn"
              :style="{ fontFamily: item.family }"
              :data-active="font === item.value ? 'true' : undefined"
              :aria-pressed="font === item.value"
              @click="emit('update:font', item.value)"
            >
              {{ labelForFont(item) }}
            </button>
          </div>
        </div>

        <div v-if="densities.length" class="ui-ap-compact-row">
          <span class="ui-ap-section-label">{{ msg.densitiesLabel }}</span>
          <div class="ui-ap-seg-group" role="group" :aria-label="msg.densitiesLabel">
            <button
              v-for="item in densities"
              :key="item.value"
              type="button"
              class="ui-ap-seg-btn"
              :data-active="density === item.value ? 'true' : undefined"
              :aria-pressed="density === item.value"
              @click="emit('update:density', item.value)"
            >
              {{ labelForDensity(item) }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="ui-ap-foot">
      <span>{{ activeThemeShortLabel }} · {{ activeFontLabel }} · {{ safeSize }}px</span>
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
      :hide-mode="hideMode"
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
