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
import { classes, useUiPortalThemeProps } from "./primitives.js";
import { focusTriggerTarget } from "./overlays.js";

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

export interface UiAppearancePickerProps {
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
  open?: boolean;
  defaultOpen?: boolean;
  inline?: boolean;
  showReset?: boolean;
  trigger?: ReactNode;
  className?: string;
  onOpenChange?: (open: boolean) => void;
  onModeChange?: (mode: "light" | "dark") => void;
  onBundleSelect?: (bundle: AppearanceBundleOption) => void;
  onDesignChange?: (design: string) => void;
  onPaletteChange?: (palette: string) => void;
  onFontChange?: (font: string) => void;
  onFontSizeChange?: (fontSize: number) => void;
  onDensityChange?: (density: "comfortable" | "compact") => void;
  onReset?: () => void;
}

const DEFAULT_FONT_SIZE_STOPS: ReadonlyArray<AppearanceFontSizeStop> = [
  { value: 14, label: "较小" },
  { value: 16, label: "标准" },
  { value: 17, label: "偏大" },
  { value: 18, label: "大号" },
];

const DEFAULT_DENSITIES: ReadonlyArray<AppearanceDensityOption> = [
  { value: "comfortable", label: "舒适", description: "均衡舒展留白" },
  { value: "compact", label: "紧凑", description: "高密多行视野" },
];

const DEFAULT_DESIGNS: ReadonlyArray<AppearanceDesignOption> = [
  { value: "glass", label: "液态玻璃", description: "通透折射棱线" },
  { value: "base", label: "经典极简", description: "标准均衡工作台" },
  { value: "geist", label: "极简线框", description: "高反差精密网格" },
  { value: "astryx", label: "轻盈层级", description: "柔和圆角景深" },
  { value: "soft", label: "柔光纸感", description: "温润低对比纸面" },
  { value: "industrial", label: "硬朗仪表", description: "0px 锐角控制台" },
];

const DEFAULT_PALETTES: ReadonlyArray<AppearancePaletteOption> = [
  { value: "glacier", label: "冰川蓝", swatch: "#0E63E5" },
  { value: "black-gold", label: "黑金流光", swatch: "#D4AF37" },
  { value: "vermilion", label: "和纸朱印", swatch: "#B83828" },
  { value: "neutral-black", label: "中性墨黑", swatch: "#282828" },
  { value: "cobalt", label: "钴蓝", swatch: "#355AE8" },
  { value: "jade", label: "翡翠绿", swatch: "#35765D" },
  { value: "iris", label: "暮紫", swatch: "#675BB2" },
];

const DEFAULT_FONTS: ReadonlyArray<AppearanceFontOption> = [
  { value: "geist", label: "极简现代", sample: "Aa", family: "'Geist Variable', 'PingFang SC', sans-serif" },
  { value: "system", label: "系统原生", sample: "Aa", family: "-apple-system, 'Microsoft YaHei UI', sans-serif" },
  { value: "editorial", label: "雅致衬线", sample: "文", family: "Georgia, 'Songti SC', serif" },
  { value: "mono", label: "极客等宽", sample: "01", family: "'Geist Mono Variable', Consolas, monospace" },
];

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

function resolveBundlePreview(bundle: AppearanceBundleOption): AppearanceBundlePreview {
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

function fontSizeTag(value: number, stops: ReadonlyArray<AppearanceFontSizeStop>): string {
  const exact = stops.find((s) => s.value === value);
  if (exact) return exact.label;
  if (value <= 13) return "极小";
  if (value === 15) return "略小";
  if (value >= 19) return "特大";
  return `${value}px`;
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

const TAB_ORDER: ReadonlyArray<{ id: AppearanceTab; label: string }> = [
  { id: "theme", label: "主题" },
  { id: "style", label: "风格" },
  { id: "typography", label: "字体" },
];

export function UiAppearancePicker({
  mode = "light",
  design = "glass",
  palette = "glacier",
  font = "geist",
  fontSize = 16,
  density = "comfortable",
  bundles = [],
  designs = DEFAULT_DESIGNS,
  palettes = DEFAULT_PALETTES,
  fonts = DEFAULT_FONTS,
  densities = DEFAULT_DENSITIES,
  fontSizeStops = DEFAULT_FONT_SIZE_STOPS,
  minFontSize = 13,
  maxFontSize = 19,
  fontSizeStep = 1,
  defaultFontSize = 16,
  defaultTab = "theme",
  title = "外观设置",
  label = "外观与主题",
  align = "end",
  open,
  defaultOpen = false,
  inline = false,
  showReset,
  trigger,
  className,
  onOpenChange,
  onModeChange,
  onBundleSelect,
  onDesignChange,
  onPaletteChange,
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

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  const safeMin =
    Number.isFinite(minFontSize) && Number.isFinite(maxFontSize)
      ? Math.min(minFontSize, maxFontSize)
      : 13;
  const safeMax =
    Number.isFinite(minFontSize) && Number.isFinite(maxFontSize)
      ? Math.max(minFontSize, maxFontSize)
      : 19;
  const safeStep = Number.isFinite(fontSizeStep) && fontSizeStep > 0 ? fontSizeStep : 1;
  const safeDefaultSize = Math.max(
    safeMin,
    Math.min(safeMax, Math.round(Number.isFinite(defaultFontSize) ? defaultFontSize : 16)),
  );
  const rawSize = Number.isFinite(fontSize) ? fontSize : safeDefaultSize;
  const safeSize = Math.max(safeMin, Math.min(safeMax, Math.round(rawSize)));
  const rangeSpan = Math.max(1, safeMax - safeMin);
  const fillPercent = ((safeSize - safeMin) / rangeSpan) * 100;
  const tickCount = Math.max(2, Math.floor(rangeSpan / safeStep) + 1);
  const activeFontFamily = fonts.find((item) => item.value === font)?.family ?? fonts[0]?.family;
  const sizeBadgeLabel = fontSizeTag(safeSize, fontSizeStops);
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
    if (event.key === "ArrowRight") targetIdx = (index + 1) % TAB_ORDER.length;
    else if (event.key === "ArrowLeft") targetIdx = (index - 1 + TAB_ORDER.length) % TAB_ORDER.length;
    else if (event.key === "Home") targetIdx = 0;
    else if (event.key === "End") targetIdx = TAB_ORDER.length - 1;
    if (targetIdx < 0) return;
    event.preventDefault();
    const nextTab = TAB_ORDER[targetIdx].id;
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
        <span className="ui-ap-section-label">字体大小</span>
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
              默认
            </button>
          ) : null}
        </div>
      </div>
      <div className="ui-ap-slider-row">
        <button
          type="button"
          className="ui-ap-step-btn"
          aria-label="减小字号"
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
            aria-label="调整全站字体大小"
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
          aria-label="增大字号"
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
          {title}
        </span>
        <div className="ui-ap-tabs" role="tablist" aria-label="外观设置分组">
          {TAB_ORDER.map((tab, tabIdx) => (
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
              <div className="ui-ap-section-head">
                <span className="ui-ap-section-label">明暗外观</span>
                <span className="ui-ap-section-meta">{mode === "dark" ? "深色" : "浅色"}</span>
              </div>
              <div className="ui-ap-mode-grid">
                {(
                  [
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
                  ]
                ).map((item) => {
                  const active = mode === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      className="ui-ap-card"
                      data-active={active ? "true" : undefined}
                      aria-pressed={active}
                      onClick={() => onModeChange?.(item.value)}
                    >
                      {active ? <CheckMark /> : null}
                      <div className="ui-ap-mini-win" style={{ background: item.bg }}>
                        <div className="ui-ap-mini-bar">
                          <span className="ui-ap-mini-dot" style={{ background: "#f87171" }} />
                          <span className="ui-ap-mini-dot" style={{ background: "#fbbf24" }} />
                          <span className="ui-ap-mini-dot" style={{ background: "#34d399" }} />
                          <span className="ui-ap-mini-pill" style={{ background: item.accent }} />
                        </div>
                        <div className="ui-ap-mini-cols">
                          <div className="ui-ap-mini-rail" style={{ background: item.rail }} />
                          <div className="ui-ap-mini-main" style={{ background: item.surface }}>
                            <span className="ui-ap-mini-line" style={{ background: item.line }} />
                            <span className="ui-ap-mini-line-short" style={{ background: item.line }} />
                          </div>
                        </div>
                      </div>
                      <div className="ui-ap-card-caption">
                        <span className="ui-ap-card-name">{item.label}</span>
                        <span className="ui-ap-card-sub">{item.sub}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {bundles.length > 0 ? (
              <div className="ui-ap-section">
                <div className="ui-ap-section-head">
                  <span className="ui-ap-section-label">精选主题</span>
                  <span className="ui-ap-section-meta">点击直切</span>
                </div>
                <div
                  className="ui-ap-bundle-grid"
                  data-cols={bundles.length === 4 || bundles.length <= 2 ? "2" : "3"}
                >
                  {bundles.map((bundle) => {
                    const active =
                      design === bundle.design &&
                      palette === bundle.palette &&
                      mode === bundle.mode;
                    const pv = resolveBundlePreview(bundle);
                    const shortLabel = bundle.label.split("·")[0].trim();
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
                  <span className="ui-ap-section-label">主题配色</span>
                  <span className="ui-ap-section-meta">
                    {palettes.find((p) => p.value === palette)?.label.replace("（默认）", "") ?? palette}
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
                  <span className="ui-ap-section-label">视觉语言</span>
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

            {densities.length > 0 ? (
              <div className="ui-ap-section">
                <div className="ui-ap-section-head">
                  <span className="ui-ap-section-label">信息密度</span>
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
                            {item.description ?? (item.value === "compact" ? "高密度" : "标准间距")}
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
                实时字号预览 · {safeSize}px
              </span>
              <span style={{ fontSize: `${Math.max(11, safeSize - 3)}px`, opacity: 0.72 }}>
                Requests 1,280 · P90 245ms · 99.8%
              </span>
            </div>

            {fonts.length > 0 ? (
              <div className="ui-ap-section">
                <div className="ui-ap-section-head">
                  <span className="ui-ap-section-label">字体风格</span>
                  <span className="ui-ap-section-meta">
                    {fonts.find((f) => f.value === font)?.label ?? font}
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
                          <span className="ui-ap-font-demo">中英 0123</span>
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
          {mode === "dark" ? "深色" : "浅色"} ·{" "}
          {designs.find((d) => d.value === design)?.label ?? design} · {safeSize}px
        </span>
        {shouldShowReset ? (
          <button type="button" className="ui-ap-reset-btn" onClick={() => onReset?.()}>
            恢复默认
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
            aria-label={label}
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
