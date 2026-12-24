"use client";
import { useEffect, useState, type ReactNode } from "react";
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
          <p style={{ margin: "var(--ui-space-1) 0 0", fontSize: 12 }}>{beforeText}</p>
        </div>
        <div
          className="ui-compare-after"
          style={{ clipPath: `inset(0 ${100 - current}% 0 0)` }}
        >
          <strong>{afterLabel}</strong>
          <p style={{ margin: "var(--ui-space-1) 0 0", fontSize: 12 }}>{afterText}</p>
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
