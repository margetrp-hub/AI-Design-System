"use client";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { classes, useUiLocale, useUiPortalThemeProps } from "../primitives/primitives.js";
import { focusTriggerTarget } from "../overlay/overlays.js";
import {
  ALL_BUNDLES,
  ALL_FONTS,
  ALL_PALETTES,
  CURATED_THEME_PACK_IDS,
  DEFAULT_AMBIENT_MODES,
  DEFAULT_BUNDLES,
  DEFAULT_DECORATIONS,
  DEFAULT_DENSITIES,
  DEFAULT_DESIGNS,
  DEFAULT_FONTS,
  DEFAULT_FONT_SIZE_STOPS,
  DEFAULT_FONT_STOPS,
  DEFAULT_GLASS_VARIANTS,
  DEFAULT_PALETTES,
  DEFAULT_SIDEBAR_VARIANTS,
  EXTENDED_BUNDLES,
  LEGACY_THEME_PACK_ALIASES,
  THEME_PACKS,
  THEME_PACK_LIST,
  THEME_PRESETS,
  applyAppearanceToRoot,
  normalizeAppearanceFontMetrics,
  pickAppearanceBundles,
  resolveAllowedThemePack,
  resolveAppearanceBundlePreview,
  resolveThemePack,
  suppressThemeSwitchTransitions,
  withThemeTransition,
  type AmbientBreath,
  type AppearanceAmbientOption,
  type AppearanceBundleOption,
  type AppearanceBundlePreview,
  type AppearanceDecorationOption,
  type AppearanceDensityOption,
  type AppearanceDesignOption,
  type AppearanceFontOption,
  type AppearanceFontSizeStop,
  type AppearanceGlassVariantOption,
  type AppearancePaletteOption,
  type AppearanceRootState,
  type AppearanceSidebarVariantOption,
  type AppearanceTab,
  type ApplyAppearanceOptions,
  type SidebarVariant,
  type ThemePackName,
  type ThemePackOption,
} from "@ai-design-system/tokens/appearance-presets";
import { getUiMessages, type UiLocale } from "@ai-design-system/tokens/i18n";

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
};

export interface UiAppearancePickerProps {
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
  moreSlot?: ReactNode;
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
  open?: boolean;
  defaultOpen?: boolean;
  inline?: boolean;
  showReset?: boolean;
  trigger?: ReactNode;
  className?: string;
  onOpenChange?: (open: boolean) => void;
  onModeChange?: (mode: "light" | "dark") => void;
  onModePreferenceChange?: (pref: "light" | "dark" | "system") => void;
  onBundleSelect?: (bundle: AppearanceBundleOption) => void;
  onDesignChange?: (design: string) => void;
  onPaletteChange?: (palette: string) => void;
  onDecorationChange?: (decoration: string) => void;
  onGlassVariantChange?: (variant: "clear" | "regular" | "tinted") => void;
  onTransparencyChange?: (transparency: number) => void;
  onFontChange?: (font: string) => void;
  onFontSizeChange?: (fontSize: number) => void;
  onDensityChange?: (density: "comfortable" | "compact") => void;
  onSidebarVariantChange?: (variant: SidebarVariant) => void;
  onAmbientBreathChange?: (ambient: AmbientBreath) => void;
  onReset?: () => void;
}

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

const EN_STOP_LABELS: Record<number, string> = {
  14: "S",
  15: "M",
  16: "L",
  17: "XL",
};

const EN_SIDEBAR_LABELS: Record<string, string> = {
  classic: "Classic",
  "floating-islands": "Islands",
  frameless: "Open",
  "magnetic-rail": "Rail",
  "spatial-capsule": "Pill",
  "fluid-ribbon": "Ribbon",
};

function CheckMark() {
  return (
    <span className="ui-ap-check" aria-hidden="true">
      <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
        <path d="M2.5 6.3 5 8.8 9.7 3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

function PaletteGlyph() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
      <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
      <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
      <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.6-.7 1.6-1.6 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.7-1.6 1.6-1.6H16c3.3 0 6-2.7 6-6 0-5-4.5-8.6-10-8.6Z" />
    </svg>
  );
}

function computePopoverPosition(
  anchor: HTMLElement | null,
  align: "start" | "center" | "end",
): CSSProperties {
  if (!anchor || typeof window === "undefined") {
    return { position: "fixed", top: 52, right: 12 };
  }
  const rect = anchor.getBoundingClientRect();
  const panelWidth = Math.min(320, window.innerWidth - 16);
  const availableBelow = window.innerHeight - rect.bottom - 16;
  const availableAbove = rect.top - 16;
  const placeAbove = availableBelow < 280 && availableAbove > availableBelow;
  const maxHeight = Math.max(220, Math.min(620, placeAbove ? availableAbove : availableBelow));
  const top = placeAbove
    ? Math.max(12, rect.top - Math.min(maxHeight, 440) - 8)
    : Math.min(window.innerHeight - 120, Math.max(12, rect.bottom + 8));
  let left = rect.left;
  if (align === "end") {
    left = rect.right - panelWidth;
  } else if (align === "center") {
    left = rect.left + rect.width / 2 - panelWidth / 2;
  }
  left = Math.max(12, Math.min(window.innerWidth - panelWidth - 12, left));
  return { position: "fixed", top: Math.round(top), left: Math.round(left), maxHeight };
}

export function UiAppearancePicker({
  mode = "light",
  modePreference,
  allowSystemMode = false,
  systemMode,
  hideMode = false,
  modeLocked = false,
  modeLockedHint,
  design = "astryx",
  palette = "vermilion",
  pack,
  decoration,
  glassVariant,
  transparency,
  forceGlass,
  showGlassControls,
  font = "geist",
  fontSize = 15,
  density = "comfortable",
  sidebarVariant,
  sidebarVariants = DEFAULT_SIDEBAR_VARIANTS,
  showSidebarControls = false,
  ambientBreath,
  ambientModes = DEFAULT_AMBIENT_MODES,
  showAmbientControl = false,
  bundles = ALL_BUNDLES,
  moreBundles,
  showMoreBundles = false,
  defaultMoreOpen = false,
  moreSlot,
  transition = true,
  palettes = [],
  decorations = [],
  fonts = [],
  densities = DEFAULT_DENSITIES,
  fontSizeStops = DEFAULT_FONT_SIZE_STOPS,
  minFontSize = 13,
  maxFontSize = 19,
  fontSizeStep = 1,
  defaultFontSize = 15,
  locale,
  adaptivePreview = false,
  title,
  label,
  align = "end",
  open,
  defaultOpen = false,
  inline = false,
  showReset,
  trigger,
  className,
  onOpenChange,
  onModeChange,
  onModePreferenceChange,
  onBundleSelect,
  onPaletteChange,
  onDecorationChange,
  onGlassVariantChange,
  onTransparencyChange,
  onFontChange,
  onFontSizeChange,
  onDensityChange,
  onSidebarVariantChange,
  onAmbientBreathChange,
  onReset,
}: UiAppearancePickerProps) {
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const moreDrawerId = `${baseId}-more`;
  const atmosphereDrawerId = `${baseId}-atmosphere`;
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const [moreOpen, setMoreOpen] = useState(defaultMoreOpen);
  const [atmosphereOpen, setAtmosphereOpen] = useState(false);
  const GLASS_PRESET_FROST: Record<"clear" | "regular" | "tinted", number> = {
    clear: 14,
    regular: 48,
    tinted: 84,
  };
  const frostToGlassVariant = (frost: number): "clear" | "regular" | "tinted" =>
    frost <= 33 ? "clear" : frost <= 68 ? "regular" : "tinted";
  const clampTransparencyVal = (v: number | undefined, fallback = 86): number => {
    const n = v !== undefined && Number.isFinite(v) ? v : fallback;
    return Math.max(0, Math.min(100, Math.round(n)));
  };

  const [localGlassVariant, setLocalGlassVariant] = useState<"clear" | "regular" | "tinted">(
    glassVariant ?? "clear",
  );
  const [localTransparency, setLocalTransparency] = useState<number>(() => clampTransparencyVal(transparency, 86));
  const [localDecoration, setLocalDecoration] = useState<string>(decoration ?? "none");
  const [localSidebarVariant, setLocalSidebarVariant] = useState<SidebarVariant>(
    sidebarVariant ?? "floating-islands",
  );
  const [localAmbientBreath, setLocalAmbientBreath] = useState<AmbientBreath>(
    ambientBreath ?? "soft",
  );
  const isDraggingRef = useRef(false);
  const transparencyRafRef = useRef(0);
  const pendingFrostRef = useRef<number | null>(null);
  const dragLastVariantRef = useRef<"clear" | "regular" | "tinted" | null>(null);
  const dragRootsRef = useRef<HTMLElement[]>([]);
  const glassMetaRef = useRef<HTMLSpanElement | null>(null);
  const glassValRef = useRef<HTMLSpanElement | null>(null);
  const glassRangeRef = useRef<HTMLInputElement | null>(null);
  const glassSegGroupRef = useRef<HTMLDivElement | null>(null);
  const detachDragListenersRef = useRef<(() => void) | null>(null);
  const onTransparencyChangeRef = useRef(onTransparencyChange);
  onTransparencyChangeRef.current = onTransparencyChange;
  const onGlassVariantChangeRef = useRef(onGlassVariantChange);
  onGlassVariantChangeRef.current = onGlassVariantChange;

  const collectGlassRoots = useCallback((): HTMLElement[] => {
    if (typeof document === "undefined") return [];
    const roots = new Set<HTMLElement>([document.documentElement]);
    document.querySelectorAll<HTMLElement>(".ui-theme").forEach((el) => roots.add(el));
    return Array.from(roots);
  }, []);

  const applyGlassFrostFast = useCallback((frost: number, roots: HTMLElement[], forceVariant = false) => {
    if (typeof document === "undefined") return;
    const clampedFrost = Math.max(0, Math.min(100, Math.round(frost)));
    const tint = `${clampedFrost}%`;
    const frostRatio = String(clampedFrost / 100);
    const nextVariant = frostToGlassVariant(clampedFrost);
    const variantChanged = forceVariant || dragLastVariantRef.current !== nextVariant;
    dragLastVariantRef.current = nextVariant;
    const list = roots.length ? roots : collectGlassRoots();
    for (const el of list) {
      el.style.setProperty("--ui-glass-tint", tint);
      el.style.setProperty("--ui-glass-frost", frostRatio);
      if (forceGlass === false) {
        el.removeAttribute("data-ui-force-glass");
      } else {
        el.setAttribute("data-ui-force-glass", "true");
      }
      if (variantChanged) {
        el.setAttribute("data-ui-glass", nextVariant);
      }
    }
    if (variantChanged && glassSegGroupRef.current) {
      glassSegGroupRef.current.querySelectorAll<HTMLButtonElement>("[data-glass-tier]").forEach((btn) => {
        const active = btn.dataset.glassTier === nextVariant;
        if (active) btn.setAttribute("data-active", "true");
        else btn.removeAttribute("data-active");
        btn.setAttribute("aria-pressed", String(active));
      });
    }
  }, [collectGlassRoots]);

  const scheduleGlassFrostFast = useCallback((frost: number) => {
    pendingFrostRef.current = frost;
    if (typeof window === "undefined" || typeof window.requestAnimationFrame !== "function") {
      applyGlassFrostFast(frost, dragRootsRef.current);
      return;
    }
    if (transparencyRafRef.current) return;
    transparencyRafRef.current = window.requestAnimationFrame(() => {
      transparencyRafRef.current = 0;
      if (pendingFrostRef.current !== null) {
        applyGlassFrostFast(pendingFrostRef.current, dragRootsRef.current);
      }
    });
  }, [applyGlassFrostFast]);

  const endTransparencyDrag = useCallback((commit: boolean) => {
    if (detachDragListenersRef.current) {
      detachDragListenersRef.current();
      detachDragListenersRef.current = null;
    }
    if (transparencyRafRef.current && typeof window !== "undefined") {
      window.cancelAnimationFrame(transparencyRafRef.current);
      transparencyRafRef.current = 0;
    }
    const wasDragging = isDraggingRef.current;
    isDraggingRef.current = false;
    if (typeof document !== "undefined") {
      document.documentElement.removeAttribute("data-ui-glass-dragging");
    }
    const finalFrost = pendingFrostRef.current;
    pendingFrostRef.current = null;
    const roots = dragRootsRef.current;
    dragRootsRef.current = [];
    dragLastVariantRef.current = null;
    if (!wasDragging || finalFrost === null) return;
    const finalTransparency = Math.max(0, Math.min(100, 100 - Math.round(finalFrost)));
    const finalVariant = frostToGlassVariant(finalFrost);
    applyGlassFrostFast(finalFrost, roots, true);
    setLocalTransparency(finalTransparency);
    setLocalGlassVariant(finalVariant);
    if (commit) {
      if (onGlassVariantChangeRef.current) onGlassVariantChangeRef.current(finalVariant);
      if (onTransparencyChangeRef.current) onTransparencyChangeRef.current(finalTransparency);
      if (!onGlassVariantChangeRef.current && !onTransparencyChangeRef.current) {
        applyAppearanceToRoot({ glassVariant: finalVariant, transparency: finalTransparency });
      }
    }
  }, [applyGlassFrostFast]);

  const handleTransparencyPointerDown = useCallback(() => {
    isDraggingRef.current = true;
    dragRootsRef.current = collectGlassRoots();
    dragLastVariantRef.current = glassVariant ?? localGlassVariant;
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-ui-glass-dragging", "true");
    }
    if (typeof window !== "undefined") {
      if (detachDragListenersRef.current) detachDragListenersRef.current();
      const onEnd = () => endTransparencyDrag(true);
      window.addEventListener("pointerup", onEnd, { once: true });
      window.addEventListener("pointercancel", onEnd, { once: true });
      detachDragListenersRef.current = () => {
        window.removeEventListener("pointerup", onEnd);
        window.removeEventListener("pointercancel", onEnd);
      };
    }
  }, [collectGlassRoots, endTransparencyDrag, glassVariant, localGlassVariant]);

  useEffect(() => {
    return () => endTransparencyDrag(false);
  }, [endTransparencyDrag]);

  useEffect(() => {
    if (!isDraggingRef.current && glassVariant) setLocalGlassVariant(glassVariant);
  }, [glassVariant]);
  useEffect(() => {
    if (!isDraggingRef.current && transparency !== undefined && Number.isFinite(transparency)) {
      setLocalTransparency(clampTransparencyVal(transparency, 86));
    }
  }, [transparency]);

  useEffect(() => {
    if (decoration !== undefined) setLocalDecoration(decoration);
  }, [decoration]);

  useEffect(() => {
    if (sidebarVariant !== undefined) setLocalSidebarVariant(sidebarVariant);
  }, [sidebarVariant]);

  useEffect(() => {
    if (ambientBreath !== undefined) setLocalAmbientBreath(ambientBreath);
  }, [ambientBreath]);

  useEffect(() => {
    if (forceGlass === undefined || typeof document === "undefined") return;
    for (const el of collectGlassRoots()) {
      if (forceGlass) el.setAttribute("data-ui-force-glass", "true");
      else el.removeAttribute("data-ui-force-glass");
    }
  }, [forceGlass, collectGlassRoots]);
  const currentOpen = open !== undefined ? open : internalOpen;
  const anchorRef = useRef<HTMLSpanElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const [posStyle, setPosStyle] = useState<CSSProperties>({ position: "fixed", top: 52, right: 12 });
  const portalProps = useUiPortalThemeProps();
  const themeLocale = useUiLocale();
  const resolvedLocale = locale ?? themeLocale.locale ?? "zh-CN";
  const isEn = String(resolvedLocale).toLowerCase().startsWith("en");
  const msg = locale ? getUiMessages(locale).appearance : themeLocale.messages.appearance;
  const resolvedTitle = title ?? msg.title;
  const resolvedLabel = label ?? msg.triggerLabel;
  const showSystemMode = allowSystemMode || modePreference !== undefined;
  const activeModePref: "light" | "dark" | "system" = modePreference ?? mode;
  const effectiveMode: "light" | "dark" =
    activeModePref === "system"
      ? (systemMode ??
        (typeof window !== "undefined" &&
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : mode))
      : activeModePref;

  const guardThemeSwitch = () => {
    if (transition !== false) suppressThemeSwitchTransitions();
  };

  const selectModePref = (next: "light" | "dark" | "system") => {
    if (modeLocked) return;
    guardThemeSwitch();
    onModePreferenceChange?.(next);
    if (next === "light" || next === "dark") {
      onModeChange?.(next);
    } else {
      const resolved =
        systemMode ??
        (typeof window !== "undefined" &&
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light");
      onModeChange?.(resolved);
    }
  };

  const selectBundle = (bundle: AppearanceBundleOption) => {
    guardThemeSwitch();
    onBundleSelect?.(bundle);
  };

  const selectPalette = (nextPalette: string) => {
    guardThemeSwitch();
    onPaletteChange?.(nextPalette);
  };

  const activeDecoration = decoration ?? localDecoration;
  const selectDecoration = (nextDecoration: string) => {
    guardThemeSwitch();
    setLocalDecoration(nextDecoration);
    onDecorationChange?.(nextDecoration);
    if (!onDecorationChange) {
      applyAppearanceToRoot({ decoration: nextDecoration });
    }
  };

  const labelForDecoration = (item: AppearanceDecorationOption): string => {
    if (isEn && EN_DECORATION_LABELS[item.value]) return EN_DECORATION_LABELS[item.value];
    return item.label;
  };
  const foundDecoration = decorations.find((item) => item.value === activeDecoration);
  const activeDecorationLabel = foundDecoration
    ? labelForDecoration(foundDecoration)
    : activeDecoration;

  const activeSidebarVariant: SidebarVariant = sidebarVariant ?? localSidebarVariant;
  const activeAmbientBreath: AmbientBreath = ambientBreath ?? localAmbientBreath;

  const labelForSidebarVariant = (item: AppearanceSidebarVariantOption): string => {
    if (isEn && EN_SIDEBAR_LABELS[item.value]) return EN_SIDEBAR_LABELS[item.value];
    return item.label;
  };

  const labelForAmbientMode = (item: AppearanceAmbientOption): string =>
    item.value === "off" ? msg.ambientOff : msg.ambientSoft;
  const hasAmbientControl = showAmbientControl && ambientModes.length > 0;
  const activeAmbientLabel = activeAmbientBreath === "off" ? msg.ambientOff : msg.ambientSoft;

  const foundSidebarVariant = sidebarVariants.find((item) => item.value === activeSidebarVariant);
  const activeSidebarVariantLabel = foundSidebarVariant
    ? labelForSidebarVariant(foundSidebarVariant)
    : activeSidebarVariant;

  const selectSidebarVariant = (next: SidebarVariant) => {
    setLocalSidebarVariant(next);
    onSidebarVariantChange?.(next);
    if (!onSidebarVariantChange) {
      applyAppearanceToRoot({ sidebarVariant: next });
    }
  };

  const selectAmbientBreath = (next: AmbientBreath) => {
    setLocalAmbientBreath(next);
    onAmbientBreathChange?.(next);
    if (!onAmbientBreathChange) {
      applyAppearanceToRoot({ ambientBreath: next });
    }
  };

  const labelForGlassTier = (tier: "clear" | "regular" | "tinted") =>
    tier === "clear" ? msg.glassClear : tier === "regular" ? msg.glassRegular : msg.glassTinted;

  const activeGlassVariant: "clear" | "regular" | "tinted" = glassVariant ?? localGlassVariant;
  const activeTransparency = clampTransparencyVal(transparency ?? localTransparency, 86);
  const activeFrost = Math.max(0, Math.min(100, 100 - activeTransparency));
  const glassFillPct = `${activeFrost}%`;
  const isLiquidGlassActive =
    showGlassControls === false
      ? false
      : showGlassControls === true || pack === "liquid" || design === "ios";
  const glassVariantOptions = DEFAULT_GLASS_VARIANTS.map((opt) => ({
    value: opt.value,
    label: labelForGlassTier(opt.value),
  }));
  const activeGlassMeta = `${labelForGlassTier(activeGlassVariant)} · ${activeFrost}%`;

  useEffect(() => {
    if (!isDraggingRef.current && glassRangeRef.current) {
      glassRangeRef.current.value = String(activeFrost);
      glassRangeRef.current.style.setProperty("--ap-fill", `${activeFrost}%`);
    }
  }, [activeFrost]);

  const selectGlassVariant = (next: "clear" | "regular" | "tinted") => {
    const nextFrost = GLASS_PRESET_FROST[next];
    const nextTransparency = 100 - nextFrost;
    setLocalGlassVariant(next);
    setLocalTransparency(nextTransparency);
    applyGlassFrostFast(nextFrost, collectGlassRoots(), true);
    if (onGlassVariantChange) onGlassVariantChange(next);
    if (onTransparencyChange) onTransparencyChange(nextTransparency);
    if (!onGlassVariantChange && !onTransparencyChange) {
      applyAppearanceToRoot({ glassVariant: next, transparency: nextTransparency });
    }
  };

  const handleTransparencyChange = (rawFrost: number, target?: HTMLInputElement | null) => {
    if (!Number.isFinite(rawFrost)) return;
    const frost = Math.max(0, Math.min(100, Math.round(rawFrost)));
    const nextTransparency = 100 - frost;
    const nextVariant = frostToGlassVariant(frost);
    if (isDraggingRef.current) {
      if (target) target.style.setProperty("--ap-fill", `${frost}%`);
      if (glassValRef.current) glassValRef.current.textContent = `${frost}%`;
      if (glassMetaRef.current) glassMetaRef.current.textContent = `${labelForGlassTier(nextVariant)} · ${frost}%`;
      scheduleGlassFrostFast(frost);
      return;
    }
    setLocalTransparency(nextTransparency);
    setLocalGlassVariant(nextVariant);
    applyGlassFrostFast(frost, collectGlassRoots(), true);
    if (onGlassVariantChange) onGlassVariantChange(nextVariant);
    if (onTransparencyChange) onTransparencyChange(nextTransparency);
    if (!onTransparencyChange) applyAppearanceToRoot({ glassVariant: nextVariant, transparency: nextTransparency });
  };

  const handleReset = () => {
    endTransparencyDrag(false);
    guardThemeSwitch();
    setLocalGlassVariant("clear");
    setLocalTransparency(86);
    setLocalDecoration("none");
    setLocalSidebarVariant("floating-islands");
    setLocalAmbientBreath("soft");
    onReset?.();
  };

  const labelForBundle = (bundle: AppearanceBundleOption): string => {
    if (isEn) {
      const mapped = EN_BUNDLE_LABELS[bundle.packId ?? bundle.id];
      if (mapped) return mapped;
    }
    return bundle.badge || bundle.label.split("·")[0].trim();
  };

  const labelForPalette = (item: AppearancePaletteOption): string => {
    if (isEn && EN_PALETTE_LABELS[item.value]) return EN_PALETTE_LABELS[item.value];
    return item.label.replace("（默认）", "");
  };

  const labelForFont = (item: AppearanceFontOption): string => {
    if (isEn && EN_FONT_LABELS[item.value]) return EN_FONT_LABELS[item.value];
    return SHORT_ZH_FONT_LABELS[item.value] || item.label;
  };

  const labelForDensity = (item: AppearanceDensityOption): string => {
    if (isEn && EN_DENSITY_LABELS[item.value]) return EN_DENSITY_LABELS[item.value];
    return item.label.split("（")[0];
  };

  const labelForStop = (stop: AppearanceFontSizeStop): string => {
    if (isEn && EN_STOP_LABELS[stop.value]) return EN_STOP_LABELS[stop.value];
    return stop.label;
  };

  const { safeMin, safeMax, safeSize } = normalizeAppearanceFontMetrics({
    fontSize,
    defaultFontSize,
    minFontSize,
    maxFontSize,
    fontSizeStep,
  });

  const foundPalette =
    palettes.find((p) => p.value === palette) ?? ALL_PALETTES.find((p) => p.value === palette);
  const activePaletteLabel = foundPalette ? labelForPalette(foundPalette) : palette;

  const foundFont =
    fonts.find((f) => f.value === font) ?? ALL_FONTS.find((f) => f.value === font);
  const activeFontLabel = foundFont ? labelForFont(foundFont) : font;

  const mapBundleEntries = (list: ReadonlyArray<AppearanceBundleOption>) => {
    const pairCounts = new Map<string, number>();
    for (const b of list) {
      const k = `${b.design}::${b.palette}`;
      pairCounts.set(k, (pairCounts.get(k) ?? 0) + 1);
    }
    return list.map((bundle) => {
      const hasDuplicatePair = (pairCounts.get(`${bundle.design}::${bundle.palette}`) ?? 0) > 1;
      const active = pack
        ? pack === (bundle.packId ?? bundle.id)
        : design === bundle.design &&
          palette === bundle.palette &&
          (!hasDuplicatePair || effectiveMode === bundle.mode);
      return {
        bundle,
        preview: resolveAppearanceBundlePreview(
          bundle,
          adaptivePreview ? effectiveMode : undefined,
        ),
        shortLabel: labelForBundle(bundle),
        packKey: bundle.packId ?? bundle.id,
        active,
      };
    });
  };

  const resolvedBundles = mapBundleEntries(bundles);
  const moreSource =
    moreBundles ??
    (showMoreBundles
      ? ALL_BUNDLES.filter(
          (item) => !bundles.some((b) => (b.packId ?? b.id) === (item.packId ?? item.id)),
        )
      : []);
  const resolvedMoreBundles = mapBundleEntries(moreSource);
  const hasMoreSection = resolvedMoreBundles.length > 0 || Boolean(moreSlot);

  const activeEntry =
    resolvedBundles.find((entry) => entry.active) ??
    resolvedMoreBundles.find((entry) => entry.active);
  const fallbackPack = pack ? ALL_BUNDLES.find((b) => (b.packId ?? b.id) === pack) : undefined;
  const activeThemeShortLabel = activeEntry
    ? activeEntry.shortLabel
    : fallbackPack
      ? labelForBundle(fallbackPack)
      : activePaletteLabel;
  const shouldShowReset = showReset ?? Boolean(onReset);

  const moreToggleRef = useRef<HTMLButtonElement | null>(null);
  const rovingTabIndex = (isActive: boolean, idx: number, hasAnyActive: boolean) =>
    isActive || (!hasAnyActive && idx === 0) ? 0 : -1;

  const hasActiveMainBundle = resolvedBundles.some((e) => e.active);
  const hasActiveMoreBundle = resolvedMoreBundles.some((e) => e.active);
  const hasActivePalette = palettes.some((p) => p.value === palette);
  const hasActiveDecoration = decorations.some((d) => d.value === activeDecoration);
  const hasActiveStop = fontSizeStops.some((s) => s.value === safeSize);
  const hasActiveFont = fonts.some((f) => f.value === font);
  const hasActiveDensity = densities.some((d) => d.value === density);
  const hasActiveSidebarVariant = sidebarVariants.some((s) => s.value === activeSidebarVariant);
  const hasActiveAmbient = ambientModes.some((a) => a.value === activeAmbientBreath);

  const setOpenState = useCallback(
    (next: boolean, restoreFocus = false) => {
      if (open === undefined) setInternalOpen(next);
      if (!next) setMoreOpen(defaultMoreOpen);
      onOpenChange?.(next);
      if (!next && restoreFocus) focusTriggerTarget(anchorRef.current);
    },
    [open, defaultMoreOpen, onOpenChange],
  );

  const syncPosition = useCallback(() => {
    setPosStyle(computePopoverPosition(anchorRef.current, align));
  }, [align]);

  const [isMobileSheet, setIsMobileSheet] = useState(false);

  useEffect(() => {
    if (inline || typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mql = window.matchMedia("(max-width: 640px)");
    setIsMobileSheet(mql.matches);
    const onChange = (e: MediaQueryListEvent) => setIsMobileSheet(e.matches);
    mql.addEventListener?.("change", onChange);
    return () => mql.removeEventListener?.("change", onChange);
  }, [inline]);

  useEffect(() => {
    if (inline || !currentOpen || typeof document === "undefined") return;
    syncPosition();
    const raf = requestAnimationFrame(() => {
      panelRef.current?.focus();
      panelRef.current
        ?.querySelector('.ui-ap-card[data-active="true"]')
        ?.scrollIntoView({ block: "nearest" });
    });
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpenState(false, true);
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (
        target &&
        !anchorRef.current?.contains(target) &&
        !panelRef.current?.contains(target)
      ) {
        setOpenState(false, false);
      }
    };
    let posRaf = 0;
    const scheduleSync = () => {
      if (!posRaf) {
        posRaf = requestAnimationFrame(() => {
          posRaf = 0;
          syncPosition();
        });
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("resize", scheduleSync, { passive: true });
    window.addEventListener("scroll", scheduleSync, { capture: true, passive: true });
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(posRaf);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("resize", scheduleSync);
      window.removeEventListener("scroll", scheduleSync, true);
    };
  }, [inline, currentOpen, syncPosition, setOpenState]);

  const emitFontSize = (next: number) => {
    if (!Number.isFinite(next)) return;
    const clamped = Math.max(safeMin, Math.min(safeMax, next));
    onFontSizeChange?.(clamped);
  };

  const handlePanelKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      if (inline && moreOpen) {
        event.preventDefault();
        event.stopPropagation();
        setMoreOpen(false);
        moreToggleRef.current?.focus();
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
  };

  const panelBody = (
    <div
      ref={panelRef}
      role={inline ? "region" : "dialog"}
      aria-labelledby={titleId}
      tabIndex={inline ? undefined : -1}
      data-slot="appearance-picker"
      data-inline={inline ? "true" : undefined}
      className={classes("ui-ap-panel", className)}
      style={!inline && posStyle.maxHeight ? { maxHeight: posStyle.maxHeight } : undefined}
      onKeyDown={handlePanelKeyDown}
    >
      <div className="ui-ap-head">
        <span id={titleId} className="ui-ap-title">
          {resolvedTitle}
        </span>
        <div className="ui-ap-head-actions">
        {!hideMode ? (
          <div className="ui-ap-mode-icons" role="group" aria-label={msg.modeGroupLabel}>
            <button
              type="button"
              className="ui-ap-mode-icon-btn ui-hit-expand"
              data-active={activeModePref === "light" ? "true" : undefined}
              aria-pressed={activeModePref === "light"}
              aria-label={msg.modeLight}
              title={msg.modeLight}
              tabIndex={activeModePref === "light" ? 0 : -1}
              disabled={modeLocked}
              onClick={() => selectModePref("light")}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            </button>
            <button
              type="button"
              className="ui-ap-mode-icon-btn ui-hit-expand"
              data-active={activeModePref === "dark" ? "true" : undefined}
              aria-pressed={activeModePref === "dark"}
              aria-label={msg.modeDark}
              title={msg.modeDark}
              tabIndex={activeModePref === "dark" ? 0 : -1}
              disabled={modeLocked}
              onClick={() => selectModePref("dark")}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </svg>
            </button>
            {showSystemMode ? (
              <button
                type="button"
                className="ui-ap-mode-icon-btn ui-hit-expand"
                data-active={activeModePref === "system" ? "true" : undefined}
                aria-pressed={activeModePref === "system"}
                aria-label={msg.modeSystem}
                title={msg.modeSystem}
                tabIndex={activeModePref === "system" ? 0 : -1}
                disabled={modeLocked}
                onClick={() => selectModePref("system")}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="2" y="3" width="20" height="14" rx="2" />
                  <path d="M8 21h8M12 17v4" />
                </svg>
              </button>
            ) : null}
          </div>
        ) : null}
        {!inline && isMobileSheet ? (
          <button
            type="button"
            className="ui-ap-close-btn"
            aria-label="关闭外观设置"
            onClick={() => setOpenState(false, true)}
          >
            ×
          </button>
        ) : null}
        </div>
      </div>

      <div className="ui-ap-body">
        {!hideMode && modeLocked ? (
          <p className="ui-ap-mode-lock-hint" role="note">
            {modeLockedHint || msg.modeLockedDefault}
          </p>
        ) : null}

        {resolvedBundles.length > 0 ? (
          <div className="ui-ap-section">
            <div className="ui-ap-section-head">
              <span className="ui-ap-section-label">{msg.bundlesLabel}</span>
              <span className="ui-ap-section-meta">{activeThemeShortLabel}</span>
            </div>
            <div
              className="ui-ap-bundle-grid"
              role="group"
              aria-label={msg.bundlesLabel}
              data-cols={resolvedBundles.length === 4 || resolvedBundles.length <= 2 ? "2" : "3"}
            >
              {resolvedBundles.map(({ bundle, preview: pv, shortLabel, packKey, active }, idx) => (
                <button
                  key={bundle.id}
                  type="button"
                  title={bundle.description || bundle.label}
                  className="ui-ap-card"
                  data-active={active ? "true" : undefined}
                  aria-pressed={active}
                  tabIndex={rovingTabIndex(active, idx, hasActiveMainBundle)}
                  onClick={() => selectBundle(bundle)}
                >
                  {active ? <CheckMark /> : null}
                  <div
                    className="ui-ap-mini-win"
                    data-pack={packKey}
                    data-design={bundle.design}
                    data-glass={pv.glass ? "true" : undefined}
                    data-dark-lock={bundle.previewDarkLock ? "true" : undefined}
                    style={
                      {
                        "--ap-bg": pv.bg,
                        "--ap-border": pv.border,
                        "--ap-surface": pv.surface,
                        "--ap-accent": pv.accent,
                        "--ap-text": pv.text || pv.accent,
                      } as CSSProperties
                    }
                  >
                    <div className="ui-ap-mini-bar">
                      <span className="ui-ap-mini-dot" />
                      <span className="ui-ap-mini-dot-muted" />
                      <span className="ui-ap-mini-pill" />
                    </div>
                    <div className="ui-ap-mini-cols">
                      <span className="ui-ap-mini-rail" />
                      <div className="ui-ap-mini-main">
                        <span className="ui-ap-mini-line" />
                        <span className="ui-ap-mini-line-short" />
                      </div>
                    </div>
                  </div>
                  <div className="ui-ap-card-caption">
                    <span className="ui-ap-card-name">{shortLabel}</span>
                  </div>
                </button>
              ))}
            </div>
            {hasMoreSection ? (
              <>
                <button
                  ref={moreToggleRef}
                  type="button"
                  className="ui-ap-more-toggle"
                  aria-expanded={moreOpen}
                  aria-controls={moreDrawerId}
                  onClick={() => setMoreOpen((prev) => !prev)}
                >
                  <span>{moreOpen ? msg.lessBundlesLabel : msg.moreBundlesLabel}</span>
                  <svg className="ui-ap-more-chevron" width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m4 6 4 4 4-4" />
                  </svg>
                </button>
                <div
                  id={moreDrawerId}
                  className="ui-ap-more-drawer"
                  data-open={moreOpen ? "true" : undefined}
                  aria-hidden={!moreOpen || undefined}
                  inert={!moreOpen || undefined}
                >
                  <div className="ui-ap-more-inner">
                    {moreSlot ?? (
                      <div
                        className="ui-ap-bundle-grid"
                        role="group"
                        aria-label={msg.moreBundlesLabel}
                        data-cols={resolvedMoreBundles.length % 2 === 0 ? "2" : "3"}
                      >
                        {resolvedMoreBundles.map(({ bundle, preview: pv, shortLabel, packKey, active }, idx) => (
                          <button
                            key={bundle.id}
                            type="button"
                            title={bundle.description || bundle.label}
                            className="ui-ap-card"
                            data-active={active ? "true" : undefined}
                            aria-pressed={active}
                            tabIndex={moreOpen ? rovingTabIndex(active, idx, hasActiveMoreBundle) : -1}
                            onClick={() => selectBundle(bundle)}
                          >
                            {active ? <CheckMark /> : null}
                            <div
                              className="ui-ap-mini-win"
                              data-pack={packKey}
                              data-design={bundle.design}
                              data-glass={pv.glass ? "true" : undefined}
                              data-dark-lock={bundle.previewDarkLock ? "true" : undefined}
                              style={
                                {
                                  "--ap-bg": pv.bg,
                                  "--ap-border": pv.border,
                                  "--ap-surface": pv.surface,
                                  "--ap-accent": pv.accent,
                                  "--ap-text": pv.text || pv.accent,
                                } as CSSProperties
                              }
                            >
                              <div className="ui-ap-mini-bar">
                                <span className="ui-ap-mini-dot" />
                                <span className="ui-ap-mini-dot-muted" />
                                <span className="ui-ap-mini-pill" />
                              </div>
                              <div className="ui-ap-mini-cols">
                                <span className="ui-ap-mini-rail" />
                                <div className="ui-ap-mini-main">
                                  <span className="ui-ap-mini-line" />
                                  <span className="ui-ap-mini-line-short" />
                                </div>
                              </div>
                            </div>
                            <div className="ui-ap-card-caption">
                              <span className="ui-ap-card-name">{shortLabel}</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </>
            ) : null}
          </div>
        ) : null}

        {isLiquidGlassActive ? (
          <div className="ui-ap-glass-strip" role="region" aria-label={msg.glassControlsLabel}>
            <div className="ui-ap-section-head">
              <span className="ui-ap-section-label">{msg.glassControlsLabel}</span>
              <span ref={glassMetaRef} className="ui-ap-section-meta">{activeGlassMeta}</span>
            </div>
            <div className="ui-ap-compact-row">
              <span className="ui-ap-section-label">{msg.glassVariantLabel}</span>
              <div ref={glassSegGroupRef} className="ui-ap-seg-group" role="group" aria-label={msg.glassVariantLabel}>
                {glassVariantOptions.map((item, idx) => (
                  <button
                    key={item.value}
                    type="button"
                    className="ui-ap-seg-btn"
                    data-glass-tier={item.value}
                    data-active={activeGlassVariant === item.value ? "true" : undefined}
                    aria-pressed={activeGlassVariant === item.value}
                    tabIndex={rovingTabIndex(activeGlassVariant === item.value, idx, true)}
                    onClick={() => selectGlassVariant(item.value)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="ui-ap-compact-row">
              <label htmlFor={`${baseId}-glass-alpha`} className="ui-ap-section-label">
                {msg.glassTransparencyLabel}
              </label>
              <div className="ui-ap-glass-slider-wrap">
                <input
                  ref={glassRangeRef}
                  id={`${baseId}-glass-alpha`}
                  type="range"
                  className="ui-ap-glass-range"
                  min={0}
                  max={100}
                  step={1}
                  defaultValue={activeFrost}
                  aria-label={msg.glassTransparencyLabel}
                  aria-valuetext={`${activeFrost}%`}
                  style={{ "--ap-fill": glassFillPct } as CSSProperties}
                  onPointerDown={handleTransparencyPointerDown}
                  onPointerUp={() => endTransparencyDrag(true)}
                  onPointerCancel={() => endTransparencyDrag(true)}
                  onInput={(e) => handleTransparencyChange(Number(e.currentTarget.value), e.currentTarget)}
                  onChange={(e) => {
                    if (!isDraggingRef.current) {
                      handleTransparencyChange(Number(e.currentTarget.value), e.currentTarget);
                    }
                  }}
                />
                <span ref={glassValRef} className="ui-ap-glass-val">{`${activeFrost}%`}</span>
              </div>
            </div>
          </div>
        ) : null}

        {palettes.length > 0 ? (
          <div className="ui-ap-section">
            <div className="ui-ap-section-head">
              <span className="ui-ap-section-label">{msg.palettesLabel}</span>
              <span className="ui-ap-section-meta">{activePaletteLabel}</span>
            </div>
            <div className="ui-ap-swatch-row" role="group" aria-label={msg.palettesLabel}>
              {palettes.map((item, idx) => {
                const active = palette === item.value;
                const cleanLabel = labelForPalette(item);
                return (
                  <button
                    key={item.value}
                    type="button"
                    className="ui-ap-swatch-dot"
                    data-active={active ? "true" : undefined}
                    aria-pressed={active}
                    aria-label={cleanLabel}
                    title={cleanLabel}
                    tabIndex={rovingTabIndex(active, idx, hasActivePalette)}
                    style={{
                      background: item.accent
                        ? `linear-gradient(135deg, ${item.swatch}, ${item.accent})`
                        : item.swatch,
                    }}
                    onClick={() => selectPalette(item.value)}
                  >
                    {active ? (
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                        <path d="M2.5 6.3 5 8.8 9.7 3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        <div className="ui-ap-compact-controls">
          {fontSizeStops.length > 0 ? (
            <div className="ui-ap-compact-row">
              <span className="ui-ap-section-label">{msg.fontSizeLabel}</span>
              <div className="ui-ap-seg-group" role="group" aria-label={msg.fontSizeLabel}>
                {fontSizeStops.map((stop, idx) => (
                  <button
                    key={stop.value}
                    type="button"
                    className="ui-ap-seg-btn"
                    data-active={safeSize === stop.value ? "true" : undefined}
                    aria-pressed={safeSize === stop.value}
                    title={`${stop.value}px`}
                    tabIndex={rovingTabIndex(safeSize === stop.value, idx, hasActiveStop)}
                    onClick={() => emitFontSize(stop.value)}
                  >
                    {labelForStop(stop)}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {fonts.length > 0 ? (
            <div className="ui-ap-compact-row">
              <span className="ui-ap-section-label">{msg.fontsLabel}</span>
              <div className="ui-ap-seg-group" role="group" aria-label={msg.fontsLabel}>
                {fonts.map((item, idx) => (
                  <button
                    key={item.value}
                    type="button"
                    className="ui-ap-seg-btn"
                    style={{ fontFamily: item.family }}
                    data-active={font === item.value ? "true" : undefined}
                    aria-pressed={font === item.value}
                    tabIndex={rovingTabIndex(font === item.value, idx, hasActiveFont)}
                    onClick={() => onFontChange?.(item.value)}
                  >
                    {labelForFont(item)}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {densities.length > 0 ? (
            <div className="ui-ap-compact-row">
              <span className="ui-ap-section-label">{msg.densitiesLabel}</span>
              <div className="ui-ap-seg-group" role="group" aria-label={msg.densitiesLabel}>
                {densities.map((item, idx) => (
                  <button
                    key={item.value}
                    type="button"
                    className="ui-ap-seg-btn"
                    data-active={density === item.value ? "true" : undefined}
                    aria-pressed={density === item.value}
                    tabIndex={rovingTabIndex(density === item.value, idx, hasActiveDensity)}
                    onClick={() => onDensityChange?.(item.value)}
                  >
                    {labelForDensity(item)}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {/* Decoration + ambient are tertiary: one collapsed row by default,
              expanding to the full-width chip group (and the ambient row when
              showAmbientControl is on) instead of a permanent section. */}
          {decorations.length > 0 ? (
            <div className="ui-ap-fold">
              <button
                type="button"
                className="ui-ap-compact-row ui-ap-fold-toggle"
                aria-expanded={atmosphereOpen}
                aria-controls={atmosphereDrawerId}
                aria-label={hasAmbientControl ? `${msg.decorationsLabel} · ${msg.ambientLightLabel}` : undefined}
                onClick={() => setAtmosphereOpen(!atmosphereOpen)}
              >
                <span className="ui-ap-section-label">{msg.decorationsLabel}</span>
                <span className="ui-ap-section-meta ui-ap-fold-meta">
                  {hasAmbientControl
                    ? `${activeDecorationLabel} / ${activeAmbientLabel}`
                    : activeDecorationLabel}
                </span>
                <svg className="ui-ap-more-chevron" width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m4 6 4 4 4-4" />
                </svg>
              </button>
              <div
                id={atmosphereDrawerId}
                className="ui-ap-more-drawer"
                data-open={atmosphereOpen ? "true" : undefined}
                aria-hidden={!atmosphereOpen || undefined}
                inert={!atmosphereOpen || undefined}
              >
                <div className="ui-ap-more-inner ui-ap-fold-inner">
                  <div
                    className="ui-ap-seg-group ui-ap-decoration-seg"
                    role="group"
                    aria-label={msg.decorationsLabel}
                  >
                    {decorations.map((item, idx) => (
                      <button
                        key={item.value}
                        type="button"
                        className="ui-ap-seg-btn"
                        title={item.description || item.label}
                        data-active={activeDecoration === item.value ? "true" : undefined}
                        aria-pressed={activeDecoration === item.value}
                        tabIndex={atmosphereOpen ? rovingTabIndex(activeDecoration === item.value, idx, hasActiveDecoration) : -1}
                        onClick={() => selectDecoration(item.value)}
                      >
                        {labelForDecoration(item)}
                      </button>
                    ))}
                  </div>
                  {hasAmbientControl ? (
                    <div className="ui-ap-compact-row">
                      <span className="ui-ap-section-label">{msg.ambientLightLabel}</span>
                      <div className="ui-ap-seg-group" role="group" aria-label={msg.ambientLightLabel}>
                        {ambientModes.map((item, idx) => (
                          <button
                            key={item.value}
                            type="button"
                            className="ui-ap-seg-btn"
                            title={item.description || labelForAmbientMode(item)}
                            data-active={activeAmbientBreath === item.value ? "true" : undefined}
                            aria-pressed={activeAmbientBreath === item.value}
                            tabIndex={atmosphereOpen ? rovingTabIndex(activeAmbientBreath === item.value, idx, hasActiveAmbient) : -1}
                            onClick={() => selectAmbientBreath(item.value)}
                          >
                            {labelForAmbientMode(item)}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          ) : hasAmbientControl ? (
            <div className="ui-ap-compact-row">
              <span className="ui-ap-section-label">{msg.ambientLightLabel}</span>
              <div className="ui-ap-seg-group" role="group" aria-label={msg.ambientLightLabel}>
                {ambientModes.map((item, idx) => (
                  <button
                    key={item.value}
                    type="button"
                    className="ui-ap-seg-btn"
                    title={item.description || labelForAmbientMode(item)}
                    data-active={activeAmbientBreath === item.value ? "true" : undefined}
                    aria-pressed={activeAmbientBreath === item.value}
                    tabIndex={rovingTabIndex(activeAmbientBreath === item.value, idx, hasActiveAmbient)}
                    onClick={() => selectAmbientBreath(item.value)}
                  >
                    {labelForAmbientMode(item)}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        {showSidebarControls && sidebarVariants.length > 0 ? (
          <div className="ui-ap-section">
            <div className="ui-ap-section-head">
              <span className="ui-ap-section-label">{msg.sidebarVariantLabel}</span>
              <span className="ui-ap-section-meta">{activeSidebarVariantLabel}</span>
            </div>
            <div
              className="ui-ap-seg-group ui-ap-sidebar-seg"
              role="group"
              aria-label={msg.sidebarVariantLabel}
            >
              {sidebarVariants.map((item, idx) => (
                <button
                  key={item.value}
                  type="button"
                  className="ui-ap-seg-btn"
                  title={item.description || labelForSidebarVariant(item)}
                  data-active={activeSidebarVariant === item.value ? "true" : undefined}
                  aria-pressed={activeSidebarVariant === item.value}
                  tabIndex={rovingTabIndex(
                    activeSidebarVariant === item.value,
                    idx,
                    hasActiveSidebarVariant,
                  )}
                  onClick={() => selectSidebarVariant(item.value)}
                >
                  {labelForSidebarVariant(item)}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <div className="ui-ap-foot">
        <span>
          {activeThemeShortLabel} · {activeFontLabel} · {safeSize}px
        </span>
        {shouldShowReset ? (
          <button type="button" className="ui-ap-reset-btn" onClick={handleReset}>
            {msg.resetLabel}
          </button>
        ) : null}
      </div>
    </div>
  );

  if (inline) {
    return panelBody;
  }

  return (
    <>
      <span
        ref={anchorRef}
        className="ui-ap-anchor"
        onClick={(e) => {
          e.stopPropagation();
          setOpenState(!currentOpen, currentOpen);
        }}
      >
        {trigger ?? (
          <button
            type="button"
            className="ui-ap-trigger"
            aria-label={resolvedLabel}
            aria-expanded={currentOpen}
            aria-haspopup="dialog"
          >
            <PaletteGlyph />
          </button>
        )}
      </span>
      {currentOpen && typeof document !== "undefined"
        ? createPortal(
            <div {...portalProps}>
              {isMobileSheet ? (
                <div
                  className="ui-overlay"
                  data-state="open"
                  onClick={() => setOpenState(false, true)}
                />
              ) : null}
              <div
                className="ui-ap-portal-wrap"
                data-mobile-sheet={isMobileSheet ? "true" : undefined}
                style={isMobileSheet ? undefined : posStyle}
              >
                {panelBody}
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
