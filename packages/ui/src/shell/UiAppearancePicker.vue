<script lang="ts">
export {
  ALL_BUNDLES,
  ALL_FONTS,
  ALL_PALETTES,
  CURATED_THEME_PACK_IDS,
  DEFAULT_AMBIENT_MODES,
  DEFAULT_BUNDLES,
  DEFAULT_DECORATIONS,
  DEFAULT_FONT_STOPS,
  DEFAULT_FONT_SIZE_STOPS,
  DEFAULT_DENSITIES,
  DEFAULT_DESIGNS,
  DEFAULT_GLASS_VARIANTS,
  DEFAULT_PALETTES,
  DEFAULT_FONTS,
  DEFAULT_SIDEBAR_VARIANTS,
  EXTENDED_BUNDLES,
  LEGACY_THEME_PACK_ALIASES,
  THEME_PACKS,
  THEME_PACK_LIST,
  THEME_PRESETS,
  applyAppearanceToRoot,
  pickAppearanceBundles,
  resolveAllowedThemePack,
  resolveThemePack,
  suppressThemeSwitchTransitions,
  withThemeTransition,
  type AmbientBreath,
  type AppearanceAmbientOption,
  type AppearanceTab,
  type AppearanceBundlePreview,
  type AppearanceBundleOption,
  type AppearanceDecorationOption,
  type AppearanceDesignOption,
  type AppearanceGlassVariantOption,
  type AppearancePaletteOption,
  type AppearanceFontOption,
  type AppearanceDensityOption,
  type AppearanceFontSizeStop,
  type AppearanceRootState,
  type AppearanceSidebarVariantOption,
  type ApplyAppearanceOptions,
  type SidebarVariant,
  type ThemePackName,
  type ThemePackOption,
} from "@ai-design-system/tokens/appearance-presets";
</script>
<script setup lang="ts">
import { computed, getCurrentInstance, onMounted, onUnmounted, ref, useId, useSlots, watch } from "vue";
import {
  ALL_BUNDLES,
  ALL_FONTS,
  ALL_PALETTES,
  DEFAULT_AMBIENT_MODES,
  DEFAULT_BUNDLES,
  DEFAULT_DENSITIES,
  DEFAULT_DESIGNS,
  DEFAULT_FONTS,
  DEFAULT_FONT_STOPS,
  DEFAULT_GLASS_VARIANTS,
  DEFAULT_PALETTES,
  DEFAULT_SIDEBAR_VARIANTS,
  applyAppearanceToRoot,
  normalizeAppearanceFontMetrics,
  resolveAppearanceBundlePreview,
  suppressThemeSwitchTransitions,
  type AmbientBreath,
  type AppearanceAmbientOption,
  type AppearanceBundleOption,
  type AppearanceDecorationOption,
  type AppearanceDensityOption,
  type AppearanceDesignOption,
  type AppearanceFontOption,
  type AppearanceFontSizeStop,
  type AppearanceGlassVariantOption,
  type AppearancePaletteOption,
  type AppearanceSidebarVariantOption,
  type AppearanceTab,
  type SidebarVariant,
} from "@ai-design-system/tokens/appearance-presets";
import { getUiMessages, type UiLocale } from "@ai-design-system/tokens/i18n";
import { useUiLocale } from "../core/theme";
import UiDrawer from "../overlay/UiDrawer.vue";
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
    glassVariant?: "clear" | "regular" | "tinted";
    transparency?: number;
    forceGlass?: boolean;
    showGlassControls?: boolean;
    font?: string;
    fontSize?: number;
    density?: "comfortable" | "compact";
    sidebarVariant?: SidebarVariant;
    sidebarVariants?: ReadonlyArray<AppearanceSidebarVariantOption>;
    showSidebarControls?: boolean;
    ambientBreath?: AmbientBreath;
    ambientModes?: ReadonlyArray<AppearanceAmbientOption>;
    showAmbientControl?: boolean;
    bundles?: ReadonlyArray<AppearanceBundleOption>;
    moreBundles?: ReadonlyArray<AppearanceBundleOption>;
    showMoreBundles?: boolean;
    defaultMoreOpen?: boolean;
    transition?: boolean;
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
    glassVariant: undefined,
    transparency: undefined,
    forceGlass: undefined,
    showGlassControls: undefined,
    font: "geist",
    fontSize: 15,
    density: "comfortable",
    sidebarVariant: undefined,
    sidebarVariants: () => DEFAULT_SIDEBAR_VARIANTS,
    showSidebarControls: false,
    ambientBreath: undefined,
    ambientModes: () => DEFAULT_AMBIENT_MODES,
    showAmbientControl: false,
    // Theme pack is the sole style entry by default; accent/font layers stay opt-in via explicit props.
    bundles: () => ALL_BUNDLES,
    moreBundles: undefined,
    showMoreBundles: false,
    defaultMoreOpen: false,
    transition: true,
    designs: () => DEFAULT_DESIGNS,
    palettes: () => [],
    decorations: undefined,
    fonts: () => [],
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
  "update:glassVariant": [value: "clear" | "regular" | "tinted"];
  "update:transparency": [value: number];
  "update:font": [value: string];
  "update:fontSize": [value: number];
  "update:density": [value: "comfortable" | "compact"];
  "update:sidebarVariant": [value: SidebarVariant];
  "update:ambientBreath": [value: AmbientBreath];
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

const SHORT_ZH_FONT_LABELS: Record<string, string> = {
  system: "系统",
  manrope: "人文",
  "noto-sans": "黑体",
  wenkai: "文楷",
  "space-grotesk": "几何",
  fraunces: "雕版",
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
const slots = useSlots();
const moreOpen = ref(props.defaultMoreOpen);
const moreDrawerId = `${baseId}-more`;
const atmosphereOpen = ref(false);
const atmosphereDrawerId = `${baseId}-atmosphere`;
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

function guardThemeSwitch() {
  if (props.transition !== false) suppressThemeSwitchTransitions();
}

function selectModePref(next: "light" | "dark" | "system") {
  if (props.modeLocked) return;
  guardThemeSwitch();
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

function selectBundle(bundle: AppearanceBundleOption) {
  guardThemeSwitch();
  emit("select-bundle", bundle);
}

function selectPalette(value: string) {
  guardThemeSwitch();
  emit("update:palette", value);
}

const GLASS_PRESET_FROST: Record<"clear" | "regular" | "tinted", number> = {
  clear: 14,
  regular: 48,
  tinted: 84,
};

function frostToGlassVariant(frost: number): "clear" | "regular" | "tinted" {
  if (frost <= 33) return "clear";
  if (frost <= 68) return "regular";
  return "tinted";
}

function clampTransparencyValue(v: number | undefined, fallback = 86): number {
  const n = v !== undefined && Number.isFinite(v) ? v : fallback;
  return Math.max(0, Math.min(100, Math.round(n)));
}

const localGlassVariant = ref<"clear" | "regular" | "tinted">(props.glassVariant ?? "clear");
const localTransparency = ref<number>(clampTransparencyValue(props.transparency, 86));
const localDecoration = ref<string>(props.decoration ?? "none");
const localSidebarVariant = ref<SidebarVariant>(props.sidebarVariant ?? "floating-islands");
const localAmbientBreath = ref<AmbientBreath>(props.ambientBreath ?? "soft");
const glassMetaRef = ref<HTMLElement | null>(null);
const glassValRef = ref<HTMLElement | null>(null);
const glassRangeRef = ref<HTMLInputElement | null>(null);
const glassSegGroupRef = ref<HTMLElement | null>(null);
let isDraggingGlass = false;
let transparencyRaf = 0;
let pendingFrostValue: number | null = null;
let dragLastVariant: "clear" | "regular" | "tinted" | null = null;
let dragTargetRoots: HTMLElement[] = [];
let detachDragWindowListeners: (() => void) | null = null;

function collectGlassRoots(): HTMLElement[] {
  if (typeof document === "undefined") return [];
  const roots = new Set<HTMLElement>([document.documentElement]);
  document.querySelectorAll<HTMLElement>(".ui-theme").forEach((el) => roots.add(el));
  return Array.from(roots);
}

function labelForGlassTier(tier: "clear" | "regular" | "tinted"): string {
  return tier === "clear"
    ? msg.value.glassClear
    : tier === "regular"
      ? msg.value.glassRegular
      : msg.value.glassTinted;
}

function applyGlassFrostFast(frost: number, roots: HTMLElement[], forceVariant = false) {
  if (typeof document === "undefined") return;
  const clampedFrost = Math.max(0, Math.min(100, Math.round(frost)));
  const tint = `${clampedFrost}%`;
  const frostRatio = String(clampedFrost / 100);
  const nextVariant = frostToGlassVariant(clampedFrost);
  const variantChanged = forceVariant || dragLastVariant !== nextVariant;
  dragLastVariant = nextVariant;
  const list = roots.length ? roots : collectGlassRoots();
  for (const el of list) {
    el.style.setProperty("--ui-glass-tint", tint);
    el.style.setProperty("--ui-glass-frost", frostRatio);
    if (props.forceGlass === false) {
      el.removeAttribute("data-ui-force-glass");
    } else {
      el.setAttribute("data-ui-force-glass", "true");
    }
    if (variantChanged) {
      el.setAttribute("data-ui-glass", nextVariant);
    }
  }
  if (variantChanged && glassSegGroupRef.value) {
    glassSegGroupRef.value.querySelectorAll<HTMLButtonElement>("[data-glass-tier]").forEach((btn) => {
      const active = btn.dataset.glassTier === nextVariant;
      if (active) btn.setAttribute("data-active", "true");
      else btn.removeAttribute("data-active");
      btn.setAttribute("aria-pressed", String(active));
    });
  }
}

function scheduleGlassFrostFast(frost: number) {
  pendingFrostValue = frost;
  if (typeof window === "undefined" || typeof window.requestAnimationFrame !== "function") {
    applyGlassFrostFast(frost, dragTargetRoots);
    return;
  }
  if (transparencyRaf) return;
  transparencyRaf = window.requestAnimationFrame(() => {
    transparencyRaf = 0;
    if (pendingFrostValue !== null) {
      applyGlassFrostFast(pendingFrostValue, dragTargetRoots);
    }
  });
}

function endTransparencyDrag(commit = true) {
  if (detachDragWindowListeners) {
    detachDragWindowListeners();
    detachDragWindowListeners = null;
  }
  if (transparencyRaf && typeof window !== "undefined") {
    window.cancelAnimationFrame(transparencyRaf);
    transparencyRaf = 0;
  }
  const wasDragging = isDraggingGlass;
  isDraggingGlass = false;
  if (typeof document !== "undefined") {
    document.documentElement.removeAttribute("data-ui-glass-dragging");
  }
  const finalFrost = pendingFrostValue;
  pendingFrostValue = null;
  const roots = dragTargetRoots;
  dragTargetRoots = [];
  dragLastVariant = null;
  if (!wasDragging || finalFrost === null) return;
  const finalTransparency = Math.max(0, Math.min(100, 100 - Math.round(finalFrost)));
  const finalVariant = frostToGlassVariant(finalFrost);
  applyGlassFrostFast(finalFrost, roots, true);
  localTransparency.value = finalTransparency;
  localGlassVariant.value = finalVariant;
  if (commit) {
    emit("update:glassVariant", finalVariant);
    emit("update:transparency", finalTransparency);
    if (!instance?.vnode.props?.["onUpdate:glassVariant"] && !instance?.vnode.props?.["onUpdate:transparency"]) {
      applyAppearanceToRoot({ glassVariant: finalVariant, transparency: finalTransparency });
    }
  }
}

function handleTransparencyPointerDown() {
  isDraggingGlass = true;
  dragTargetRoots = collectGlassRoots();
  dragLastVariant = activeGlassVariant.value;
  if (typeof document !== "undefined") {
    document.documentElement.setAttribute("data-ui-glass-dragging", "true");
  }
  if (typeof window !== "undefined") {
    if (detachDragWindowListeners) detachDragWindowListeners();
    const onEnd = () => endTransparencyDrag(true);
    window.addEventListener("pointerup", onEnd, { once: true });
    window.addEventListener("pointercancel", onEnd, { once: true });
    detachDragWindowListeners = () => {
      window.removeEventListener("pointerup", onEnd);
      window.removeEventListener("pointercancel", onEnd);
    };
  }
}

onUnmounted(() => {
  endTransparencyDrag(false);
});

watch(
  () => props.glassVariant,
  (v) => {
    if (!isDraggingGlass && v) localGlassVariant.value = v;
  },
);
watch(
  () => props.transparency,
  (v) => {
    if (!isDraggingGlass && v !== undefined && Number.isFinite(v)) {
      localTransparency.value = clampTransparencyValue(v, 86);
    }
  },
);
watch(
  () => props.decoration,
  (next) => {
    if (next !== undefined) localDecoration.value = next;
  },
);
watch(
  () => props.sidebarVariant,
  (next) => {
    if (next !== undefined) localSidebarVariant.value = next;
  },
);
watch(
  () => props.ambientBreath,
  (next) => {
    if (next !== undefined) localAmbientBreath.value = next;
  },
);
watch(
  () => props.forceGlass,
  (next) => {
    if (next === undefined || typeof document === "undefined") return;
    for (const el of collectGlassRoots()) {
      if (next) el.setAttribute("data-ui-force-glass", "true");
      else el.removeAttribute("data-ui-force-glass");
    }
  },
  { immediate: true },
);
const activeDecoration = computed(() => props.decoration ?? localDecoration.value);
const resolvedDecorations = computed<ReadonlyArray<AppearanceDecorationOption>>(
  () => props.decorations ?? [],
);
const activeSidebarVariant = computed<SidebarVariant>(() => props.sidebarVariant ?? localSidebarVariant.value);
const activeAmbientBreath = computed<AmbientBreath>(() => props.ambientBreath ?? localAmbientBreath.value);
const EN_SIDEBAR_LABELS: Record<string, string> = {
  classic: "Classic",
  "floating-islands": "Islands",
  frameless: "Open",
  "magnetic-rail": "Rail",
  "spatial-capsule": "Pill",
  "fluid-ribbon": "Ribbon",
};
function labelForSidebarVariant(item: AppearanceSidebarVariantOption): string {
  if (isEn.value && EN_SIDEBAR_LABELS[item.value]) return EN_SIDEBAR_LABELS[item.value];
  return item.label;
}
function labelForAmbientMode(item: AppearanceAmbientOption): string {
  return item.value === "off" ? msg.value.ambientOff : msg.value.ambientSoft;
}
const activeSidebarVariantLabel = computed(() => {
  const found = props.sidebarVariants.find((item) => item.value === activeSidebarVariant.value);
  return found ? labelForSidebarVariant(found) : activeSidebarVariant.value;
});
function selectSidebarVariant(next: SidebarVariant) {
  localSidebarVariant.value = next;
  emit("update:sidebarVariant", next);
  if (!instance?.vnode.props?.["onUpdate:sidebarVariant"]) {
    applyAppearanceToRoot({ sidebarVariant: next });
  }
}
function selectAmbientBreath(next: AmbientBreath) {
  localAmbientBreath.value = next;
  emit("update:ambientBreath", next);
  if (!instance?.vnode.props?.["onUpdate:ambientBreath"]) {
    applyAppearanceToRoot({ ambientBreath: next });
  }
}
const EN_DECORATION_LABELS: Record<string, string> = {
  none: "None",
  gradient: "Gradient",
  aurora: "Aurora",
  fluted: "Fluted",
  grid: "Grid",
  paper: "Paper",
  brushed: "Brushed",
  halftone: "Halftone",
};
function labelForDecoration(item: AppearanceDecorationOption): string {
  if (isEn.value && EN_DECORATION_LABELS[item.value]) return EN_DECORATION_LABELS[item.value];
  return item.label;
}
const activeDecorationLabel = computed(() => {
  const found = resolvedDecorations.value.find((item) => item.value === activeDecoration.value);
  return found ? labelForDecoration(found) : activeDecoration.value;
});
const hasAmbientControl = computed(() => props.showAmbientControl && props.ambientModes.length > 0);
const activeAmbientLabel = computed(() =>
  activeAmbientBreath.value === "off" ? msg.value.ambientOff : msg.value.ambientSoft,
);
function selectDecoration(next: string) {
  guardThemeSwitch();
  localDecoration.value = next;
  emit("update:decoration", next);
  if (!instance?.vnode.props?.["onUpdate:decoration"]) {
    applyAppearanceToRoot({ decoration: next });
  }
}
const activeGlassVariant = computed<"clear" | "regular" | "tinted">(() => props.glassVariant ?? localGlassVariant.value);
const activeTransparency = computed<number>(() =>
  clampTransparencyValue(props.transparency ?? localTransparency.value, 86),
);
const activeFrost = computed<number>(() => Math.max(0, Math.min(100, 100 - activeTransparency.value)));
const glassFillPct = computed(() => `${activeFrost.value}%`);
const isLiquidGlassActive = computed(() => {
  if (props.showGlassControls === false) return false;
  if (props.showGlassControls === true) return true;
  return props.pack === "liquid" || props.design === "ios";
});
const glassVariantOptions = computed<ReadonlyArray<{ value: "clear" | "regular" | "tinted"; label: string }>>(() =>
  DEFAULT_GLASS_VARIANTS.map((opt: AppearanceGlassVariantOption) => ({
    value: opt.value,
    label: labelForGlassTier(opt.value),
  })),
);
const activeGlassMeta = computed(() => `${labelForGlassTier(activeGlassVariant.value)} · ${activeFrost.value}%`);
function selectGlassVariant(next: "clear" | "regular" | "tinted") {
  const nextFrost = GLASS_PRESET_FROST[next];
  const nextTransparency = 100 - nextFrost;
  localGlassVariant.value = next;
  localTransparency.value = nextTransparency;
  applyGlassFrostFast(nextFrost, collectGlassRoots(), true);
  emit("update:glassVariant", next);
  emit("update:transparency", nextTransparency);
  if (!instance?.vnode.props?.["onUpdate:glassVariant"]) {
    applyAppearanceToRoot({ glassVariant: next, transparency: nextTransparency });
  }
}
function handleTransparencyInput(event: Event) {
  const target = event.target as HTMLInputElement;
  const raw = Number(target.value);
  if (!Number.isFinite(raw)) return;
  const frost = Math.max(0, Math.min(100, Math.round(raw)));
  const nextTransparency = 100 - frost;
  const nextVariant = frostToGlassVariant(frost);
  if (isDraggingGlass) {
    target.style.setProperty("--ap-fill", `${frost}%`);
    if (glassValRef.value) glassValRef.value.textContent = `${frost}%`;
    if (glassMetaRef.value) glassMetaRef.value.textContent = `${labelForGlassTier(nextVariant)} · ${frost}%`;
    scheduleGlassFrostFast(frost);
    return;
  }
  localTransparency.value = nextTransparency;
  localGlassVariant.value = nextVariant;
  applyGlassFrostFast(frost, collectGlassRoots(), true);
  emit("update:glassVariant", nextVariant);
  emit("update:transparency", nextTransparency);
  if (!instance?.vnode.props?.["onUpdate:transparency"]) {
    applyAppearanceToRoot({ glassVariant: nextVariant, transparency: nextTransparency });
  }
}
function handleTransparencyChange(event: Event) {
  const raw = Number((event.target as HTMLInputElement).value);
  if (Number.isFinite(raw)) {
    pendingFrostValue = Math.max(0, Math.min(100, Math.round(raw)));
  }
  if (isDraggingGlass) {
    endTransparencyDrag(true);
  }
}

function handleReset() {
  endTransparencyDrag(false);
  guardThemeSwitch();
  localGlassVariant.value = "clear";
  localTransparency.value = 86;
  localDecoration.value = "none";
  localSidebarVariant.value = "floating-islands";
  localAmbientBreath.value = "soft";
  emit("reset");
}

function labelForBundle(bundle: AppearanceBundleOption): string {
  if (isEn.value) {
    const mapped = EN_BUNDLE_LABELS[bundle.packId ?? bundle.id];
    if (mapped) return mapped;
  }
  return bundle.badge || bundle.label.split("·")[0].trim();
}

function labelForPalette(item: AppearancePaletteOption): string {
  if (isEn.value && EN_PALETTE_LABELS[item.value]) return EN_PALETTE_LABELS[item.value];
  return item.label.replace("（默认）", "");
}

function labelForFont(item: AppearanceFontOption): string {
  if (isEn.value && EN_FONT_LABELS[item.value]) return EN_FONT_LABELS[item.value];
  return SHORT_ZH_FONT_LABELS[item.value] || item.label;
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

function mapBundleEntries(list: ReadonlyArray<AppearanceBundleOption>) {
  const pairCounts = new Map<string, number>();
  for (const b of list) {
    const k = `${b.design}::${b.palette}`;
    pairCounts.set(k, (pairCounts.get(k) ?? 0) + 1);
  }
  return list.map((bundle) => {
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
      packKey: bundle.packId ?? bundle.id,
      active,
    };
  });
}

const resolvedBundles = computed(() => mapBundleEntries(props.bundles));

const resolvedMoreBundles = computed(() => {
  const source =
    props.moreBundles ??
    (props.showMoreBundles
      ? ALL_BUNDLES.filter(
          (item) => !props.bundles.some((b) => (b.packId ?? b.id) === (item.packId ?? item.id)),
        )
      : []);
  return mapBundleEntries(source);
});

const hasMoreSection = computed(
  () => resolvedMoreBundles.value.length > 0 || Boolean(slots.more),
);

const activeThemeShortLabel = computed(() => {
  const activeEntry =
    resolvedBundles.value.find((e) => e.active) ??
    resolvedMoreBundles.value.find((e) => e.active);
  if (activeEntry) return activeEntry.shortLabel;
  if (props.pack) {
    const fallbackPack = ALL_BUNDLES.find((b) => (b.packId ?? b.id) === props.pack);
    if (fallbackPack) return labelForBundle(fallbackPack);
  }
  return activePaletteLabel.value;
});

function setFontSize(next: number) {
  if (!Number.isFinite(next)) return;
  const clamped = Math.max(safeMin.value, Math.min(safeMax.value, next));
  emit("update:fontSize", clamped);
}

const moreToggleRef = ref<HTMLButtonElement | null>(null);
const panelRef = ref<HTMLElement | null>(null);
const isMobileSheet = ref(false);
let mobileMql: MediaQueryList | null = null;
const handleMobileMql = (e: MediaQueryListEvent) => {
  isMobileSheet.value = e.matches;
};
onMounted(() => {
  panelRef.value
    ?.querySelector('.ui-ap-card[data-active="true"]')
    ?.scrollIntoView({ block: "nearest" });
  if (!props.inline && typeof window !== "undefined" && typeof window.matchMedia === "function") {
    mobileMql = window.matchMedia("(max-width: 640px)");
    isMobileSheet.value = mobileMql.matches;
    mobileMql.addEventListener?.("change", handleMobileMql);
  }
});
onUnmounted(() => {
  mobileMql?.removeEventListener?.("change", handleMobileMql);
});

function rovingTabIndex(isActive: boolean, index: number, hasAnyActive: boolean): number {
  return isActive || (!hasAnyActive && index === 0) ? 0 : -1;
}

const hasActiveMainBundle = computed(() => resolvedBundles.value.some((e) => e.active));
const hasActiveMoreBundle = computed(() => resolvedMoreBundles.value.some((e) => e.active));
const hasActivePalette = computed(() => props.palettes.some((p) => p.value === props.palette));
const hasActiveStop = computed(() => props.fontSizeStops.some((s) => s.value === safeSize.value));
const hasActiveFont = computed(() => props.fonts.some((f) => f.value === props.font));
const hasActiveDensity = computed(() => props.densities.some((d) => d.value === props.density));
const hasActiveDecoration = computed(() =>
  resolvedDecorations.value.some((d) => d.value === activeDecoration.value),
);
const hasActiveSidebarVariant = computed(() =>
  props.sidebarVariants.some((s) => s.value === activeSidebarVariant.value),
);
const hasActiveAmbient = computed(() =>
  props.ambientModes.some((a) => a.value === activeAmbientBreath.value),
);

function handlePanelKeyDown(event: KeyboardEvent) {
  const panel = event.currentTarget as HTMLElement | null;
  if (event.key === "Escape") {
    if (moreOpen.value && !panel?.closest(".ui-popover, .ui-dialog")) {
      event.preventDefault();
      event.stopPropagation();
      moreOpen.value = false;
      moreToggleRef.value?.focus();
    }
    return;
  }
  if (
    !["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp", "Home", "End"].includes(
      event.key,
    )
  ) {
    return;
  }
  const btn = (event.target as HTMLElement | null)?.closest(
    "button:not(:disabled)",
  ) as HTMLButtonElement | null;
  const group = btn?.closest(
    ".ui-ap-mode-icons, .ui-ap-bundle-grid, .ui-ap-swatch-row, .ui-ap-seg-group",
  ) as HTMLElement | null;
  if (!btn || !group) return;
  const items = Array.from(
    group.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"),
  );
  const idx = items.indexOf(btn);
  if (idx < 0 || items.length < 2) return;

  event.preventDefault();
  const len = items.length;
  const isGrid = group.classList.contains("ui-ap-bundle-grid");
  const cols = isGrid ? Number(group.dataset.cols) || 3 : 1;
  let nextIdx = idx;

  if (event.key === "Home") nextIdx = 0;
  else if (event.key === "End") nextIdx = len - 1;
  else if (event.key === "ArrowRight") nextIdx = (idx + 1) % len;
  else if (event.key === "ArrowLeft") nextIdx = (idx - 1 + len) % len;
  else if (event.key === "ArrowDown") {
    nextIdx = isGrid ? (idx + cols < len ? idx + cols : idx % cols) : (idx + 1) % len;
  } else if (event.key === "ArrowUp") {
    nextIdx = isGrid
      ? idx - cols >= 0
        ? idx - cols
        : Math.min(len - 1, Math.floor((len - 1) / cols) * cols + (idx % cols))
      : (idx - 1 + len) % len;
  }

  const nextBtn = items[nextIdx];
  if (!nextBtn) return;
  for (const el of items) el.tabIndex = el === nextBtn ? 0 : -1;
  nextBtn.focus();
}
</script>
<template>
  <div
    v-if="inline"
    ref="panelRef"
    class="ui-ap-panel"
    role="region"
    :aria-labelledby="titleId"
    data-slot="appearance-picker"
    data-inline="true"
    @keydown="handlePanelKeyDown"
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
          :tabindex="activeModePref === 'light' ? 0 : -1"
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
          :tabindex="activeModePref === 'dark' ? 0 : -1"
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
          :tabindex="activeModePref === 'system' ? 0 : -1"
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
          role="group"
          :aria-label="msg.bundlesLabel"
          :data-cols="resolvedBundles.length === 4 || resolvedBundles.length <= 2 ? '2' : '3'"
        >
          <button
            v-for="(entry, idx) in resolvedBundles"
            :key="entry.bundle.id"
            type="button"
            class="ui-ap-card"
            :title="entry.bundle.description || entry.bundle.label"
            :data-active="entry.active ? 'true' : undefined"
            :aria-pressed="entry.active"
            :tabindex="rovingTabIndex(entry.active, idx, hasActiveMainBundle)"
            @click="selectBundle(entry.bundle)"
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
              :style="{
                '--ap-bg': entry.preview.bg,
                '--ap-border': entry.preview.border,
                '--ap-surface': entry.preview.surface,
                '--ap-accent': entry.preview.accent,
                '--ap-text': entry.preview.text || entry.preview.accent,
              }"
            >
              <div class="ui-ap-mini-bar">
                <span class="ui-ap-mini-dot" />
                <span class="ui-ap-mini-dot-muted" />
                <span class="ui-ap-mini-pill" />
              </div>
              <div class="ui-ap-mini-cols">
                <span class="ui-ap-mini-rail" />
                <div class="ui-ap-mini-main">
                  <span class="ui-ap-mini-line" />
                  <span class="ui-ap-mini-line-short" />
                </div>
              </div>
            </div>
            <div class="ui-ap-card-caption">
              <span class="ui-ap-card-name">{{ entry.shortLabel }}</span>
            </div>
          </button>
        </div>

        <template v-if="hasMoreSection">
          <button
            ref="moreToggleRef"
            type="button"
            class="ui-ap-more-toggle"
            :aria-expanded="moreOpen"
            :aria-controls="moreDrawerId"
            @click="moreOpen = !moreOpen"
          >
            <span>{{ moreOpen ? msg.lessBundlesLabel : msg.moreBundlesLabel }}</span>
            <svg class="ui-ap-more-chevron" width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m4 6 4 4 4-4" />
            </svg>
          </button>
          <div
            :id="moreDrawerId"
            class="ui-ap-more-drawer"
            :data-open="moreOpen ? 'true' : undefined"
            :aria-hidden="!moreOpen || undefined"
            :inert="!moreOpen || undefined"
          >
            <div class="ui-ap-more-inner">
              <slot name="more">
                <div
                  v-if="resolvedMoreBundles.length"
                  class="ui-ap-bundle-grid"
                  role="group"
                  :aria-label="msg.moreBundlesLabel"
                  :data-cols="resolvedMoreBundles.length % 2 === 0 ? '2' : '3'"
                >
                  <button
                    v-for="(entry, idx) in resolvedMoreBundles"
                    :key="entry.bundle.id"
                    type="button"
                    class="ui-ap-card"
                    :title="entry.bundle.description || entry.bundle.label"
                    :data-active="entry.active ? 'true' : undefined"
                    :aria-pressed="entry.active"
                    :tabindex="moreOpen ? rovingTabIndex(entry.active, idx, hasActiveMoreBundle) : -1"
                    @click="selectBundle(entry.bundle)"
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
                      :style="{
                        '--ap-bg': entry.preview.bg,
                        '--ap-border': entry.preview.border,
                        '--ap-surface': entry.preview.surface,
                        '--ap-accent': entry.preview.accent,
                        '--ap-text': entry.preview.text || entry.preview.accent,
                      }"
                    >
                      <div class="ui-ap-mini-bar">
                        <span class="ui-ap-mini-dot" />
                        <span class="ui-ap-mini-dot-muted" />
                        <span class="ui-ap-mini-pill" />
                      </div>
                      <div class="ui-ap-mini-cols">
                        <span class="ui-ap-mini-rail" />
                        <div class="ui-ap-mini-main">
                          <span class="ui-ap-mini-line" />
                          <span class="ui-ap-mini-line-short" />
                        </div>
                      </div>
                    </div>
                    <div class="ui-ap-card-caption">
                      <span class="ui-ap-card-name">{{ entry.shortLabel }}</span>
                    </div>
                  </button>
                </div>
              </slot>
            </div>
          </div>
        </template>
      </div>

      <div v-if="isLiquidGlassActive" class="ui-ap-glass-strip" role="region" :aria-label="msg.glassControlsLabel">
        <div class="ui-ap-section-head">
          <span class="ui-ap-section-label">{{ msg.glassControlsLabel }}</span>
          <span ref="glassMetaRef" class="ui-ap-section-meta">{{ activeGlassMeta }}</span>
        </div>
        <div class="ui-ap-compact-row">
          <span class="ui-ap-section-label">{{ msg.glassVariantLabel }}</span>
          <div ref="glassSegGroupRef" class="ui-ap-seg-group" role="group" :aria-label="msg.glassVariantLabel">
            <button
              v-for="(item, idx) in glassVariantOptions"
              :key="item.value"
              type="button"
              class="ui-ap-seg-btn"
              :data-glass-tier="item.value"
              :data-active="activeGlassVariant === item.value ? 'true' : undefined"
              :aria-pressed="activeGlassVariant === item.value"
              :tabindex="rovingTabIndex(activeGlassVariant === item.value, idx, true)"
              @click="selectGlassVariant(item.value)"
            >
              {{ item.label }}
            </button>
          </div>
        </div>
        <div class="ui-ap-compact-row">
          <label :for="`${baseId}-glass-alpha`" class="ui-ap-section-label">{{ msg.glassTransparencyLabel }}</label>
          <div class="ui-ap-glass-slider-wrap">
            <input
              ref="glassRangeRef"
              :id="`${baseId}-glass-alpha`"
              type="range"
              class="ui-ap-glass-range"
              min="0"
              max="100"
              step="1"
              :value="activeFrost"
              :aria-label="msg.glassTransparencyLabel"
              :aria-valuetext="`${activeFrost}%`"
              :style="{ '--ap-fill': glassFillPct }"
              @pointerdown="handleTransparencyPointerDown"
              @pointerup="endTransparencyDrag(true)"
              @pointercancel="endTransparencyDrag(true)"
              @input="handleTransparencyInput"
              @change="handleTransparencyChange"
            />
            <span ref="glassValRef" class="ui-ap-glass-val">{{ `${activeFrost}%` }}</span>
          </div>
        </div>
      </div>

      <div v-if="palettes.length" class="ui-ap-section">
        <div class="ui-ap-section-head">
          <span class="ui-ap-section-label">{{ msg.palettesLabel }}</span>
          <span class="ui-ap-section-meta">{{ activePaletteLabel }}</span>
        </div>
        <div class="ui-ap-swatch-row" role="group" :aria-label="msg.palettesLabel">
          <button
            v-for="(item, idx) in palettes"
            :key="item.value"
            type="button"
            class="ui-ap-swatch-dot"
            :data-active="palette === item.value ? 'true' : undefined"
            :aria-pressed="palette === item.value"
            :aria-label="labelForPalette(item)"
            :title="labelForPalette(item)"
            :tabindex="rovingTabIndex(palette === item.value, idx, hasActivePalette)"
            :style="{
              background: item.accent
                ? `linear-gradient(135deg, ${item.swatch}, ${item.accent})`
                : item.swatch,
            }"
            @click="selectPalette(item.value)"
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
              v-for="(stop, idx) in fontSizeStops"
              :key="stop.value"
              type="button"
              class="ui-ap-seg-btn"
              :data-active="safeSize === stop.value ? 'true' : undefined"
              :aria-pressed="safeSize === stop.value"
              :title="`${stop.value}px`"
              :tabindex="rovingTabIndex(safeSize === stop.value, idx, hasActiveStop)"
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
              v-for="(item, idx) in fonts"
              :key="item.value"
              type="button"
              class="ui-ap-seg-btn"
              :style="{ fontFamily: item.family }"
              :data-active="font === item.value ? 'true' : undefined"
              :aria-pressed="font === item.value"
              :tabindex="rovingTabIndex(font === item.value, idx, hasActiveFont)"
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
              v-for="(item, idx) in densities"
              :key="item.value"
              type="button"
              class="ui-ap-seg-btn"
              :data-active="density === item.value ? 'true' : undefined"
              :aria-pressed="density === item.value"
              :tabindex="rovingTabIndex(density === item.value, idx, hasActiveDensity)"
              @click="emit('update:density', item.value)"
            >
              {{ labelForDensity(item) }}
            </button>
          </div>
        </div>

        <!-- Decoration + ambient are tertiary: one collapsed row by default,
             expanding to the full-width chip group (and the ambient row when
             showAmbientControl is on) instead of a permanent section. -->
        <div v-if="resolvedDecorations.length" class="ui-ap-fold">
          <button
            type="button"
            class="ui-ap-compact-row ui-ap-fold-toggle"
            :aria-expanded="atmosphereOpen"
            :aria-controls="atmosphereDrawerId"
            :aria-label="hasAmbientControl ? `${msg.decorationsLabel} · ${msg.ambientLightLabel}` : undefined"
            @click="atmosphereOpen = !atmosphereOpen"
          >
            <span class="ui-ap-section-label">{{ msg.decorationsLabel }}</span>
            <span class="ui-ap-section-meta ui-ap-fold-meta">
              {{ hasAmbientControl ? `${activeDecorationLabel} / ${activeAmbientLabel}` : activeDecorationLabel }}
            </span>
            <svg class="ui-ap-more-chevron" width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m4 6 4 4 4-4" />
            </svg>
          </button>
          <div
            :id="atmosphereDrawerId"
            class="ui-ap-more-drawer"
            :data-open="atmosphereOpen ? 'true' : undefined"
            :aria-hidden="!atmosphereOpen || undefined"
            :inert="!atmosphereOpen || undefined"
          >
            <div class="ui-ap-more-inner ui-ap-fold-inner">
              <div class="ui-ap-seg-group ui-ap-decoration-seg" role="group" :aria-label="msg.decorationsLabel">
                <button
                  v-for="(item, idx) in resolvedDecorations"
                  :key="item.value"
                  type="button"
                  class="ui-ap-seg-btn"
                  :title="item.description || item.label"
                  :data-active="activeDecoration === item.value ? 'true' : undefined"
                  :aria-pressed="activeDecoration === item.value"
                  :tabindex="atmosphereOpen ? rovingTabIndex(activeDecoration === item.value, idx, hasActiveDecoration) : -1"
                  @click="selectDecoration(item.value)"
                >
                  {{ labelForDecoration(item) }}
                </button>
              </div>
              <div v-if="hasAmbientControl" class="ui-ap-compact-row">
                <span class="ui-ap-section-label">{{ msg.ambientLightLabel }}</span>
                <div class="ui-ap-seg-group" role="group" :aria-label="msg.ambientLightLabel">
                  <button
                    v-for="(item, idx) in ambientModes"
                    :key="item.value"
                    type="button"
                    class="ui-ap-seg-btn"
                    :title="item.description || labelForAmbientMode(item)"
                    :data-active="activeAmbientBreath === item.value ? 'true' : undefined"
                    :aria-pressed="activeAmbientBreath === item.value"
                    :tabindex="atmosphereOpen ? rovingTabIndex(activeAmbientBreath === item.value, idx, hasActiveAmbient) : -1"
                    @click="selectAmbientBreath(item.value)"
                  >
                    {{ labelForAmbientMode(item) }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-else-if="hasAmbientControl" class="ui-ap-compact-row">
          <span class="ui-ap-section-label">{{ msg.ambientLightLabel }}</span>
          <div class="ui-ap-seg-group" role="group" :aria-label="msg.ambientLightLabel">
            <button
              v-for="(item, idx) in ambientModes"
              :key="item.value"
              type="button"
              class="ui-ap-seg-btn"
              :title="item.description || labelForAmbientMode(item)"
              :data-active="activeAmbientBreath === item.value ? 'true' : undefined"
              :aria-pressed="activeAmbientBreath === item.value"
              :tabindex="rovingTabIndex(activeAmbientBreath === item.value, idx, hasActiveAmbient)"
              @click="selectAmbientBreath(item.value)"
            >
              {{ labelForAmbientMode(item) }}
            </button>
          </div>
        </div>
      </div>

      <div v-if="showSidebarControls && sidebarVariants.length" class="ui-ap-section">
        <div class="ui-ap-section-head">
          <span class="ui-ap-section-label">{{ msg.sidebarVariantLabel }}</span>
          <span class="ui-ap-section-meta">{{ activeSidebarVariantLabel }}</span>
        </div>
        <div class="ui-ap-seg-group ui-ap-sidebar-seg" role="group" :aria-label="msg.sidebarVariantLabel">
          <button
            v-for="(item, idx) in sidebarVariants"
            :key="item.value"
            type="button"
            class="ui-ap-seg-btn"
            :title="item.description || labelForSidebarVariant(item)"
            :data-active="activeSidebarVariant === item.value ? 'true' : undefined"
            :aria-pressed="activeSidebarVariant === item.value"
            :tabindex="rovingTabIndex(activeSidebarVariant === item.value, idx, hasActiveSidebarVariant)"
            @click="selectSidebarVariant(item.value)"
          >
            {{ labelForSidebarVariant(item) }}
          </button>
        </div>
      </div>
    </div>

    <div class="ui-ap-foot">
      <span>{{ activeThemeShortLabel }} · {{ activeFontLabel }} · {{ safeSize }}px</span>
      <button v-if="shouldShowReset" type="button" class="ui-ap-reset-btn" @click="handleReset">{{ msg.resetLabel }}</button>
    </div>
  </div>
  <component
    :is="isMobileSheet ? UiDrawer : UiPopover"
    v-else
    v-model:open="open"
    v-bind="isMobileSheet ? { side: 'bottom', title: resolvedTitle } : { label: resolvedLabel, side: 'bottom', align }"
  >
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
      :glass-variant="glassVariant"
      :transparency="transparency"
      :force-glass="forceGlass"
      :show-glass-controls="showGlassControls"
      :font="font"
      :font-size="fontSize"
      :density="density"
      :sidebar-variant="sidebarVariant"
      :sidebar-variants="sidebarVariants"
      :show-sidebar-controls="showSidebarControls"
      :ambient-breath="ambientBreath"
      :ambient-modes="ambientModes"
      :show-ambient-control="showAmbientControl"
      :bundles="bundles"
      :more-bundles="moreBundles"
      :show-more-bundles="showMoreBundles"
      :default-more-open="defaultMoreOpen"
      :transition="transition"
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
      @update:glass-variant="emit('update:glassVariant', $event)"
      @update:transparency="emit('update:transparency', $event)"
      @update:font="emit('update:font', $event)"
      @update:font-size="emit('update:fontSize', $event)"
      @update:density="emit('update:density', $event)"
      @update:sidebar-variant="emit('update:sidebarVariant', $event)"
      @update:ambient-breath="emit('update:ambientBreath', $event)"
      @reset="emit('reset')"
    >
      <template v-if="$slots.more" #more>
        <slot name="more" />
      </template>
    </UiAppearancePicker>
  </component>
</template>
