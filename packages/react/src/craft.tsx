"use client";
import {
  Fragment,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ComponentPropsWithoutRef,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  clampDialValue,
  computeProgressiveBlurLayers,
  computeWordRevealOpacities,
  dialAngleToValue,
  mountDitherCanvas,
  observeTaglineProgress,
  splitSlotCharacters,
  tokenizeTagline,
  valueToDialAngle,
  type DitherCanvasHandle,
  type DitherMode,
  type ProgressiveBlurDirection,
} from "@ai-design-system/effects";

export interface UiDitherCanvasProps extends ComponentPropsWithoutRef<"div"> {
  mode?: DitherMode;
  color?: string;
  intensity?: number;
  paused?: boolean;
  label?: string;
  children?: ReactNode;
}

export function UiDitherCanvas({
  mode = "bayer",
  color = "#60a5fa",
  intensity = 1,
  paused = false,
  label = "有序抖动与半色调光影画布",
  className = "",
  style,
  children,
  ...rest
}: UiDitherCanvasProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<DitherCanvasHandle | null>(null);

  useEffect(() => {
    handleRef.current = mountDitherCanvas(stageRef.current!, {
      mode,
      color,
      intensity,
      paused,
      pointerTarget: rootRef.current,
    });
    return () => {
      handleRef.current?.destroy();
      handleRef.current = null;
    };
  }, []);

  useEffect(() => {
    handleRef.current?.update({ mode, color, intensity, paused });
  }, [mode, color, intensity, paused]);

  const mergedStyle = {
    "--ui-dither-color": color,
    ...style,
  } as CSSProperties;

  const hasChildren = children !== undefined && children !== null && children !== false;

  return (
    <div
      {...rest}
      ref={rootRef}
      className={("ui-dither-canvas " + className).trim()}
      data-mode={mode}
      style={mergedStyle}
      role={hasChildren ? "region" : "img"}
      aria-label={label}
    >
      <div ref={stageRef} className="ui-dither-canvas-stage" aria-hidden="true" />
      {hasChildren ? <div className="ui-dither-canvas-content">{children}</div> : null}
    </div>
  );
}

export interface UiProgressiveBlurProps extends ComponentPropsWithoutRef<"div"> {
  direction?: ProgressiveBlurDirection;
  blurPx?: number;
  height?: number | string;
  label?: string;
  children?: ReactNode;
}

export function UiProgressiveBlur({
  direction = "bottom",
  blurPx = 18,
  height = 72,
  label,
  className = "",
  style,
  children,
  ...rest
}: UiProgressiveBlurProps) {
  const cssHeight = typeof height === "number" ? `${height}px` : height;
  const layers = useMemo(
    () => computeProgressiveBlurLayers(blurPx, 5, direction),
    [blurPx, direction],
  );

  const mergedStyle = {
    "--ui-pblur-height": cssHeight,
    ...style,
  } as CSSProperties;

  const hasChildren = children !== undefined && children !== null && children !== false;

  return (
    <div
      {...rest}
      className={("ui-progressive-blur " + className).trim()}
      data-direction={direction}
      style={mergedStyle}
      role={label ? "region" : undefined}
      aria-label={label || undefined}
    >
      {hasChildren ? (
        <div className="ui-progressive-blur-content">{children}</div>
      ) : null}
      <div
        className="ui-progressive-blur-stack"
        data-direction={direction}
        aria-hidden="true"
      >
        {layers.map((layer) => (
          <span
            key={layer.index}
            className="ui-progressive-blur-layer"
            style={
              {
                "--ui-pblur-step": `${layer.blurPx}px`,
                "--ui-pblur-mask": layer.maskImage,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}

export interface UiMorphPopoverProps extends ComponentPropsWithoutRef<"div"> {
  triggerLabel: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  label?: string;
  children?: ReactNode;
}

export function UiMorphPopover({
  triggerLabel,
  open,
  defaultOpen = false,
  onOpenChange,
  label,
  className = "",
  children,
  ...rest
}: UiMorphPopoverProps) {
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  const onOpenChangeRef = useRef(onOpenChange);
  onOpenChangeRef.current = onOpenChange;

  const isControlled = open !== undefined;
  const isOpen = isControlled ? open : innerOpen;

  const commitOpen = (next: boolean, restoreFocus = false) => {
    if (!isControlled) {
      setInnerOpen(next);
    }
    onOpenChangeRef.current?.(next);
    if (!next && restoreFocus) {
      queueMicrotask(() => triggerRef.current?.focus());
    }
  };

  useEffect(() => {
    if (!isOpen || typeof document === "undefined") return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        commitOpen(false, true);
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      const root = rootRef.current;
      const target = event.target as Node | null;
      if (root && target && !root.contains(target)) {
        const hadFocus = root.contains(document.activeElement);
        commitOpen(false, Boolean(hadFocus));
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [isOpen, isControlled]);

  return (
    <div
      {...rest}
      ref={rootRef}
      className={("ui-morph-popover " + className).trim()}
      data-state={isOpen ? "open" : "closed"}
    >
      <button
        ref={triggerRef}
        type="button"
        className="ui-morph-popover-trigger"
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-controls={panelId}
        onClick={() => commitOpen(!isOpen, isOpen)}
      >
        <span>{triggerLabel}</span>
        <span className="ui-morph-popover-chevron" aria-hidden="true" />
      </button>
      <div
        id={panelId}
        role="dialog"
        aria-modal={false}
        aria-label={label || triggerLabel}
        className="ui-morph-popover-surface"
        data-state={isOpen ? "open" : "closed"}
        hidden={!isOpen}
        tabIndex={-1}
      >
        {children}
      </div>
    </div>
  );
}

const SLOT_DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export interface UiSlotCounterProps extends ComponentPropsWithoutRef<"span"> {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  label?: string;
}

export function UiSlotCounter({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  label,
  className = "",
  ...rest
}: UiSlotCounterProps) {
  const parsed = useMemo(
    () => splitSlotCharacters(value, decimals, prefix, suffix),
    [value, decimals, prefix, suffix],
  );
  const srText = label ? `${label}: ${parsed.formatted}` : parsed.formatted;

  return (
    <span
      {...rest}
      className={("ui-slot-counter " + className).trim()}
      role="status"
      aria-live="polite"
      aria-label={srText}
    >
      <span className="ui-slot-counter-sr">{srText}</span>
      <span className="ui-slot-counter-visual" aria-hidden="true">
        {parsed.tokens.map((token) => {
          if (token.kind === "digit") {
            return (
              <span key={token.key} className="ui-slot-counter-reel">
                <span
                  className="ui-slot-counter-strip"
                  style={
                    {
                      "--ui-slot-digit": String(token.digit ?? 0),
                    } as CSSProperties
                  }
                >
                  {SLOT_DIGITS.map((d) => (
                    <span key={d} className="ui-slot-counter-cell">
                      {d}
                    </span>
                  ))}
                </span>
              </span>
            );
          }
          if (token.kind === "prefix" || token.kind === "suffix") {
            return (
              <span key={token.key} className="ui-slot-counter-affix">
                {token.char}
              </span>
            );
          }
          return (
            <span key={token.key} className="ui-slot-counter-sep">
              {token.char}
            </span>
          );
        })}
      </span>
    </span>
  );
}

const DIAL_ARC_CIRCUMFERENCE = 2 * Math.PI * 43;
const DIAL_ARC_TOTAL = DIAL_ARC_CIRCUMFERENCE * 0.75;
const DIAL_TICKS = Array.from({ length: 29 }, (_, idx) => {
  const deg = -135 + (idx / 28) * 270;
  const rad = ((deg - 90) * Math.PI) / 180;
  const major = idx % 7 === 0;
  const rInner = major ? 49 : 52;
  const rOuter = 58;
  return {
    idx,
    deg,
    major,
    x1: Number((66 + Math.cos(rad) * rInner).toFixed(2)),
    y1: Number((66 + Math.sin(rad) * rInner).toFixed(2)),
    x2: Number((66 + Math.cos(rad) * rOuter).toFixed(2)),
    y2: Number((66 + Math.sin(rad) * rOuter).toFixed(2)),
  };
});

export interface UiRotaryDialProps
  extends Omit<ComponentPropsWithoutRef<"div">, "onChange" | "defaultValue"> {
  value?: number;
  defaultValue?: number;
  onChange?: (val: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  label?: string;
}

export function UiRotaryDial({
  value,
  defaultValue = 50,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  unit = "",
  label = "精密阻尼旋钮",
  className = "",
  ...rest
}: UiRotaryDialProps) {
  const knobRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const [innerValue, setInnerValue] = useState(() =>
    clampDialValue(defaultValue, min, max, step),
  );

  const isControlled = value !== undefined;
  const currentValue = clampDialValue(
    isControlled ? value : innerValue,
    min,
    max,
    step,
  );
  const angle = valueToDialAngle(currentValue, min, max);
  const ratio = (angle + 135) / 270;
  const activeArc = DIAL_ARC_TOTAL * ratio;
  const stepDecimals = Math.min(4, (String(step).split(".")[1] || "").length);
  const displayValue = `${currentValue.toFixed(stepDecimals)}${unit}`;

  const commitValue = (nextRaw: number) => {
    const next = clampDialValue(nextRaw, min, max, step);
    if (next === currentValue) return;
    if (!isControlled) {
      setInnerValue(next);
    }
    onChange?.(next);
  };

  const updateFromPointer = (clientX: number, clientY: number) => {
    const el = knobRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const dx = clientX - (rect.left + rect.width * 0.5);
    const dy = clientY - (rect.top + rect.height * 0.5);
    if (Math.hypot(dx, dy) < 6) return;
    const deg = (Math.atan2(dx, -dy) * 180) / Math.PI;
    if (Math.abs(deg) > 155) {
      commitValue(angle >= 0 ? max : min);
      return;
    }
    commitValue(dialAngleToValue(deg, min, max, step));
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    setDragging(true);
    knobRef.current?.focus();
    knobRef.current?.setPointerCapture?.(event.pointerId);
    updateFromPointer(event.clientX, event.clientY);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    updateFromPointer(event.clientX, event.clientY);
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setDragging(false);
    knobRef.current?.releasePointerCapture?.(event.pointerId);
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const st = step > 0 ? step : 1;
    let next: number | null = null;
    if (event.key === "ArrowUp" || event.key === "ArrowRight") {
      next = currentValue + st;
    } else if (event.key === "ArrowDown" || event.key === "ArrowLeft") {
      next = currentValue - st;
    } else if (event.key === "PageUp") {
      next = currentValue + st * 10;
    } else if (event.key === "PageDown") {
      next = currentValue - st * 10;
    } else if (event.key === "Home") {
      next = min;
    } else if (event.key === "End") {
      next = max;
    }
    if (next !== null) {
      event.preventDefault();
      commitValue(next);
    }
  };

  return (
    <div
      {...rest}
      className={("ui-rotary-dial " + className).trim()}
      data-dragging={dragging ? "true" : "false"}
    >
      <div
        ref={knobRef}
        className="ui-rotary-dial-knob"
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={currentValue}
        aria-valuetext={displayValue}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
      >
        <svg className="ui-rotary-dial-svg" viewBox="0 0 132 132" aria-hidden="true">
          <g className="ui-rotary-dial-ticks">
            {DIAL_TICKS.map((tick) => (
              <line
                key={tick.idx}
                x1={tick.x1}
                y1={tick.y1}
                x2={tick.x2}
                y2={tick.y2}
                stroke={tick.deg <= angle + 0.5 ? "var(--ui-accent)" : "var(--ui-border)"}
                strokeWidth={tick.major ? 1.8 : 1.15}
                strokeLinecap="round"
              />
            ))}
          </g>
          <circle
            cx="66"
            cy="66"
            r="43"
            fill="none"
            stroke="var(--ui-border)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={`${DIAL_ARC_TOTAL} ${DIAL_ARC_CIRCUMFERENCE}`}
            transform="rotate(135 66 66)"
          />
          <circle
            cx="66"
            cy="66"
            r="43"
            fill="none"
            stroke="var(--ui-accent)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={`${activeArc} ${DIAL_ARC_CIRCUMFERENCE}`}
            transform="rotate(135 66 66)"
          />
          <g
            className="ui-rotary-dial-rotor"
            style={{ transform: `rotate(${angle}deg)` }}
          >
            <circle
              cx="66"
              cy="66"
              r="33"
              fill="var(--ui-soft)"
              stroke="var(--ui-input-border)"
              strokeWidth="1.25"
            />
            <circle
              cx="66"
              cy="66"
              r="27"
              fill="var(--ui-raised, var(--ui-surface))"
              stroke="var(--ui-border)"
              strokeWidth="1"
            />
            <line
              x1="66"
              y1="42"
              x2="66"
              y2="51"
              stroke="var(--ui-accent)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </div>
      <div className="ui-rotary-dial-meta">
        <span className="ui-rotary-dial-readout">{displayValue}</span>
        {label ? <span className="ui-rotary-dial-label">{label}</span> : null}
      </div>
    </div>
  );
}

export interface UiTaglineRevealProps extends ComponentPropsWithoutRef<"p"> {
  text: string;
  maxWidth?: number | string;
  progress?: number;
  label?: string;
}

export function UiTaglineReveal({
  text,
  maxWidth = "680px",
  progress,
  label,
  className = "",
  style,
  ...rest
}: UiTaglineRevealProps) {
  const hostRef = useRef<HTMLParagraphElement>(null);
  const [autoProgress, setAutoProgress] = useState(1);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !hostRef.current) return;
    setReducedMotion(
      Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches),
    );
    if (progress !== undefined) return;
    return observeTaglineProgress(hostRef.current, (next) => {
      setAutoProgress(next);
    });
  }, [progress]);

  const effectiveProgress = progress !== undefined ? progress : autoProgress;
  const words = useMemo(() => tokenizeTagline(text), [text]);
  const opacities = useMemo(
    () =>
      computeWordRevealOpacities(words.length, effectiveProgress, reducedMotion),
    [words.length, effectiveProgress, reducedMotion],
  );

  const cssMaxWidth = typeof maxWidth === "number" ? `${maxWidth}px` : maxWidth;
  const mergedStyle = {
    "--ui-tagline-max-w": cssMaxWidth,
    ...style,
  } as CSSProperties;

  return (
    <p
      {...rest}
      ref={hostRef}
      className={("ui-tagline-reveal " + className).trim()}
      style={mergedStyle}
      aria-label={label || undefined}
    >
      <span className="ui-tagline-sr">{text}</span>
      <span aria-hidden="true">
        {words.map((word, idx) => (
          <Fragment key={idx}>
            <span
              className="ui-tagline-word"
              style={
                {
                  "--ui-word-opacity": String(opacities[idx] ?? 1),
                } as CSSProperties
              }
            >
              {word.text}
            </span>
            {word.spaceAfter ? " " : null}
          </Fragment>
        ))}
      </span>
    </p>
  );
}
