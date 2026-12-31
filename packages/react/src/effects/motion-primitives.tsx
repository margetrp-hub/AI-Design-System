"use client";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { classes } from "../primitives/primitives.js";

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return false;
    }
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(media.matches);
    onChange();
    media.addEventListener?.("change", onChange);
    return () => media.removeEventListener?.("change", onChange);
  }, []);

  return reduced;
}

export interface UiSpotlightProps extends ComponentPropsWithoutRef<"section"> {
  label?: string;
  disabled?: boolean;
  tilt?: boolean;
  maxTilt?: number;
  children?: ReactNode;
}

export function UiSpotlight({
  label = "互动表面",
  disabled = false,
  tilt = false,
  maxTilt = 4,
  className,
  style,
  children,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  ...rest
}: UiSpotlightProps) {
  const reduced = usePrefersReducedMotion();
  const rootRef = useRef<HTMLElement | null>(null);
  const rafRef = useRef(0);
  const pendingRef = useRef({ x: 0, y: 0 });
  const rectRef = useRef<DOMRect | null>(null);

  const applySpot = useCallback((x: string, y: string) => {
    const el = rootRef.current;
    if (!el) return;
    el.style.setProperty("--ui-spot-x", x);
    el.style.setProperty("--ui-spot-y", y);
  }, []);

  useEffect(() => {
    applySpot("50%", "50%");
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [applySpot]);

  const flushSpot = useCallback(() => {
    rafRef.current = 0;
    const el = rootRef.current;
    if (!el) return;
    const rect = rectRef.current ?? (rectRef.current = el.getBoundingClientRect());
    const lx = pendingRef.current.x - rect.left;
    const ly = pendingRef.current.y - rect.top;
    applySpot(`${lx}px`, `${ly}px`);
    if (tilt && rect.width > 0 && rect.height > 0) {
      const cap = Math.max(0, Math.min(4, Number(maxTilt) || 4));
      const nx = (lx / rect.width - 0.5) * 2;
      const ny = (ly / rect.height - 0.5) * 2;
      el.style.setProperty("--ui-tilt-x", `${(-ny * cap).toFixed(2)}deg`);
      el.style.setProperty("--ui-tilt-y", `${(nx * cap).toFixed(2)}deg`);
    }
  }, [applySpot, tilt, maxTilt]);

  const handlePointerEnter = (event: ReactPointerEvent<HTMLElement>) => {
    if (rootRef.current) {
      rectRef.current = rootRef.current.getBoundingClientRect();
    }
    onPointerEnter?.(event);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    onPointerMove?.(event);
    if (disabled || reduced || event.pointerType === "touch") return;
    pendingRef.current.x = event.clientX;
    pendingRef.current.y = event.clientY;
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(flushSpot);
    }
  };

  const handlePointerLeave = (event: ReactPointerEvent<HTMLElement>) => {
    rectRef.current = null;
    if (tilt && rootRef.current) {
      rootRef.current.style.setProperty("--ui-tilt-x", "0deg");
      rootRef.current.style.setProperty("--ui-tilt-y", "0deg");
    }
    onPointerLeave?.(event);
  };

  const inactive = disabled || reduced;

  return (
    <section
      {...rest}
      ref={rootRef}
      className={classes("ui-spotlight", className)}
      style={style}
      aria-label={label}
      data-disabled={inactive ? "true" : undefined}
      data-tilt={tilt && !inactive ? "true" : undefined}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div>{children}</div>
    </section>
  );
}

export type UiTransitionPreset = "fade" | "slide" | "scale" | "page";

export interface UiTransitionProps {
  show?: boolean;
  preset?: UiTransitionPreset;
  appear?: boolean;
  duration?: number;
  returnFocus?: HTMLElement | null | RefObject<HTMLElement | null>;
  onAfterEnter?: () => void;
  onAfterLeave?: () => void;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

type TransitionPhase = "enter-from" | "entering" | "entered" | "leaving";

function resolveReturnFocusTarget(
  target: UiTransitionProps["returnFocus"],
): HTMLElement | null {
  if (!target) return null;
  if ("current" in target) return target.current ?? null;
  return target;
}

export function UiTransition({
  show = true,
  preset = "fade",
  appear = false,
  duration = 180,
  returnFocus,
  onAfterEnter,
  onAfterLeave,
  className,
  style,
  children,
}: UiTransitionProps) {
  const reduced = usePrefersReducedMotion();
  const [mounted, setMounted] = useState(show);
  const [phase, setPhase] = useState<TransitionPhase>(() =>
    show ? (appear && !reduced ? "enter-from" : "entered") : "leaving",
  );
  const hostRef = useRef<HTMLDivElement | null>(null);
  const didMountRef = useRef(false);
  const onAfterEnterRef = useRef(onAfterEnter);
  const onAfterLeaveRef = useRef(onAfterLeave);
  onAfterEnterRef.current = onAfterEnter;
  onAfterLeaveRef.current = onAfterLeave;

  useEffect(() => {
    const isInitialMount = !didMountRef.current;
    didMountRef.current = true;

    if (show) {
      if (isInitialMount && !appear) {
        setMounted(true);
        setPhase("entered");
        return;
      }
      setMounted(true);
      if (reduced) {
        setPhase("entered");
        onAfterEnterRef.current?.();
        return;
      }
      setPhase("enter-from");
      const raf1 = requestAnimationFrame(() => {
        setPhase("entering");
      });
      const timer = setTimeout(() => {
        setPhase("entered");
        onAfterEnterRef.current?.();
      }, Math.max(20, duration));
      return () => {
        cancelAnimationFrame(raf1);
        clearTimeout(timer);
      };
    }

    if (!mounted) return;

    const el = hostRef.current;
    const focusTarget = resolveReturnFocusTarget(returnFocus);
    if (
      el &&
      focusTarget?.isConnected &&
      el.contains(el.ownerDocument.activeElement)
    ) {
      focusTarget.focus();
    }

    if (reduced) {
      setMounted(false);
      onAfterLeaveRef.current?.();
      return;
    }

    setPhase("leaving");
    const timer = setTimeout(() => {
      setMounted(false);
      onAfterLeaveRef.current?.();
    }, Math.max(20, duration));
    return () => clearTimeout(timer);
  }, [show, appear, reduced, duration, mounted, returnFocus]);

  if (!mounted) return null;

  const prefix = `ui-motion-${preset}`;
  const phaseClass =
    phase === "enter-from"
      ? `${prefix}-enter-active ${prefix}-enter-from`
      : phase === "entering"
        ? `${prefix}-enter-active`
        : phase === "leaving"
          ? `${prefix}-leave-active ${prefix}-leave-to`
          : undefined;
  const isLeaving = phase === "leaving";

  return (
    <div
      ref={hostRef}
      className={classes("ui-transition", phaseClass, className)}
      style={style}
      data-preset={preset}
      data-state={isLeaving ? "leaving" : "open"}
      aria-hidden={isLeaving ? true : undefined}
      inert={isLeaving || undefined}
      onTransitionEnd={(event) => {
        if (event.target !== hostRef.current) return;
        if (phase === "entering") {
          setPhase("entered");
          onAfterEnterRef.current?.();
        } else if (phase === "leaving") {
          setMounted(false);
          onAfterLeaveRef.current?.();
        }
      }}
    >
      {children}
    </div>
  );
}

export interface UiMotionSurfaceProps extends ComponentPropsWithoutRef<"div"> {
  effect?: "tilt" | "magnetic" | "reveal";
  disabled?: boolean;
  children?: ReactNode;
}

export function UiMotionSurface({
  effect = "tilt",
  disabled = false,
  className,
  style,
  children,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  onPointerCancel,
  onFocus,
  ...rest
}: UiMotionSurfaceProps) {
  const reduced = usePrefersReducedMotion();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [seen, setSeen] = useState(true);
  const rafRef = useRef(0);
  const pendingRef = useRef({ x: 0, y: 0 });
  const rectRef = useRef<DOMRect | null>(null);

  const applyPointerVars = useCallback((x: number, y: number) => {
    const el = rootRef.current;
    if (!el) return;
    el.style.setProperty("--ui-pointer-x", String(x));
    el.style.setProperty("--ui-pointer-y", String(y));
  }, []);

  const resetPointer = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    rectRef.current = null;
    applyPointerVars(0, 0);
  }, [applyPointerVars]);

  const flushPointer = useCallback(() => {
    rafRef.current = 0;
    const el = rootRef.current;
    if (!el) return;
    const box = rectRef.current ?? (rectRef.current = el.getBoundingClientRect());
    if (box.width <= 0 || box.height <= 0) return;
    applyPointerVars(
      (pendingRef.current.x - box.left) / box.width - 0.5,
      (pendingRef.current.y - box.top) / box.height - 0.5,
    );
  }, [applyPointerVars]);

  useEffect(() => {
    applyPointerVars(0, 0);
    if (typeof document === "undefined") return;
    const onVisibility = () => resetPointer();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [applyPointerVars, resetPointer]);

  useEffect(() => {
    resetPointer();
    const el = rootRef.current;
    if (
      !el ||
      effect !== "reveal" ||
      reduced ||
      disabled ||
      typeof IntersectionObserver === "undefined"
    ) {
      setSeen(true);
      return;
    }
    setSeen(false);
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [effect, reduced, disabled, resetPointer]);

  return (
    <div
      {...rest}
      ref={rootRef}
      className={classes("ui-motion-surface", className)}
      style={style}
      data-effect={effect}
      data-seen={String(seen)}
      data-reduced={String(reduced || disabled)}
      onPointerEnter={(event) => {
        if (rootRef.current) {
          rectRef.current = rootRef.current.getBoundingClientRect();
        }
        onPointerEnter?.(event);
      }}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        if (
          reduced ||
          disabled ||
          event.pointerType !== "mouse" ||
          effect === "reveal"
        ) {
          return;
        }
        pendingRef.current.x = event.clientX;
        pendingRef.current.y = event.clientY;
        if (!rafRef.current) {
          rafRef.current = requestAnimationFrame(flushPointer);
        }
      }}
      onPointerLeave={(event) => {
        resetPointer();
        onPointerLeave?.(event);
      }}
      onPointerCancel={(event) => {
        resetPointer();
        onPointerCancel?.(event);
      }}
      onFocus={(event) => {
        setSeen(true);
        onFocus?.(event);
      }}
    >
      <div className="ui-motion-surface-inner">{children}</div>
    </div>
  );
}
