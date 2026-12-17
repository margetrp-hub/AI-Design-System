"use client";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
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
  DEFAULT_BUNDLES,
  DEFAULT_DECORATIONS,
  DEFAULT_DENSITIES,
  DEFAULT_DESIGNS,
  DEFAULT_FONTS,
  DEFAULT_FONT_SIZE_STOPS,
  DEFAULT_FONT_STOPS,
  DEFAULT_PALETTES,
  LEGACY_THEME_PACK_ALIASES,
  THEME_PACKS,
  THEME_PACK_LIST,
  applyAppearanceToRoot,
  normalizeAppearanceFontMetrics,
  resolveAppearanceBundlePreview,
  resolveThemePack,
  withThemeTransition,
  type AppearanceBundleOption,
  type AppearanceBundlePreview,
  type AppearanceDecorationOption,
  type AppearanceDensityOption,
  type AppearanceDesignOption,
  type AppearanceFontOption,
  type AppearanceFontSizeStop,
  type AppearancePaletteOption,
  type AppearanceRootState,
  type AppearanceTab,
  type ApplyAppearanceOptions,
  type ThemePackName,
  type ThemePackOption,
} from "@ai-design-system/tokens/appearance-presets";
import { getUiMessages, type UiLocale } from "@ai-design-system/tokens/i18n";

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
  onFontChange?: (font: string) => void;
  onFontSizeChange?: (fontSize: number) => void;
  onDensityChange?: (density: "comfortable" | "compact") => void;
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
  font = "geist",
  fontSize = 15,
  density = "comfortable",
  bundles = DEFAULT_BUNDLES,
  palettes = DEFAULT_PALETTES,
  fonts = DEFAULT_FONTS,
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
  onFontChange,
  onFontSizeChange,
  onDensityChange,
  onReset,
}: UiAppearancePickerProps) {
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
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

  const selectModePref = (next: "light" | "dark" | "system") => {
    if (modeLocked) return;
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

  const labelForBundle = (bundle: AppearanceBundleOption): string => {
    if (isEn) {
      const mapped = EN_BUNDLE_LABELS[bundle.packId ?? bundle.id];
      if (mapped) return mapped;
    }
    return bundle.badge || bundle.label.split("·")[0].trim();
  };

  const craftTagForBundle = (bundle: AppearanceBundleOption): string => {
    const pair = BUNDLE_CRAFT_TAGS[bundle.packId ?? bundle.id];
    if (!pair) return "";
    return isEn ? pair[1] : pair[0];
  };

  const labelForPalette = (item: AppearancePaletteOption): string => {
    if (isEn && EN_PALETTE_LABELS[item.value]) return EN_PALETTE_LABELS[item.value];
    return item.label.replace("（默认）", "");
  };

  const labelForFont = (item: AppearanceFontOption): string => {
    if (isEn && EN_FONT_LABELS[item.value]) return EN_FONT_LABELS[item.value];
    return item.label;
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

  const bundlePairCounts = new Map<string, number>();
  for (const b of bundles) {
    const k = `${b.design}::${b.palette}`;
    bundlePairCounts.set(k, (bundlePairCounts.get(k) ?? 0) + 1);
  }
  const resolvedBundles = bundles.map((bundle) => {
    const hasDuplicatePair = (bundlePairCounts.get(`${bundle.design}::${bundle.palette}`) ?? 0) > 1;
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
      craftTag: craftTagForBundle(bundle),
      packKey: bundle.packId ?? bundle.id,
      active,
    };
  });
  const activeThemeShortLabel =
    resolvedBundles.find((entry) => entry.active)?.shortLabel ?? activePaletteLabel;
  const shouldShowReset = showReset ?? Boolean(onReset);

  const setOpenState = useCallback(
    (next: boolean, restoreFocus = false) => {
      if (open === undefined) setInternalOpen(next);
      onOpenChange?.(next);
      if (!next && restoreFocus) focusTriggerTarget(anchorRef.current);
    },
    [open, onOpenChange],
  );

  const syncPosition = useCallback(() => {
    setPosStyle(computePopoverPosition(anchorRef.current, align));
  }, [align]);

  useEffect(() => {
    if (inline || !currentOpen || typeof document === "undefined") return;
    syncPosition();
    const raf = requestAnimationFrame(() => {
      panelRef.current?.focus();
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
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("resize", syncPosition);
    window.addEventListener("scroll", syncPosition, true);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("resize", syncPosition);
      window.removeEventListener("scroll", syncPosition, true);
    };
  }, [inline, currentOpen, syncPosition, setOpenState]);

  const emitFontSize = (next: number) => {
    if (!Number.isFinite(next)) return;
    const clamped = Math.max(safeMin, Math.min(safeMax, next));
    onFontSizeChange?.(clamped);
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
    >
      <div className="ui-ap-head">
        <span id={titleId} className="ui-ap-title">
          {resolvedTitle}
        </span>
        {!hideMode ? (
          <div className="ui-ap-mode-icons" role="group" aria-label={msg.modeGroupLabel}>
            <button
              type="button"
              className="ui-ap-mode-icon-btn ui-hit-expand"
              data-active={activeModePref === "light" ? "true" : undefined}
              aria-pressed={activeModePref === "light"}
              aria-label={msg.modeLight}
              title={msg.modeLight}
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
              data-cols={resolvedBundles.length === 4 || resolvedBundles.length <= 2 ? "2" : "3"}
            >
              {resolvedBundles.map(({ bundle, preview: pv, shortLabel, craftTag, packKey, active }) => (
                <button
                  key={bundle.id}
                  type="button"
                  title={bundle.description || bundle.label}
                  className="ui-ap-card"
                  data-active={active ? "true" : undefined}
                  aria-pressed={active}
                  onClick={() => onBundleSelect?.(bundle)}
                >
                  {active ? <CheckMark /> : null}
                  <div
                    className="ui-ap-mini-win"
                    data-pack={packKey}
                    data-design={bundle.design}
                    data-glass={pv.glass ? "true" : undefined}
                    data-dark-lock={bundle.previewDarkLock ? "true" : undefined}
                    style={{ background: pv.bg, borderColor: pv.border }}
                  >
                    <div className="ui-ap-mini-bar">
                      <span className="ui-ap-mini-dot" style={{ background: pv.accent }} />
                      <span className="ui-ap-mini-dot-muted" style={{ background: pv.text || pv.accent }} />
                      <span className="ui-ap-mini-pill" style={{ background: pv.accent }} />
                    </div>
                    <div className="ui-ap-mini-cols">
                      <span className="ui-ap-mini-rail" style={{ background: pv.surface }} />
                      <div className="ui-ap-mini-main" style={{ background: pv.surface }}>
                        <span className="ui-ap-mini-line" style={{ background: pv.text || pv.accent }} />
                        <span className="ui-ap-mini-line-short" style={{ background: pv.accent }} />
                      </div>
                    </div>
                  </div>
                  <div className="ui-ap-card-caption">
                    <span className="ui-ap-card-name">{shortLabel}</span>
                    {craftTag ? <span className="ui-ap-card-sub">{craftTag}</span> : null}
                  </div>
                </button>
              ))}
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
              {palettes.map((item) => {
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
                    style={{
                      background: item.accent
                        ? `linear-gradient(135deg, ${item.swatch}, ${item.accent})`
                        : item.swatch,
                    }}
                    onClick={() => onPaletteChange?.(item.value)}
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
                {fontSizeStops.map((stop) => (
                  <button
                    key={stop.value}
                    type="button"
                    className="ui-ap-seg-btn"
                    data-active={safeSize === stop.value ? "true" : undefined}
                    aria-pressed={safeSize === stop.value}
                    title={`${stop.value}px`}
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
                {fonts.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    className="ui-ap-seg-btn"
                    style={{ fontFamily: item.family }}
                    data-active={font === item.value ? "true" : undefined}
                    aria-pressed={font === item.value}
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
                {densities.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    className="ui-ap-seg-btn"
                    data-active={density === item.value ? "true" : undefined}
                    aria-pressed={density === item.value}
                    onClick={() => onDensityChange?.(item.value)}
                  >
                    {labelForDensity(item)}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <div className="ui-ap-foot">
        <span>
          {activeThemeShortLabel} · {activeFontLabel} · {safeSize}px
        </span>
        {shouldShowReset ? (
          <button type="button" className="ui-ap-reset-btn" onClick={() => onReset?.()}>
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
              <div className="ui-ap-portal-wrap" style={posStyle}>
                {panelBody}
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
