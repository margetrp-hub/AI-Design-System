"use client";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { classes, UiButton, useUiLocale } from "../primitives/primitives.js";

export interface MediaGalleryItem {
  id: string;
  title: string;
  kind: "image" | "video" | "audio" | "doc";
  thumbUrl?: string;
  meta?: string;
}

export interface UiMediaGalleryGridProps {
  items: ReadonlyArray<MediaGalleryItem>;
  selectedId?: string;
  defaultSelectedId?: string;
  onSelectedChange?: (id: string) => void;
  label?: string;
  className?: string;
}

export function UiMediaGalleryGrid({
  items,
  selectedId,
  defaultSelectedId = "",
  onSelectedChange,
  label = "媒体素材库",
  className,
}: UiMediaGalleryGridProps) {
  const [internal, setInternal] = useState(defaultSelectedId);
  const current = selectedId !== undefined ? selectedId : internal;

  const choose = (id: string) => {
    if (selectedId === undefined) setInternal(id);
    onSelectedChange?.(id);
  };

  return (
    <section className={classes("ui-media-gallery", className)} aria-label={label}>
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          className="ui-media-tile"
          aria-pressed={current === item.id}
          onClick={() => choose(item.id)}
        >
          {item.thumbUrl ? (
            <img className="ui-media-thumb" src={item.thumbUrl} alt={item.title} />
          ) : (
            <div className="ui-media-thumb">{item.kind.toUpperCase()}</div>
          )}
          <strong style={{ fontSize: "var(--ui-font-caption)" }}>{item.title}</strong>
          {item.meta ? <small style={{ color: "var(--ui-muted)" }}>{item.meta}</small> : null}
        </button>
      ))}
    </section>
  );
}

export interface UiImageCompareSliderProps {
  beforeLabel?: string;
  afterLabel?: string;
  beforeText: string;
  afterText: string;
  split?: number;
  defaultSplit?: number;
  onSplitChange?: (val: number) => void;
  className?: string;
}

export function UiImageCompareSlider({
  beforeLabel = "处理前",
  afterLabel = "处理后",
  beforeText,
  afterText,
  split,
  defaultSplit = 50,
  onSplitChange,
  className,
}: UiImageCompareSliderProps) {
  const [internal, setInternal] = useState(defaultSplit);
  const current = split !== undefined ? split : internal;

  return (
    <section className={classes("ui-image-compare", className)} aria-label="视觉结果对比">
      <div className="ui-endpoint-head">
        <small style={{ color: "var(--ui-muted)" }}>
          {beforeLabel} vs {afterLabel}
        </small>
        <small style={{ fontFamily: "var(--ui-font-mono)" }}>{current}%</small>
      </div>
      <div className="ui-compare-stage">
        <div className="ui-compare-before">
          <strong>{beforeLabel}</strong>
          <p style={{ margin: "var(--ui-space-1) 0 0", fontSize: "var(--ui-font-caption)" }}>{beforeText}</p>
        </div>
        <div
          className="ui-compare-after"
          style={{ clipPath: `inset(0 ${100 - current}% 0 0)` }}
        >
          <strong>{afterLabel}</strong>
          <p style={{ margin: "var(--ui-space-1) 0 0", fontSize: "var(--ui-font-caption)" }}>{afterText}</p>
        </div>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={current}
        aria-label="对比滑块比例"
        onChange={(e) => {
          const val = Number(e.target.value);
          if (split === undefined) setInternal(val);
          onSplitChange?.(val);
        }}
      />
    </section>
  );
}

export interface UiLightboxModalProps {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  title: string;
  caption?: string;
  children?: ReactNode;
  className?: string;
}

export function UiLightboxModal({
  open,
  onOpenChange,
  title,
  caption,
  children,
  className,
}: UiLightboxModalProps) {
  useEffect(() => {
    if (!open || typeof window === "undefined") return;
    const onKeydown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange?.(false);
    };
    window.addEventListener("keydown", onKeydown);
    return () => window.removeEventListener("keydown", onKeydown);
  }, [open, onOpenChange]);

  if (!open) return null;
  return (
    <div
      className={classes("ui-lightbox-backdrop", className)}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onOpenChange?.(false);
      }}
    >
      <article className="ui-lightbox-card">
        <header className="ui-endpoint-head">
          <strong>{title}</strong>
          <UiButton size="sm" variant="ghost" onClick={() => onOpenChange?.(false)}>
            关闭
          </UiButton>
        </header>
        {children}
        {caption ? <small style={{ color: "var(--ui-muted)" }}>{caption}</small> : null}
      </article>
    </div>
  );
}

export interface VideoMarker {
  id: string;
  timeLabel: string;
  label: string;
}

export interface UiVideoMarkerBarProps {
  durationLabel: string;
  markers: ReadonlyArray<VideoMarker>;
  activeMarkerId?: string;
  onJump?: (id: string) => void;
  className?: string;
}

export function UiVideoMarkerBar({
  durationLabel,
  markers,
  activeMarkerId,
  onJump,
  className,
}: UiVideoMarkerBarProps) {
  return (
    <section className={classes("ui-video-markers", className)} aria-label="时间轴标记点">
      <header className="ui-endpoint-head">
        <strong>时间轴打点</strong>
        <small style={{ fontFamily: "var(--ui-font-mono)", color: "var(--ui-muted)" }}>
          总长 {durationLabel}
        </small>
      </header>
      <div className="ui-actions">
        {markers.map((m) => (
          <button
            key={m.id}
            type="button"
            className="ui-seg-btn"
            style={{ border: "1px solid var(--ui-border)" }}
            aria-pressed={activeMarkerId === m.id}
            onClick={() => onJump?.(m.id)}
          >
            <code>{m.timeLabel}</code> {m.label}
          </button>
        ))}
      </div>
    </section>
  );
}

export interface UiAspectRatioPickerProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (ratio: string) => void;
  ratios?: ReadonlyArray<string>;
  label?: string;
  className?: string;
}

export function UiAspectRatioPicker({
  value,
  defaultValue = "16:9",
  onValueChange,
  ratios = ["1:1", "4:3", "16:9", "9:16", "21:9"],
  label = "画面比例",
  className,
}: UiAspectRatioPickerProps) {
  const [internal, setInternal] = useState(defaultValue);
  const current = value !== undefined ? value : internal;

  const choose = (r: string) => {
    if (value === undefined) setInternal(r);
    onValueChange?.(r);
  };

  return (
    <div className={classes("ui-ratio-picker", className)} role="group" aria-label={label}>
      {ratios.map((r) => (
        <button
          key={r}
          type="button"
          className="ui-seg-btn"
          style={{ border: "1px solid var(--ui-border)" }}
          aria-pressed={current === r}
          onClick={() => choose(r)}
        >
          {r}
        </button>
      ))}
    </div>
  );
}

export interface SwatchOption {
  id: string;
  label: string;
  hex: string;
}

export interface UiColorSwatchPickerProps {
  swatches: ReadonlyArray<SwatchOption>;
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  label?: string;
  className?: string;
}

export function UiColorSwatchPicker({
  swatches,
  value,
  defaultValue = "",
  onValueChange,
  label = "色板选择",
  className,
}: UiColorSwatchPickerProps) {
  const [internal, setInternal] = useState(defaultValue);
  const current = value !== undefined ? value : internal;

  const choose = (id: string) => {
    if (value === undefined) setInternal(id);
    onValueChange?.(id);
  };

  return (
    <div className={classes("ui-swatch-picker", className)} role="group" aria-label={label}>
      {swatches.map((item) => (
        <button
          key={item.id}
          type="button"
          className="ui-swatch-btn"
          style={{ backgroundColor: item.hex }}
          aria-label={item.label}
          aria-pressed={current === item.id}
          onClick={() => choose(item.id)}
        />
      ))}
    </div>
  );
}

export interface UiCanvasToolbarProps {
  zoom?: number;
  minZoom?: number;
  maxZoom?: number;
  step?: number;
  mode?: "select" | "pan";
  showModeSwitch?: boolean;
  ariaLabel?: string;
  onZoomIn?: (nextZoom: number) => void;
  onZoomOut?: (nextZoom: number) => void;
  onZoomReset?: (nextZoom: number) => void;
  onFitView?: () => void;
  onModeChange?: (mode: "select" | "pan") => void;
  children?: ReactNode;
  className?: string;
}

export function UiCanvasToolbar({
  zoom = 100,
  minZoom = 25,
  maxZoom = 400,
  step = 25,
  mode = "select",
  showModeSwitch = true,
  ariaLabel,
  onZoomIn,
  onZoomOut,
  onZoomReset,
  onFitView,
  onModeChange,
  children,
  className,
}: UiCanvasToolbarProps) {
  const { t } = useUiLocale();
  const resolvedAriaLabel = ariaLabel ?? t("canvas.toolbarLabel");
  const stepZoom = (delta: number) => Math.max(minZoom, Math.min(maxZoom, zoom + delta));

  return (
    <div className={classes("ui-canvas-toolbar", className)} role="toolbar" aria-label={resolvedAriaLabel}>
      {showModeSwitch ? (
        <div className="ui-canvas-toolbar-group" role="group" aria-label={t("canvas.modeGroupLabel")}>
          <button
            type="button"
            className="ui-seg-btn"
            aria-pressed={mode === "select"}
            onClick={() => onModeChange?.("select")}
          >
            {t("canvas.selectMode")}
          </button>
          <button
            type="button"
            className="ui-seg-btn"
            aria-pressed={mode === "pan"}
            onClick={() => onModeChange?.("pan")}
          >
            {t("canvas.panMode")}
          </button>
        </div>
      ) : null}

      <div className="ui-canvas-toolbar-group" role="group" aria-label={t("canvas.zoomGroupLabel")}>
        <button
          type="button"
          className="ui-canvas-toolbar-btn"
          aria-label={t("canvas.zoomOut")}
          disabled={zoom <= minZoom}
          onClick={() => onZoomOut?.(stepZoom(-step))}
        >
          -
        </button>
        <button
          type="button"
          className="ui-canvas-toolbar-zoom ui-tabular-nums"
          aria-label={t("canvas.zoomReset")}
          onClick={() => onZoomReset?.(100)}
        >
          {zoom}%
        </button>
        <button
          type="button"
          className="ui-canvas-toolbar-btn"
          aria-label={t("canvas.zoomIn")}
          disabled={zoom >= maxZoom}
          onClick={() => onZoomIn?.(stepZoom(step))}
        >
          +
        </button>
        <button
          type="button"
          className="ui-canvas-toolbar-btn"
          aria-label={t("canvas.fitView")}
          onClick={() => onFitView?.()}
        >
          {t("canvas.fitLabel")}
        </button>
      </div>

      {children ? <div className="ui-canvas-toolbar-group">{children}</div> : null}
    </div>
  );
}

export interface UiCarouselSlide {
  id: string;
  title: string;
  subtitle?: string;
  badge?: string;
  imageUrl?: string;
  accent?: string;
}

export interface UiCarouselProps {
  slides: ReadonlyArray<UiCarouselSlide>;
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  renderSlide?: (slide: UiCarouselSlide, index: number, active: boolean) => ReactNode;
  label?: string;
  loop?: boolean;
  showArrows?: boolean;
  showDots?: boolean;
  autoPlayMs?: number;
  aspectRatio?: string;
  className?: string;
}

export function UiCarousel({
  slides,
  index,
  defaultIndex = 0,
  onIndexChange,
  renderSlide,
  label = "轮播展示",
  loop = true,
  showArrows = true,
  showDots = true,
  autoPlayMs = 0,
  aspectRatio = "16 / 9",
  className,
}: UiCarouselProps) {
  const [internal, setInternal] = useState(defaultIndex);
  const [paused, setPaused] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const lockRef = useRef(false);
  const lockTimerRef = useRef<number | undefined>(undefined);

  const total = slides.length;
  const rawIndex = index !== undefined ? index : internal;
  const safeIndex = total > 0 ? ((rawIndex % total) + total) % total : 0;
  const canPrev = total > 1 && (loop || safeIndex > 0);
  const canNext = total > 1 && (loop || safeIndex < total - 1);

  function goTo(next: number, smooth = true) {
    if (!total) return;
    const clamped = loop
      ? ((next % total) + total) % total
      : Math.max(0, Math.min(total - 1, next));
    if (index === undefined) setInternal(clamped);
    onIndexChange?.(clamped);
    const el = trackRef.current;
    if (!el) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    lockRef.current = true;
    if (lockTimerRef.current) window.clearTimeout(lockTimerRef.current);
    el.scrollTo({
      left: clamped * el.clientWidth,
      behavior: smooth && !reduced ? "smooth" : "auto",
    });
    lockTimerRef.current = window.setTimeout(() => {
      lockRef.current = false;
    }, 360);
  }

  useEffect(() => {
    if (!autoPlayMs || autoPlayMs < 1000 || total < 2 || paused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const id = window.setInterval(() => goTo(safeIndex + 1), autoPlayMs);
    return () => window.clearInterval(id);
  }, [autoPlayMs, paused, safeIndex, total]);

  useEffect(() => {
    return () => {
      if (lockTimerRef.current) window.clearTimeout(lockTimerRef.current);
    };
  }, []);

  function onKeyDown(event: ReactKeyboardEvent<HTMLElement>) {
    if (event.key === "ArrowLeft" && canPrev) {
      event.preventDefault();
      goTo(safeIndex - 1);
    } else if (event.key === "ArrowRight" && canNext) {
      event.preventDefault();
      goTo(safeIndex + 1);
    }
  }

  return (
    <section
      className={classes("ui-carousel", className)}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="ui-carousel-stage" style={{ aspectRatio }}>
        <div
          ref={trackRef}
          className="ui-carousel-track"
          onScroll={() => {
            if (lockRef.current) return;
            const el = trackRef.current;
            if (!el || el.clientWidth <= 0) return;
            const idx = Math.round(el.scrollLeft / el.clientWidth);
            if (idx >= 0 && idx < total && idx !== safeIndex) {
              if (index === undefined) setInternal(idx);
              onIndexChange?.(idx);
            }
          }}
        >
          {slides.map((slide, idx) => (
            <div
              key={slide.id}
              className="ui-carousel-slide"
              role="group"
              aria-roledescription="slide"
              aria-label={`${idx + 1} / ${total}: ${slide.title}`}
              style={slide.accent ? ({ "--ui-carousel-accent": slide.accent } as CSSProperties) : undefined}
            >
              {renderSlide ? (
                renderSlide(slide, idx, idx === safeIndex)
              ) : (
                <>
                  {slide.imageUrl ? (
                    <img src={slide.imageUrl} alt={slide.title} className="ui-carousel-img" loading="lazy" />
                  ) : (
                    <div className="ui-carousel-art" aria-hidden="true" />
                  )}
                  <div className="ui-carousel-caption">
                    {slide.badge ? <span className="ui-carousel-badge">{slide.badge}</span> : null}
                    <strong>{slide.title}</strong>
                    {slide.subtitle ? <p>{slide.subtitle}</p> : null}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
        {showArrows && total > 1 ? (
          <>
            <button
              type="button"
              className="ui-carousel-nav ui-carousel-prev"
              aria-label="上一张"
              disabled={!canPrev}
              onClick={() => goTo(safeIndex - 1)}
            >
              <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M10 3.5 5.5 8 10 12.5" />
              </svg>
            </button>
            <button
              type="button"
              className="ui-carousel-nav ui-carousel-next"
              aria-label="下一张"
              disabled={!canNext}
              onClick={() => goTo(safeIndex + 1)}
            >
              <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 3.5 10.5 8 6 12.5" />
              </svg>
            </button>
          </>
        ) : null}
      </div>
      {showDots && total > 1 ? (
        <div className="ui-carousel-dots" role="tablist" aria-label={`${label} 指示器`}>
          {slides.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              role="tab"
              className="ui-carousel-dot"
              aria-selected={idx === safeIndex}
              data-active={idx === safeIndex || undefined}
              aria-label={`切换到第 ${idx + 1} 张：${slide.title}`}
              onClick={() => goTo(idx)}
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}
