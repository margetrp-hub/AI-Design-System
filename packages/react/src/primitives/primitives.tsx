"use client";
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  forwardRef,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { Slot } from "@radix-ui/react-slot";
import {
  attachLiquidPress,
  buildLiquidLensMaps,
  type LiquidLensMaps,
} from "@ai-design-system/effects";
import {
  THEME_PACKS,
  suppressThemeSwitchTransitions,
} from "@ai-design-system/tokens/appearance-presets";
import type {
  ButtonFeel,
  CategoryColor,
  Decoration,
  Material,
  TokenOptions,
} from "@ai-design-system/tokens";
import { UiSuccessCheck } from "../motion/micro.js";
import {
  DEFAULT_LOCALE,
  getLocaleDirection,
  getUiMessages,
  normalizeLocale,
  t as translateMessage,
  type LocaleOption,
  type PartialUiMessages,
  type TextDirection,
  type UiLocale,
} from "@ai-design-system/tokens/i18n";

export type { UiLocale, TextDirection, LocaleOption, PartialUiMessages };

export interface UiThemeOptions extends TokenOptions {
  theme?: ThemePresetName;
  scale?: number;
  material?: Material;
  glassVariant?: "clear" | "regular" | "tinted";
  transparency?: number;
  forceGlass?: boolean;
  decoration?: Decoration;
  buttonFeel?: ButtonFeel;
  locale?: UiLocale;
  dir?: TextDirection;
  messages?: PartialUiMessages;
}

export type ThemePresetName =
  | "liquid"
  | "ink"
  | "wasteland"
  | "tonal"
  | "paper"
  | "atelier"
  | "pop"
  | "nexus"
  | "bento"
  | "obsidian"
  | "clarity"
  | "frost"
  | "frost-gold"
  | "grid"
  | "base";

export type ThemePreset = UiThemeOptions & {
  design: NonNullable<TokenOptions["design"]>;
  palette: NonNullable<TokenOptions["palette"]>;
  material: Material;
  glassVariant: "clear" | "regular" | "tinted";
  decoration: Decoration;
  font: NonNullable<TokenOptions["font"]>;
  headingFont: NonNullable<TokenOptions["headingFont"]>;
  buttonFeel: ButtonFeel;
  motion: NonNullable<TokenOptions["motion"]>;
};

function packToReactPreset(
  pack: (typeof THEME_PACKS)[keyof typeof THEME_PACKS],
): ThemePreset {
  return {
    ...(pack.mode === "dark" ? { mode: "dark" as const } : {}),
    design: pack.design as ThemePreset["design"],
    palette: pack.palette as ThemePreset["palette"],
    material: pack.material,
    glassVariant: pack.glassVariant,
    ...(pack.transparency !== undefined ? { transparency: pack.transparency } : {}),
    decoration: pack.decoration as ThemePreset["decoration"],
    font: pack.font as ThemePreset["font"],
    headingFont: pack.headingFont as ThemePreset["headingFont"],
    buttonFeel: pack.buttonFeel as ThemePreset["buttonFeel"],
    motion: pack.motion as ThemePreset["motion"],
    density: pack.density,
  };
}

export const THEME_PRESETS: Readonly<Record<ThemePresetName, ThemePreset>> =
  Object.freeze({
    liquid: packToReactPreset(THEME_PACKS.liquid),
    ink: packToReactPreset(THEME_PACKS.ink),
    wasteland: packToReactPreset(THEME_PACKS.wasteland),
    tonal: packToReactPreset(THEME_PACKS.tonal),
    paper: packToReactPreset(THEME_PACKS.paper),
    atelier: packToReactPreset(THEME_PACKS.atelier),
    pop: packToReactPreset(THEME_PACKS.pop),
    nexus: packToReactPreset(THEME_PACKS.nexus),
    bento: packToReactPreset(THEME_PACKS.bento),
    obsidian: packToReactPreset(THEME_PACKS.obsidian),
    clarity: packToReactPreset(THEME_PACKS.ink),
    frost: { ...packToReactPreset(THEME_PACKS.liquid), glassVariant: "regular", transparency: 68 },
    "frost-gold": packToReactPreset(THEME_PACKS["frost-gold"]),
    grid: packToReactPreset(THEME_PACKS.wasteland),
    base: packToReactPreset(THEME_PACKS.base),
  });

function pickDefined<T extends object>(obj: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, value]) => value !== undefined),
  ) as Partial<T>;
}

export function resolveThemePreset(
  presetOrOptions?: ThemePresetName | UiThemeOptions,
  overrides: Partial<UiThemeOptions> = {},
): UiThemeOptions {
  const baseObj =
    typeof presetOrOptions === "string" ? undefined : presetOrOptions;
  const presetName =
    typeof presetOrOptions === "string"
      ? presetOrOptions
      : baseObj?.theme;
  const preset = presetName ? THEME_PRESETS[presetName] : undefined;
  const { theme: _ignoredTheme, ...cleanBase } = baseObj ?? {};
  const { theme: _ignoredOverrideTheme, ...cleanOverrides } = overrides;
  return {
    mode: "light",
    density: "comfortable",
    scale: 1,
    palette: "default",
    ...preset,
    ...pickDefined(cleanBase),
    ...pickDefined(cleanOverrides),
  };
}

const ThemeContext = createContext<UiThemeOptions | null>(null);
let mountedReactThemeCount = 0;
export const classes = (...values: (string | undefined | false)[]) =>
  values.filter(Boolean).join(" ");

export function themeAttributes(
  themeInput: ThemePresetName | UiThemeOptions = {},
) {
  const theme = resolveThemePreset(themeInput);
  const normalizedLocale = theme.locale ? normalizeLocale(theme.locale) : undefined;
  const resolvedDir = theme.dir ?? (normalizedLocale ? getLocaleDirection(normalizedLocale) : undefined);
  return {
    "data-ui-skin": theme.skin,
    "data-ui-mode": theme.mode ?? "light",
    "data-ui-density": theme.density ?? "comfortable",
    "data-ui-palette": theme.palette ?? "default",
    "data-ui-design": theme.design,
    "data-ui-font": theme.font,
    "data-ui-heading-font": theme.headingFont,
    "data-ui-material": theme.material ?? "solid",
    "data-ui-glass": theme.glassVariant ?? "regular",
    "data-ui-decoration": theme.decoration ?? "none",
    "data-ui-button-feel": theme.buttonFeel ?? "standard",
    "data-ui-motion": theme.motion,
    ...(theme.forceGlass === true ? { "data-ui-force-glass": "true" } : {}),
    ...(normalizedLocale ? { lang: normalizedLocale } : {}),
    ...(resolvedDir ? { dir: resolvedDir } : {}),
    style: {
      "--ui-font-scale": Math.max(0.8, Math.min(1.25, theme.scale ?? 1)),
      "--ui-glass-tint": `${100 - Math.max(0, Math.min(100, theme.transparency ?? (theme.design === "ios" ? 86 : 72)))}%`,
      "--ui-glass-frost": String((100 - Math.max(0, Math.min(100, theme.transparency ?? (theme.design === "ios" ? 86 : 72)))) / 100),
    } as CSSProperties,
  };
}

export function useUiThemeAttributes() {
  return themeAttributes(useContext(ThemeContext) ?? {});
}

export function useUiLocale() {
  const ctx = useContext(ThemeContext);
  const locale = normalizeLocale(ctx?.locale ?? DEFAULT_LOCALE);
  const dir = ctx?.dir ?? getLocaleDirection(locale);
  const messages = getUiMessages(locale, ctx?.messages);
  const t = (key: string, params?: Record<string, string | number>) =>
    translateMessage(locale, key, params, ctx?.messages);
  return { locale, dir, messages, t };
}

export function useUiPortalThemeProps(extraClass = "ui-portal") {
  const ctx = useContext(ThemeContext);
  const forceGlass =
    typeof document !== "undefined" &&
    document.documentElement.getAttribute("data-ui-force-glass") === "true";
  if (ctx) {
    const glassCtx = resolveThemePreset(ctx);
    const isGlassTheme =
      glassCtx.design === "ios" || glassCtx.design === "glass" || glassCtx.material === "liquid";
    const enableForceGlass =
      ctx.forceGlass === false ? false : ctx.forceGlass === true || forceGlass || isGlassTheme;
    return {
      className: classes("ui-theme", extraClass),
      ...themeAttributes(ctx),
      ...(enableForceGlass ? { "data-ui-force-glass": "true" } : {}),
    };
  }
  if (
    typeof document !== "undefined" &&
    document.documentElement.classList.contains("ui-theme")
  ) {
    return { className: extraClass };
  }
  return {
    className: classes("ui-theme", extraClass),
    ...themeAttributes(),
  };
}

export interface UiThemeProps
  extends Omit<ComponentPropsWithoutRef<"div">, "dir">,
    Omit<UiThemeOptions, "theme"> {
  theme?: ThemePresetName | UiThemeOptions;
  children: ReactNode;
}

export function UiTheme({
  theme,
  skin,
  mode,
  density,
  scale,
  palette,
  design,
  font,
  headingFont,
  material,
  glassVariant,
  transparency,
  forceGlass,
  decoration,
  buttonFeel,
  motion,
  locale,
  dir,
  messages,
  children,
  className,
  style,
  ...props
}: UiThemeProps) {
  const themeRootRef = useRef<HTMLDivElement | null>(null);
  const prevSigRef = useRef<string | null>(null);
  useEffect(() => {
    mountedReactThemeCount += 1;
    if (mountedReactThemeCount === 1 && typeof document !== "undefined") {
      document.documentElement.dataset.uiTheme = "true";
    }
    return () => {
      mountedReactThemeCount = Math.max(0, mountedReactThemeCount - 1);
      if (mountedReactThemeCount === 0 && typeof document !== "undefined") {
        delete document.documentElement.dataset.uiTheme;
      }
    };
  }, []);
  const resolvedTheme = resolveThemePreset(theme, {
    skin,
    mode,
    density,
    scale,
    palette,
    design,
    font,
    headingFont,
    material,
    glassVariant,
    transparency,
    forceGlass,
    decoration,
    buttonFeel,
    motion,
    locale,
    dir,
    messages,
  });
  const themeSig = `${resolvedTheme.mode ?? ""}::${resolvedTheme.design ?? ""}::${resolvedTheme.palette ?? ""}`;
  useEffect(() => {
    if (prevSigRef.current !== null && prevSigRef.current !== themeSig && themeRootRef.current) {
      suppressThemeSwitchTransitions(themeRootRef.current);
    }
    prevSigRef.current = themeSig;
  }, [themeSig]);
  const attributes = themeAttributes(resolvedTheme);
  return (
    <ThemeContext.Provider value={resolvedTheme}>
      <div
        ref={themeRootRef}
        {...props}
        {...attributes}
        className={classes("ui-theme", className)}
        style={{ ...attributes.style, ...style }}
      >
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

export interface UiButtonProps extends ComponentPropsWithoutRef<"button"> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "link";
  size?: "default" | "sm" | "lg" | "icon" | "icon-sm" | "icon-lg";
  loading?: boolean;
  success?: boolean;
  block?: boolean;
  holdDuration?: number;
  onHoldConfirm?: () => void;
  asChild?: boolean;
}

export const UiButton = forwardRef<HTMLButtonElement, UiButtonProps>(
  function UiButton(
    {
      className,
      variant = "secondary",
      size = "default",
      loading = false,
      success = false,
      disabled = false,
      block = false,
      holdDuration = 0,
      onHoldConfirm,
      asChild = false,
      type = "button",
      children,
      style,
      onPointerDown,
      onPointerUp,
      onPointerLeave,
      onPointerCancel,
      onKeyDown,
      onKeyUp,
      onBlur,
      ...props
    },
    ref,
  ) {
    const btnRef = useRef<HTMLButtonElement | null>(null);
    const rafRef = useRef<number | null>(null);
    const startTimeRef = useRef(0);
    const confirmRef = useRef(onHoldConfirm);
    confirmRef.current = onHoldConfirm;

    function setMergedRef(node: HTMLButtonElement | null) {
      btnRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    }

    function setHoldCss(ratio: number) {
      btnRef.current?.style.setProperty("--ui-hold-progress", String(ratio));
    }

    function cancelHold() {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      setHoldCss(0);
    }

    function tickHold(now: number) {
      if (!holdDuration || holdDuration <= 0) {
        cancelHold();
        return;
      }
      const ratio = Math.min(1, (now - startTimeRef.current) / holdDuration);
      setHoldCss(ratio);
      if (ratio >= 1) {
        rafRef.current = null;
        setHoldCss(0);
        confirmRef.current?.();
        return;
      }
      rafRef.current = requestAnimationFrame(tickHold);
    }

    function startHold() {
      if (!holdDuration || holdDuration <= 0 || disabled || loading) return;
      if (rafRef.current !== null) return;
      startTimeRef.current = performance.now();
      setHoldCss(0);
      rafRef.current = requestAnimationFrame(tickHold);
    }

    useEffect(() => cancelHold, []);

    const isHold = Boolean(holdDuration && holdDuration > 0);
    const holdStyle = isHold
      ? ({ ...style, "--ui-hold-progress": "0" } as CSSProperties)
      : style;
    const holdHandlers = {
      onPointerDown: (event: ReactPointerEvent<HTMLButtonElement>) => {
        onPointerDown?.(event);
        if (event.button === 0) startHold();
      },
      onPointerUp: (event: ReactPointerEvent<HTMLButtonElement>) => {
        onPointerUp?.(event);
        cancelHold();
      },
      onPointerLeave: (event: ReactPointerEvent<HTMLButtonElement>) => {
        onPointerLeave?.(event);
        cancelHold();
      },
      onPointerCancel: (event: ReactPointerEvent<HTMLButtonElement>) => {
        onPointerCancel?.(event);
        cancelHold();
      },
      onKeyDown: (event: React.KeyboardEvent<HTMLButtonElement>) => {
        onKeyDown?.(event);
        if (event.key === "Escape") {
          cancelHold();
          return;
        }
        if (isHold && (event.key === " " || event.key === "Enter")) {
          event.preventDefault();
          if (!event.repeat) startHold();
        }
      },
      onKeyUp: (event: React.KeyboardEvent<HTMLButtonElement>) => {
        onKeyUp?.(event);
        if (event.key === " " || event.key === "Enter") cancelHold();
      },
      onBlur: (event: React.FocusEvent<HTMLButtonElement>) => {
        onBlur?.(event);
        cancelHold();
      },
    };

    if (asChild) {
      return (
        <Slot
          {...props}
          ref={setMergedRef as never}
          className={classes("ui-button", className)}
          data-variant={variant}
          data-size={size}
          data-block={block || undefined}
          data-loading={loading ? "true" : undefined}
          data-success={success && !loading ? "true" : undefined}
          data-hold={isHold ? "true" : undefined}
          aria-disabled={disabled || loading || undefined}
          aria-busy={loading || undefined}
          style={holdStyle}
          {...holdHandlers}
        >
          {children}
        </Slot>
      );
    }
    return (
      <button
        {...props}
        ref={setMergedRef}
        type={type}
        className={classes("ui-button", className)}
        data-variant={variant}
        data-size={size}
        data-block={block || undefined}
        data-loading={loading ? "true" : undefined}
        data-success={success && !loading ? "true" : undefined}
        data-hold={isHold ? "true" : undefined}
        disabled={disabled || undefined}
        aria-disabled={disabled || loading || undefined}
        aria-busy={loading || undefined}
        aria-live={success && !loading ? "polite" : undefined}
        style={
          isHold
            ? ({ ...style, "--ui-hold-progress": "0" } as CSSProperties)
            : style
        }
        onClick={(event) => {
          if (disabled || loading) {
            event.preventDefault();
            return;
          }
          props.onClick?.(event);
        }}
        onPointerDown={(event) => {
          onPointerDown?.(event);
          if (event.button === 0) startHold();
        }}
        onPointerUp={(event) => {
          onPointerUp?.(event);
          cancelHold();
        }}
        onPointerLeave={(event) => {
          onPointerLeave?.(event);
          cancelHold();
        }}
        onPointerCancel={(event) => {
          onPointerCancel?.(event);
          cancelHold();
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.key === "Escape") {
            cancelHold();
            return;
          }
          if (loading && (event.key === " " || event.key === "Enter")) {
            event.preventDefault();
            return;
          }
          if (isHold && (event.key === " " || event.key === "Enter")) {
            event.preventDefault();
            if (!event.repeat) startHold();
          }
        }}
        onKeyUp={(event) => {
          onKeyUp?.(event);
          if (event.key === " " || event.key === "Enter") cancelHold();
        }}
        onBlur={(event) => {
          onBlur?.(event);
          cancelHold();
        }}
      >
        {isHold ? <span className="ui-button-hold-bar" aria-hidden="true" /> : null}
        {loading ? <span className="ui-spinner" aria-hidden="true" /> : null}
        {success && !loading ? (
          <span className="ui-button-success-check" aria-hidden="true">
            <UiSuccessCheck
              size={size === "sm" || size === "icon-sm" ? 14 : size === "lg" || size === "icon-lg" ? 18 : 16}
              label=""
            />
          </span>
        ) : null}
        {children}
      </button>
    );
  },
);

export interface UiSurfaceProps extends ComponentPropsWithoutRef<"div"> {
  material?: Material;
  decoration?: Decoration;
  glassVariant?: "clear" | "regular" | "tinted";
  interactive?: boolean;
  lensDepth?: number;
  lensBend?: number;
  lensDispersion?: number;
  lensZoom?: number;
}

interface ReactLiquidLensProps {
  depth?: number;
  bend?: number;
  dispersion?: number;
  zoom?: number;
}

function ReactLiquidLens({
  depth = 0.44,
  bend = 1.08,
  dispersion = 0,
  zoom = 1.36,
}: ReactLiquidLensProps) {
  const themeCtx = useContext(ThemeContext);
  const elementRef = useRef<HTMLSpanElement | null>(null);
  const rawId = useId();
  const id = `ui-lens-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [lens, setLens] = useState<{
    enabled: boolean;
    maps: LiquidLensMaps | null;
    width: number;
    height: number;
    version: number;
  }>({
    enabled: false,
    maps: null,
    width: 1,
    height: 1,
    version: 0,
  });

  useEffect(() => {
    if (
      typeof navigator === "undefined" ||
      !/Chrome|Chromium|Edg\//.test(navigator.userAgent)
    ) {
      return;
    }
    const el = elementRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const reduceTrans =
      typeof window !== "undefined" && typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-transparency: reduce)")
        : null;
    let rafId = 0;
    let lastW = 0;
    let lastH = 0;
    let lastDark = false;
    let lastDepth = -1;
    let lastBend = -1;
    let lastZoom = -1;
    const measure = () => {
      rafId = 0;
      if (reduceTrans?.matches && !el.closest('[data-ui-force-glass="true"]')) {
        lastW = 0;
        lastH = 0;
        setLens((prev) => (prev.maps ? { ...prev, enabled: false, maps: null } : prev));
        return;
      }
      const box = el.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const rw = Math.round(box.width);
      const rh = Math.round(box.height);
      const dark =
        themeCtx?.mode === "dark" ||
        Boolean(el.closest('[data-ui-mode="dark"]'));
      if (
        rw === lastW &&
        rh === lastH &&
        dark === lastDark &&
        depth === lastDepth &&
        bend === lastBend &&
        zoom === lastZoom
      ) {
        return;
      }
      lastW = rw;
      lastH = rh;
      lastDark = dark;
      lastDepth = depth;
      lastBend = bend;
      lastZoom = zoom;
      const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
      const maps = buildLiquidLensMaps({
        width: box.width,
        height: box.height,
        radius,
        dark,
        depth,
        bend,
        zoom,
        maxResolution: 384,
      });
      setLens((prev) => ({
        enabled: true,
        maps,
        width: box.width,
        height: box.height,
        version: prev.version + 1,
      }));
    };
    const schedule = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(measure);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(el);
    reduceTrans?.addEventListener?.("change", schedule);
    rafId = requestAnimationFrame(measure);
    return () => {
      observer.disconnect();
      reduceTrans?.removeEventListener?.("change", schedule);
      cancelAnimationFrame(rafId);
    };
  }, [themeCtx?.mode, themeCtx?.design, depth, bend, zoom]);

  useEffect(() => {
    if (!lens.enabled || !lens.maps) return;
    const rafId = requestAnimationFrame(() => {
      setLens((prev) => (prev.maps ? { ...prev, version: prev.version + 1 } : prev));
    });
    return () => cancelAnimationFrame(rafId);
  }, [dispersion]);

  const hasMap = lens.enabled && Boolean(lens.maps);
  const filterId = `${id}-${lens.version}`;
  const reach = (lens.maps?.reach ?? 0) * 2;
  const spread = 0.18 * Math.max(0, Math.min(3, dispersion));
  const rScale = (reach * (1 + spread)).toFixed(2);
  const gScale = reach.toFixed(2);
  const bScale = (reach * Math.max(0, 1 - spread)).toFixed(2);
  return (
    <span
      ref={elementRef}
      aria-hidden="true"
      className="ui-lens"
      data-refraction={hasMap}
      data-rim={hasMap ? "true" : undefined}
      style={
        hasMap && lens.maps
          ? ({
              "--ui-refraction": `url(#${filterId})`,
              "--ui-lens-rim": `url("${lens.maps.rimUrl}")`,
            } as CSSProperties)
          : undefined
      }
    >
      {hasMap && lens.maps ? (
        <svg
          className="ui-lens-definition"
          width="0"
          height="0"
          focusable="false"
        >
          <defs>
            <filter
              id={filterId}
              filterUnits="userSpaceOnUse"
              primitiveUnits="userSpaceOnUse"
              x="0"
              y="0"
              width={lens.width}
              height={lens.height}
              colorInterpolationFilters="sRGB"
            >
              <feImage
                href={lens.maps.xyUrl}
                x="0"
                y="0"
                width={lens.width}
                height={lens.height}
                preserveAspectRatio="none"
                result="xy-map"
              />
              {dispersion > 0.01 ? (
                <>
                  <feDisplacementMap
                    in="SourceGraphic"
                    in2="xy-map"
                    scale={rScale}
                    xChannelSelector="R"
                    yChannelSelector="G"
                    result="r-xy"
                  />
                  <feColorMatrix
                    in="r-xy"
                    type="matrix"
                    values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.3333 0"
                    result="ch-r"
                  />
                  <feDisplacementMap
                    in="SourceGraphic"
                    in2="xy-map"
                    scale={gScale}
                    xChannelSelector="R"
                    yChannelSelector="G"
                    result="g-xy"
                  />
                  <feColorMatrix
                    in="g-xy"
                    type="matrix"
                    values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 0.3333 0"
                    result="ch-g"
                  />
                  <feDisplacementMap
                    in="SourceGraphic"
                    in2="xy-map"
                    scale={bScale}
                    xChannelSelector="R"
                    yChannelSelector="G"
                    result="b-xy"
                  />
                  <feColorMatrix
                    in="b-xy"
                    type="matrix"
                    values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 0.3333 0"
                    result="ch-b"
                  />
                  <feComposite
                    in="ch-r"
                    in2="ch-g"
                    operator="arithmetic"
                    k2={1}
                    k3={1}
                    result="rg"
                  />
                  <feComposite
                    in="rg"
                    in2="ch-b"
                    operator="arithmetic"
                    k2={1}
                    k3={1}
                    result="rgb"
                  />
                  <feColorMatrix
                    in="rgb"
                    type="matrix"
                    values="3 0 0 0 0  0 3 0 0 0  0 0 3 0 0  0 0 0 1 0"
                  />
                </>
              ) : (
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="xy-map"
                  scale={gScale}
                  xChannelSelector="R"
                  yChannelSelector="G"
                />
              )}
            </filter>
          </defs>
        </svg>
      ) : null}
    </span>
  );
}

export const UiSurface = forwardRef<HTMLDivElement, UiSurfaceProps>(
  function UiSurface(
    {
      material,
      decoration,
      glassVariant,
      interactive = false,
      lensDepth,
      lensBend,
      lensDispersion,
      lensZoom,
      className,
      children,
      onPointerMove,
      onPointerLeave,
      ...props
    },
    ref,
  ) {
    const themeCtx = useContext(ThemeContext);
    const activeMaterial = material ?? themeCtx?.material;
    const activeDecoration = decoration ?? themeCtx?.decoration;
    const activeGlass = glassVariant ?? themeCtx?.glassVariant;
    const rootRef = useRef<HTMLDivElement | null>(null);
    const lightRafRef = useRef(0);
    const pendingRef = useRef({ x: 0, y: 0 });

    const setRefs = (node: HTMLDivElement | null) => {
      rootRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    };

    useEffect(() => {
      const el = rootRef.current;
      if (!el || !interactive) return;
      return attachLiquidPress(el);
    }, [interactive]);

    useEffect(() => {
      const el = rootRef.current;
      if (!el || activeMaterial !== "liquid") return;
      el.style.setProperty("--ui-light-x", "35%");
      el.style.setProperty("--ui-light-y", "0%");
      return () => {
        if (lightRafRef.current) {
          cancelAnimationFrame(lightRafRef.current);
          lightRafRef.current = 0;
        }
      };
    }, [activeMaterial]);

    const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
      onPointerMove?.(e);
      if (
        activeMaterial !== "liquid" ||
        e.pointerType === "touch" ||
        typeof window === "undefined" ||
        window.matchMedia?.("(prefers-reduced-motion:reduce)").matches
      ) {
        return;
      }
      pendingRef.current = { x: e.clientX, y: e.clientY };
      if (!lightRafRef.current) {
        lightRafRef.current = requestAnimationFrame(() => {
          lightRafRef.current = 0;
          const el = rootRef.current;
          if (!el) return;
          const box = el.getBoundingClientRect();
          if (box.width <= 0 || box.height <= 0) return;
          el.style.setProperty(
            "--ui-light-x",
            `${((pendingRef.current.x - box.left) / box.width) * 100}%`,
          );
          el.style.setProperty(
            "--ui-light-y",
            `${((pendingRef.current.y - box.top) / box.height) * 100}%`,
          );
        });
      }
    };

    const handlePointerLeave = (e: ReactPointerEvent<HTMLDivElement>) => {
      onPointerLeave?.(e);
      if (lightRafRef.current) {
        cancelAnimationFrame(lightRafRef.current);
        lightRafRef.current = 0;
      }
      if (activeMaterial === "liquid" && rootRef.current) {
        rootRef.current.style.setProperty("--ui-light-x", "35%");
        rootRef.current.style.setProperty("--ui-light-y", "0%");
      }
    };

    return (
      <div
        {...props}
        ref={setRefs}
        className={classes("ui-surface", className)}
        data-material={activeMaterial}
        data-decoration={activeDecoration}
        data-ui-glass={activeGlass}
        data-interactive={interactive ? "true" : undefined}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        {activeMaterial === "liquid" ? (
          <>
            <ReactLiquidLens
              depth={lensDepth}
              bend={lensBend}
              dispersion={lensDispersion}
              zoom={lensZoom}
            />
            <div className="ui-surface-content">{children}</div>
          </>
        ) : (
          children
        )}
      </div>
    );
  },
);

export interface UiBadgeProps extends Omit<ComponentPropsWithoutRef<"span">, "prefix"> {
  tone?: "neutral" | "accent" | "info" | "success" | "warning" | "danger";
  variant?: "pill" | "dot" | "compound" | "quiet";
  emphasis?: "prefix" | "body";
  prefix?: ReactNode;
  mono?: boolean;
  color?: CategoryColor;
  value?: string | number;
  /** Replay the pop animation when `value` changes. Defaults to true. */
  pop?: boolean;
}

export function UiBadge({
  tone = "neutral",
  variant,
  emphasis = "prefix",
  prefix,
  mono = false,
  color,
  value,
  pop = true,
  className,
  children,
  onAnimationEnd,
  ...props
}: UiBadgeProps) {
  const [popping, setPopping] = useState(false);
  const prevValueRef = useRef(value);
  const hasPrefix = prefix !== undefined && prefix !== null && prefix !== "";
  const resolvedVariant = variant ?? (hasPrefix ? "compound" : "pill");

  useEffect(() => {
    const prev = prevValueRef.current;
    prevValueRef.current = value;
    if (!pop || prev === undefined || prev === value) return;
    setPopping(true);
    const timer = window.setTimeout(() => setPopping(false), 500);
    return () => window.clearTimeout(timer);
  }, [value, pop]);

  return (
    <span
      {...props}
      className={classes("ui-badge", className)}
      data-tone={tone}
      data-variant={resolvedVariant !== "pill" ? resolvedVariant : undefined}
      data-emphasis={
        resolvedVariant === "compound" && emphasis === "body"
          ? "body"
          : undefined
      }
      data-mono={mono ? "true" : undefined}
      data-ui-color={tone === "neutral" ? color : undefined}
      data-pop={popping ? "true" : undefined}
      onAnimationEnd={(event) => {
        setPopping(false);
        onAnimationEnd?.(event);
      }}
    >
      {resolvedVariant === "dot" ? (
        <span className="ui-badge-dot" aria-hidden="true" />
      ) : null}
      {resolvedVariant === "compound" && hasPrefix ? (
        <>
          <span className="ui-badge-prefix">{prefix}</span>
          <span className="ui-badge-body">{value ?? children}</span>
        </>
      ) : (
        (value ?? children)
      )}
    </span>
  );
}

export interface UiPanelProps extends ComponentPropsWithoutRef<"section"> {
  title?: string;
  description?: string;
  color?: CategoryColor;
  /** Visual weight rung: panel (default), raised, or the inverse anchor. One anchor per view. */
  emphasis?: "default" | "raised" | "inverse";
  actions?: ReactNode;
}

export function UiPanel({
  title,
  description,
  color,
  emphasis = "default",
  actions,
  className,
  children,
  ...props
}: UiPanelProps) {
  return (
    <section
      {...props}
      className={classes("ui-panel", className)}
      data-ui-color={color}
      data-emphasis={emphasis}
    >
      {(title || actions) && (
        <header className="ui-panel-header">
          <div>
            {title && <h3>{title}</h3>}
            {description && <p>{description}</p>}
          </div>
          {actions && <div className="ui-actions">{actions}</div>}
        </header>
      )}
      <div className="ui-panel-body">{children}</div>
    </section>
  );
}

export interface UiAlertProps extends ComponentPropsWithoutRef<"div"> {
  title: string;
  description?: string;
  tone?: "neutral" | "info" | "success" | "warning" | "danger";
  live?: boolean;
  compact?: boolean;
  as?: "div" | "aside" | "section";
  action?: ReactNode;
}

export function UiAlert({
  title,
  description,
  tone = "neutral",
  live = false,
  compact = false,
  as: Tag = "div",
  action,
  className,
  children,
  ...props
}: UiAlertProps) {
  return (
    <Tag
      {...props}
      className={classes("ui-alert", className)}
      data-tone={tone}
      data-compact={compact ? "true" : undefined}
      role={live ? (tone === "danger" ? "alert" : "status") : undefined}
    >
      <span className="ui-alert-marker" aria-hidden="true">
        {tone === "success"
          ? "✓"
          : tone === "neutral" || tone === "info"
            ? "i"
            : "!"}
      </span>
      <div className="ui-alert-copy">
        <strong>{title}</strong>
        {description ? <p>{description}</p> : null}
        {children}
      </div>
      {action ? <div className="ui-alert-action">{action}</div> : null}
    </Tag>
  );
}

export type EmptyIllustration =
  | "none"
  | "empty"
  | "search"
  | "offline"
  | "locked"
  | "agent";

export interface UiEmptyStateProps extends ComponentPropsWithoutRef<"div"> {
  title?: string;
  description?: string;
  illustration?: EmptyIllustration;
  compact?: boolean;
}

function renderEmptyIllustration(kind: EmptyIllustration) {
  if (kind === "none") return null;
  return (
    <svg
      className="ui-empty-illustration"
      viewBox="0 0 72 56"
      fill="none"
      aria-hidden="true"
    >
      {kind === "empty" ? (
        <>
          <rect
            x="12"
            y="14"
            width="48"
            height="32"
            rx="6"
            fill="color-mix(in srgb, var(--ui-accent) 7%, transparent)"
            stroke="var(--ui-border)"
            strokeWidth="1.5"
          />
          <path
            d="M12 24h16l4 5h8l4-5h16"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="36" cy="37" r="2.2" fill="var(--ui-accent)" />
        </>
      ) : null}
      {kind === "search" ? (
        <>
          <circle
            cx="32"
            cy="25"
            r="13"
            fill="color-mix(in srgb, var(--ui-accent) 8%, transparent)"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M41.5 34.5L53 46"
            stroke="var(--ui-accent)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M26 25h12"
            stroke="var(--ui-border)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </>
      ) : null}
      {kind === "offline" ? (
        <>
          <circle cx="19" cy="28" r="6" stroke="var(--ui-border)" strokeWidth="1.5" />
          <circle
            cx="53"
            cy="28"
            r="6"
            fill="color-mix(in srgb, var(--ui-accent) 8%, transparent)"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M25 28h7m8 0h7"
            stroke="var(--ui-border)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeDasharray="3 3"
          />
          <path
            d="M33 21l6 14"
            stroke="var(--ui-accent)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </>
      ) : null}
      {kind === "locked" ? (
        <>
          <rect
            x="18"
            y="24"
            width="36"
            height="24"
            rx="6"
            fill="color-mix(in srgb, var(--ui-accent) 7%, transparent)"
            stroke="var(--ui-border)"
            strokeWidth="1.5"
          />
          <path d="M26 24v-5a10 10 0 0 1 20 0v5" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="36" cy="36" r="2.5" fill="var(--ui-accent)" />
        </>
      ) : null}
      {kind === "agent" ? (
        <>
          <rect
            x="14"
            y="12"
            width="44"
            height="32"
            rx="8"
            fill="color-mix(in srgb, var(--ui-accent) 8%, transparent)"
            stroke="var(--ui-border)"
            strokeWidth="1.5"
          />
          <path
            d="M26 24h20M26 32h12"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="44" cy="32" r="2.4" fill="var(--ui-accent)" />
        </>
      ) : null}
    </svg>
  );
}

export function UiEmptyState({
  title = "暂无内容",
  description = "",
  illustration = "none",
  compact = false,
  className,
  children,
  ...props
}: UiEmptyStateProps) {
  return (
    <div
      {...props}
      className={classes("ui-empty", className)}
      data-illustration={illustration !== "none" ? illustration : undefined}
      data-compact={compact ? "true" : undefined}
    >
      {renderEmptyIllustration(illustration)}
      <strong>{title}</strong>
      {description ? <p>{description}</p> : null}
      {children ? <div className="ui-empty-actions">{children}</div> : null}
    </div>
  );
}

export interface MetadataItem {
  id: string;
  label: string;
  value: string | number | null | undefined;
}

export interface UiMetadataListProps extends ComponentPropsWithoutRef<"dl"> {
  items: ReadonlyArray<MetadataItem>;
  label: string;
  emptyText?: string;
  renderValue?: (item: MetadataItem) => ReactNode;
}

export function UiMetadataList({
  items,
  label,
  emptyText = "未提供",
  renderValue,
  className,
  ...props
}: UiMetadataListProps) {
  return (
    <dl
      {...props}
      className={classes("ui-metadata-list", className)}
      aria-label={label}
    >
      {items.map((item) => (
        <div key={item.id}>
          <dt>{item.label}</dt>
          <dd>
            {renderValue
              ? renderValue(item)
              : item.value === null || item.value === undefined || item.value === ""
                ? emptyText
                : item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export interface UiCtaBandProps extends ComponentPropsWithoutRef<"section"> {
  eyebrow?: string;
  title: string;
  description?: string;
  note?: string;
  layout?: "split" | "centered" | "banner";
  surface?: "plain" | "tinted" | "contrast";
  label?: string;
  actions?: ReactNode;
  meta?: ReactNode;
  media?: ReactNode;
}

export function UiCtaBand({
  eyebrow,
  title,
  description,
  note,
  layout = "split",
  surface = "tinted",
  label,
  actions,
  meta,
  media,
  className,
  children,
  ...props
}: UiCtaBandProps) {
  return (
    <section
      {...props}
      className={classes("ui-cta-band", className)}
      data-layout={layout}
      data-surface={surface}
      aria-label={label || title}
    >
      <div className="ui-cta-copy">
        {eyebrow ? <span className="ui-overline">{eyebrow}</span> : null}
        <h2 className="ui-cta-title">{title}</h2>
        {description ? <p className="ui-cta-description">{description}</p> : null}
        {meta ? <div className="ui-cta-meta">{meta}</div> : null}
        {children}
      </div>
      {actions || note ? (
        <div className="ui-cta-side">
          {actions ? <div className="ui-cta-actions">{actions}</div> : null}
          {note ? <p className="ui-cta-note">{note}</p> : null}
        </div>
      ) : null}
      {media ? <div className="ui-cta-media">{media}</div> : null}
    </section>
  );
}

export interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface FooterColumn {
  title: string;
  links: FooterLink[];
}

export interface UiSiteFooterProps extends ComponentPropsWithoutRef<"footer"> {
  brand: string;
  description?: string;
  columns?: ReadonlyArray<FooterColumn>;
  legal?: ReadonlyArray<FooterLink>;
  copyright?: string;
  wordmark?: string;
  variant?: "columns" | "minimal" | "wordmark";
  label?: string;
  brandSlot?: ReactNode;
  subscribe?: ReactNode;
  bottom?: ReactNode;
}

export function UiSiteFooter({
  brand,
  description,
  columns = [],
  legal = [],
  copyright,
  wordmark,
  variant = "columns",
  label = "站点页脚",
  brandSlot,
  subscribe,
  bottom,
  className,
  ...props
}: UiSiteFooterProps) {
  return (
    <footer
      {...props}
      className={classes("ui-site-footer", className)}
      data-variant={variant}
      aria-label={label}
    >
      <div className="ui-site-footer-main">
        <div className="ui-site-footer-brand">
          {brandSlot ?? <strong className="ui-site-footer-name">{brand}</strong>}
          {description ? <p className="ui-site-footer-desc">{description}</p> : null}
          {subscribe ? <div className="ui-site-footer-subscribe">{subscribe}</div> : null}
        </div>
        {columns.length ? (
          <div className="ui-site-footer-columns">
            {columns.map((col) => (
              <nav
                key={col.title}
                className="ui-site-footer-col"
                aria-label={col.title}
              >
                <h3 className="ui-site-footer-col-title">{col.title}</h3>
                <ul>
                  {col.links.map((link) => (
                    <li key={link.href + link.label}>
                      <a
                        href={link.href}
                        target={link.external ? "_blank" : undefined}
                        rel={link.external ? "noopener noreferrer" : undefined}
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        ) : null}
      </div>
      {copyright || legal.length || bottom ? (
        <div className="ui-site-footer-bottom">
          <div className="ui-site-footer-legal">
            {copyright ? <p className="ui-site-footer-copy">{copyright}</p> : null}
            {legal.length ? (
              <ul className="ui-site-footer-legal-links">
                {legal.map((item) => (
                  <li key={item.href + item.label}>
                    <a
                      href={item.href}
                      target={item.external ? "_blank" : undefined}
                      rel={item.external ? "noopener noreferrer" : undefined}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          {bottom ? <div className="ui-site-footer-bottom-slot">{bottom}</div> : null}
        </div>
      ) : null}
      {wordmark ? (
        <div className="ui-site-footer-wordmark" aria-hidden="true">
          {wordmark}
        </div>
      ) : null}
    </footer>
  );
}
