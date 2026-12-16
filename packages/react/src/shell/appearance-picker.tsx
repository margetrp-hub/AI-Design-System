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
  ALL_FONTS,
  ALL_PALETTES,
  APPEARANCE_TAB_ORDER,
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
  formatAppearanceFontSizeTag,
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
  const panelWidth = Math.min(376, window.innerWidth - 16);
  const availableBelow = window.innerHeight - rect.bottom - 16;
  const availableAbove = rect.top - 16;
  const placeAbove = availableBelow < 280 && availableAbove > availableBelow;
  const maxHeight = Math.max(220, Math.min(620, placeAbove ? availableAbove : availableBelow));
  const top = placeAbove
    ? Math.max(12, rect.top - Math.min(maxHeight, 520) - 8)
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
  modeLocked = false,
  modeLockedHint,
  design = "ios",
  palette = "ios",
  pack,
  decoration,
  font = "geist",
  fontSize = 16,
  density = "comfortable",
  bundles = DEFAULT_BUNDLES,
  designs = DEFAULT_DESIGNS,
  palettes = DEFAULT_PALETTES,
  decorations,
  fonts = DEFAULT_FONTS,
  densities = DEFAULT_DENSITIES,
  fontSizeStops = DEFAULT_FONT_SIZE_STOPS,
  minFontSize = 13,
  maxFontSize = 19,
  fontSizeStep = 1,
  defaultFontSize = 16,
  defaultTab = "theme",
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
  onDesignChange,
  onPaletteChange,
  onDecorationChange,
  onFontChange,
  onFontSizeChange,
  onDensityChange,
  onReset,
}: UiAppearancePickerProps) {
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const [activeTab, setActiveTab] = useState<AppearanceTab>(defaultTab);
  const currentOpen = open !== undefined ? open : internalOpen;
  const anchorRef = useRef<HTMLSpanElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Partial<Record<AppearanceTab, HTMLButtonElement | null>>>({});
  const [posStyle, setPosStyle] = useState<CSSProperties>({ position: "fixed", top: 52, right: 12 });
  const portalProps = useUiPortalThemeProps();
  const themeLocale = useUiLocale();
  const msg = locale ? getUiMessages(locale).appearance : themeLocale.messages.appearance;
  const resolvedTitle = title ?? msg.title;
  const resolvedLabel = label ?? msg.triggerLabel;
  const tabItems: ReadonlyArray<{ id: AppearanceTab; label: string }> = [
    { id: "theme", label: msg.tabTheme },
    { id: "style", label: msg.tabStyle },
    { id: "typography", label: msg.tabTypography },
  ];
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
  const modeFooterLabel =
    activeModePref === "system"
      ? msg.shortSystem
      : effectiveMode === "dark"
        ? msg.shortDark
        : msg.shortLight;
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

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  const {
    safeMin,
    safeMax,
    safeStep,
    safeDefaultSize,
    safeSize,
    fillPercent,
    tickCount,
  } = normalizeAppearanceFontMetrics({
    fontSize,
    defaultFontSize,
    minFontSize,
    maxFontSize,
    fontSizeStep,
  });
  const activeFontFamily =
    fonts.find((item) => item.value === font)?.family ??
    ALL_FONTS.find((item) => item.value === font)?.family ??
    fonts[0]?.family;
  const activePaletteLabel =
    (
      palettes.find((p) => p.value === palette) ??
      ALL_PALETTES.find((p) => p.value === palette)
    )?.label.replace("（默认）", "") ?? palette;
  const activeFontLabel =
    fonts.find((f) => f.value === font)?.label ??
    ALL_FONTS.find((f) => f.value === font)?.label ??
    font;
  const bundlePairCounts = new Map<string, number>();
  for (const b of bundles) {
    const k = `${b.design}::${b.palette}`;
    bundlePairCounts.set(k, (bundlePairCounts.get(k) ?? 0) + 1);
  }
  const sizeBadgeLabel = formatAppearanceFontSizeTag(safeSize, fontSizeStops);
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
      const target =
        panelRef.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]') ??
        panelRef.current;
      target?.focus();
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

  const handleTabKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, index: number) => {
    let targetIdx = -1;
    if (event.key === "ArrowRight") targetIdx = (index + 1) % APPEARANCE_TAB_ORDER.length;
    else if (event.key === "ArrowLeft")
      targetIdx = (index - 1 + APPEARANCE_TAB_ORDER.length) % APPEARANCE_TAB_ORDER.length;
    else if (event.key === "Home") targetIdx = 0;
    else if (event.key === "End") targetIdx = APPEARANCE_TAB_ORDER.length - 1;
    if (targetIdx < 0) return;
    event.preventDefault();
    const nextTab = APPEARANCE_TAB_ORDER[targetIdx].id;
    setActiveTab(nextTab);
    requestAnimationFrame(() => tabRefs.current[nextTab]?.focus());
  };

  const emitFontSize = (next: number) => {
    if (!Number.isFinite(next)) return;
    const clamped = Math.max(safeMin, Math.min(safeMax, next));
    onFontSizeChange?.(clamped);
  };

  const renderSlider = (compact: boolean) => (
    <div className="ui-ap-slider-box" data-compact={compact ? "true" : undefined}>
      <div className="ui-ap-slider-top">
        <span className="ui-ap-section-label">{msg.fontSizeLabel}</span>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <span className="ui-ap-size-pill">
            {safeSize}px · {sizeBadgeLabel}
          </span>
          {!compact && safeSize !== safeDefaultSize ? (
            <button
              type="button"
              className="ui-ap-reset-btn"
              onClick={() => emitFontSize(safeDefaultSize)}
            >
              {msg.fontSizeReset}
            </button>
          ) : null}
        </div>
      </div>
      <div className="ui-ap-slider-row">
        <button
          type="button"
          className="ui-ap-step-btn"
          aria-label={msg.fontSizeDecrease}
          disabled={safeSize <= safeMin}
          onClick={() => emitFontSize(safeSize - safeStep)}
          style={{ fontSize: 11 }}
        >
          A-
        </button>
        <div className="ui-ap-range-wrap">
          <div className="ui-ap-range-track" aria-hidden="true">
            <div className="ui-ap-range-fill" style={{ width: `${fillPercent}%` }} />
          </div>
          <div className="ui-ap-range-ticks" aria-hidden="true">
            {Array.from({ length: tickCount }, (_, i) => (
              <span key={i} className="ui-ap-range-tick" />
            ))}
          </div>
          <input
            type="range"
            className="ui-ap-range-input"
            aria-label={msg.fontSizeSliderLabel}
            aria-valuetext={`${safeSize}px (${sizeBadgeLabel})`}
            min={safeMin}
            max={safeMax}
            step={safeStep}
            value={safeSize}
            onChange={(e) => emitFontSize(Number(e.target.value))}
          />
        </div>
        <button
          type="button"
          className="ui-ap-step-btn"
          aria-label={msg.fontSizeIncrease}
          disabled={safeSize >= safeMax}
          onClick={() => emitFontSize(safeSize + safeStep)}
          style={{ fontSize: 13 }}
        >
          A+
        </button>
      </div>
      {!compact && fontSizeStops.length > 0 ? (
        <div className="ui-ap-stops">
          {fontSizeStops.map((stop) => (
            <button
              key={stop.value}
              type="button"
              className="ui-ap-stop-btn"
              data-active={safeSize === stop.value ? "true" : undefined}
              aria-pressed={safeSize === stop.value}
              onClick={() => emitFontSize(stop.value)}
            >
              {stop.label} {stop.value}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );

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
        <div className="ui-ap-tabs" role="tablist" aria-label={msg.tabsAriaLabel}>
          {tabItems.map((tab, tabIdx) => (
            <button
              key={tab.id}
              id={`${baseId}-tab-${tab.id}`}
              ref={(el) => {
                tabRefs.current[tab.id] = el;
              }}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls={`${baseId}-panel-${tab.id}`}
              tabIndex={activeTab === tab.id ? 0 : -1}
              className="ui-ap-tab"
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(e) => handleTabKeyDown(e, tabIdx)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div
        id={`${baseId}-panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${activeTab}`}
        tabIndex={0}
        className="ui-ap-body"
      >
        {activeTab === "theme" ? (
          <>
            <div className="ui-ap-section">
              <div className="ui-ap-mode-row">
                <span className="ui-ap-section-label">{msg.modeLabel}</span>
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
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <rect x="2" y="3" width="20" height="14" rx="2" />
                        <path d="M8 21h8M12 17v4" />
                      </svg>
                    </button>
                  ) : null}
                </div>
              </div>
              {modeLocked ? (
                <p className="ui-ap-mode-lock-hint" role="note">
                  {modeLockedHint || msg.modeLockedDefault}
                </p>
              ) : null}
            </div>

            {bundles.length > 0 ? (
              <div className="ui-ap-section">
                <div className="ui-ap-section-head">
                  <span className="ui-ap-section-label">{msg.bundlesLabel}</span>
                  <span className="ui-ap-section-meta">{msg.bundlesMeta}</span>
                </div>
                <div
                  className="ui-ap-bundle-grid"
                  data-cols={bundles.length === 4 || bundles.length <= 2 ? "2" : "3"}
                >
                  {bundles.map((bundle) => {
                    const hasDuplicatePair =
                      (bundlePairCounts.get(`${bundle.design}::${bundle.palette}`) ?? 0) > 1;
                    const active = pack
                      ? pack === (bundle.packId ?? bundle.id)
                      : design === bundle.design &&
                        palette === bundle.palette &&
                        (!hasDuplicatePair || effectiveMode === bundle.mode);
                    const pv = resolveAppearanceBundlePreview(
                      bundle,
                      adaptivePreview ? effectiveMode : undefined,
                    );
                    const shortLabel = bundle.badge || bundle.label.split("·")[0].trim();
                    return (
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
                          data-glass={pv.glass ? "true" : undefined}
                          style={{ background: pv.bg, borderColor: pv.border }}
                        >
                          <div className="ui-ap-mini-bar">
                            <span className="ui-ap-mini-dot" style={{ background: pv.accent }} />
                            <span className="ui-ap-mini-pill" style={{ background: pv.accent }} />
                          </div>
                          <div
                            className="ui-ap-mini-main"
                            style={{ background: pv.surface, flex: 1 }}
                          >
                            <span className="ui-ap-mini-line" style={{ background: pv.text || pv.accent }} />
                            <span className="ui-ap-mini-line-short" style={{ background: pv.accent }} />
                          </div>
                        </div>
                        <div className="ui-ap-card-caption">
                          <span className="ui-ap-card-name">{shortLabel}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {palettes.length > 0 ? (
              <div className="ui-ap-section">
                <div className="ui-ap-section-head">
                  <span className="ui-ap-section-label">{msg.palettesLabel}</span>
                  <span className="ui-ap-section-meta">
                    {activePaletteLabel}
                  </span>
                </div>
                <div className="ui-ap-palette-grid">
                  {palettes.map((item) => {
                    const active = palette === item.value;
                    const cleanLabel = item.label.replace("（默认）", "");
                    return (
                      <button
                        key={item.value}
                        type="button"
                        className="ui-ap-palette-card"
                        data-active={active ? "true" : undefined}
                        aria-pressed={active}
                        onClick={() => onPaletteChange?.(item.value)}
                      >
                        {active ? <CheckMark /> : null}
                        <div className="ui-ap-palette-top">
                          <span
                            className="ui-ap-swatch-orb"
                            style={{
                              background: item.accent
                                ? `linear-gradient(135deg, ${item.swatch}, ${item.accent})`
                                : item.swatch,
                            }}
                          />
                          <span className="ui-ap-card-name">{cleanLabel}</span>
                        </div>
                        <span
                          className="ui-ap-palette-bar"
                          style={{
                            background: `linear-gradient(90deg, ${item.swatch}, color-mix(in srgb, ${item.swatch} 28%, transparent))`,
                          }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {renderSlider(true)}
          </>
        ) : null}

        {activeTab === "style" ? (
          <>
            {designs.length > 0 ? (
              <div className="ui-ap-section">
                <div className="ui-ap-section-head">
                  <span className="ui-ap-section-label">{msg.designsLabel}</span>
                  <span className="ui-ap-section-meta">
                    {designs.find((d) => d.value === design)?.label ?? design}
                  </span>
                </div>
                <div className="ui-ap-design-grid">
                  {designs.map((item) => {
                    const active = design === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        title={item.description}
                        className="ui-ap-card"
                        data-active={active ? "true" : undefined}
                        aria-pressed={active}
                        onClick={() => onDesignChange?.(item.value)}
                      >
                        {active ? <CheckMark /> : null}
                        <div className="ui-ap-design-stage" data-ap-style={item.value}>
                          <div className="ui-ap-design-tile">
                            <span className="ui-ap-mini-line" style={{ background: "currentColor", width: "78%" }} />
                            <span className="ui-ap-mini-line-short" style={{ background: "currentColor" }} />
                          </div>
                          <div className="ui-ap-design-accent" />
                        </div>
                        <div className="ui-ap-card-caption">
                          <span className="ui-ap-card-name">{item.label}</span>
                        </div>
                        {item.description ? (
                          <span className="ui-ap-card-sub" style={{ paddingInline: 2 }}>
                            {item.description.split("·")[0].trim()}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {decorations && decorations.length > 0 ? (
              <div className="ui-ap-section">
                <div className="ui-ap-section-head">
                  <span className="ui-ap-section-label">{msg.decorationsLabel}</span>
                  <span className="ui-ap-section-meta">
                    {decorations.find((d) => d.value === decoration)?.label ?? decoration ?? ""}
                  </span>
                </div>
                <div className="ui-ap-decoration-grid">
                  {decorations.map((item) => {
                    const active = decoration === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        title={item.description || item.label}
                        className="ui-ap-decoration-chip"
                        data-active={active ? "true" : undefined}
                        aria-pressed={active}
                        onClick={() => onDecorationChange?.(item.value)}
                      >
                        <span className="ui-ap-card-name">{item.label}</span>
                        {item.description ? (
                          <span className="ui-ap-card-sub">{item.description}</span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {densities.length > 0 ? (
              <div className="ui-ap-section">
                <div className="ui-ap-section-head">
                  <span className="ui-ap-section-label">{msg.densitiesLabel}</span>
                  <span className="ui-ap-section-meta">
                    {densities.find((d) => d.value === density)?.label.split("（")[0] ?? density}
                  </span>
                </div>
                <div className="ui-ap-density-grid">
                  {densities.map((item) => {
                    const active = density === item.value;
                    const rows = item.value === "compact" ? 3 : 2;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        className="ui-ap-card"
                        data-active={active ? "true" : undefined}
                        aria-pressed={active}
                        onClick={() => onDensityChange?.(item.value)}
                      >
                        {active ? <CheckMark /> : null}
                        <div className="ui-ap-density-preview" data-density={item.value}>
                          {Array.from({ length: rows }, (_, i) => (
                            <span key={i} className="ui-ap-density-row" />
                          ))}
                        </div>
                        <div className="ui-ap-card-caption">
                          <span className="ui-ap-card-name">{item.label.split("（")[0]}</span>
                          <span className="ui-ap-card-sub">
                            {item.description ??
                              (item.value === "compact"
                                ? msg.densityCompactFallback
                                : msg.densityComfortableFallback)}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </>
        ) : null}

        {activeTab === "typography" ? (
          <>
            {renderSlider(false)}
            <div className="ui-ap-live-sample" style={{ fontFamily: activeFontFamily }}>
              <span style={{ fontSize: `${safeSize}px`, fontWeight: 600, lineHeight: 1.35 }}>
                {msg.fontSizePreviewTitle} · {safeSize}px
              </span>
              <span style={{ fontSize: `${Math.max(11, safeSize - 3)}px`, opacity: 0.72 }}>
                Requests 1,280 · P90 245ms · 99.8%
              </span>
            </div>

            {fonts.length > 0 ? (
              <div className="ui-ap-section">
                <div className="ui-ap-section-head">
                  <span className="ui-ap-section-label">{msg.fontsLabel}</span>
                  <span className="ui-ap-section-meta">
                    {activeFontLabel}
                  </span>
                </div>
                <div className="ui-ap-font-grid">
                  {fonts.map((item) => {
                    const active = font === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        className="ui-ap-card"
                        data-active={active ? "true" : undefined}
                        aria-pressed={active}
                        onClick={() => onFontChange?.(item.value)}
                      >
                        {active ? <CheckMark /> : null}
                        <div className="ui-ap-font-specimen" style={{ fontFamily: item.family }}>
                          <span className="ui-ap-font-glyph">{item.sample || "Aa"}</span>
                          <span className="ui-ap-font-demo">{msg.fontDemoText}</span>
                        </div>
                        <div className="ui-ap-card-caption">
                          <span className="ui-ap-card-name" style={{ fontFamily: item.family }}>
                            {item.label}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </>
        ) : null}
      </div>

      <div className="ui-ap-foot">
        <span>
          {modeFooterLabel} ·{" "}
          {designs.find((d) => d.value === design)?.label ?? design} · {safeSize}px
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
