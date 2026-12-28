import { computed, inject, type ComputedRef, type InjectionKey } from "vue";
export type Skin = "console" | "workspace" | "warm";
export type Mode = "light" | "dark";
export type Density = "comfortable" | "compact";
export type { Palette } from "@ai-design-system/tokens";
import type { Palette } from "@ai-design-system/tokens";
import type { DesignStyle, FontFamily, Material, Decoration, ButtonFeel, MotionPreset } from "@ai-design-system/tokens";
import { THEME_PACKS } from "@ai-design-system/tokens/appearance-presets";
import {
  DEFAULT_LOCALE,
  getLocaleDirection,
  getUiMessages,
  normalizeLocale,
  t as translateMessage,
  type PartialUiMessages,
  type TextDirection,
  type UiLocale,
} from "@ai-design-system/tokens/i18n";
export type { UiLocale, TextDirection, LocaleOption, PartialUiMessages } from "@ai-design-system/tokens/i18n";
export type Theme = {
  skin?: Skin;
  mode: Mode;
  density: Density;
  scale: number;
  palette?: Palette;
  design?: DesignStyle;
  font?: FontFamily;
  headingFont?: FontFamily;
  material?: Material;
  decoration?: Decoration;
  buttonFeel?: ButtonFeel;
  motion?: MotionPreset;
  transparency?: number;
  glassVariant?: 'clear' | 'regular' | 'tinted';
  locale?: UiLocale;
  dir?: TextDirection;
  messages?: PartialUiMessages;
};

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

export type ThemePreset = Partial<Theme> & {
  design: DesignStyle;
  palette: Palette;
  material: Material;
  glassVariant: "clear" | "regular" | "tinted";
  decoration: Decoration;
  font: FontFamily;
  headingFont: FontFamily;
  buttonFeel: ButtonFeel;
  motion: MotionPreset;
};

function packToPreset(pack: (typeof THEME_PACKS)[keyof typeof THEME_PACKS]): ThemePreset {
  return {
    ...(pack.mode === "dark" ? { mode: "dark" } : {}),
    design: pack.design as DesignStyle,
    palette: pack.palette as Palette,
    material: pack.material,
    glassVariant: pack.glassVariant,
    ...(pack.transparency !== undefined ? { transparency: pack.transparency } : {}),
    decoration: pack.decoration as Decoration,
    font: pack.font as FontFamily,
    headingFont: pack.headingFont as FontFamily,
    buttonFeel: pack.buttonFeel as ButtonFeel,
    motion: pack.motion as MotionPreset,
    density: pack.density,
  };
}

export const THEME_PRESETS: Readonly<Record<ThemePresetName, ThemePreset>> = Object.freeze({
  liquid: packToPreset(THEME_PACKS.liquid),
  ink: packToPreset(THEME_PACKS.ink),
  wasteland: packToPreset(THEME_PACKS.wasteland),
  tonal: packToPreset(THEME_PACKS.tonal),
  paper: packToPreset(THEME_PACKS.paper),
  atelier: packToPreset(THEME_PACKS.atelier),
  pop: packToPreset(THEME_PACKS.pop),
  nexus: packToPreset(THEME_PACKS.nexus),
  bento: packToPreset(THEME_PACKS.bento),
  obsidian: packToPreset(THEME_PACKS.obsidian),
  clarity: packToPreset(THEME_PACKS.ink),
  frost: { ...packToPreset(THEME_PACKS.liquid), glassVariant: "regular", transparency: 68 },
  "frost-gold": packToPreset(THEME_PACKS["frost-gold"]),
  grid: packToPreset(THEME_PACKS.wasteland),
  base: packToPreset(THEME_PACKS.base),
});

export function resolveThemePreset(
  presetName?: ThemePresetName,
  overrides: Partial<Theme> = {},
): Theme {
  const preset = presetName ? THEME_PRESETS[presetName] : undefined;
  const cleanOverrides = Object.fromEntries(
    Object.entries(overrides).filter(([, value]) => value !== undefined),
  ) as Partial<Theme>;
  return {
    mode: "light",
    density: "comfortable",
    scale: 1,
    palette: "default",
    ...preset,
    ...cleanOverrides,
  };
}
export const themeKey: InjectionKey<ComputedRef<Theme>> =
  Symbol("wiki-ui-theme");
export function useUiTheme() {
  return inject(themeKey, undefined);
}
export function useUiLocale() {
  const theme = useUiTheme();
  const locale = computed<UiLocale>(() => normalizeLocale(theme?.value.locale ?? DEFAULT_LOCALE));
  const dir = computed<TextDirection>(() => theme?.value.dir ?? getLocaleDirection(locale.value));
  const messages = computed(() => getUiMessages(locale.value, theme?.value.messages));
  const t = (key: string, params?: Record<string, string | number>) =>
    translateMessage(locale.value, key, params, theme?.value.messages);
  return { locale, dir, messages, t };
}
export function themeAttrs(theme?: Theme) {
  const normalizedLocale = theme?.locale ? normalizeLocale(theme.locale) : undefined;
  const resolvedDir = theme?.dir ?? (normalizedLocale ? getLocaleDirection(normalizedLocale) : undefined);
  return {
    "data-ui-skin": theme?.skin,
    "data-ui-mode": theme?.mode ?? "light",
    "data-ui-density": theme?.density ?? "comfortable",
    "data-ui-palette": theme?.palette ?? "default",
    "data-ui-design": theme?.design,
    "data-ui-font": theme?.font,
    "data-ui-heading-font": theme?.headingFont,
    "data-ui-material": theme?.material ?? "solid",
    "data-ui-glass": theme?.glassVariant ?? "regular",
    "data-ui-decoration": theme?.decoration ?? "none",
    "data-ui-button-feel": theme?.buttonFeel ?? "standard",
    "data-ui-motion": theme?.motion,
    ...(normalizedLocale ? { lang: normalizedLocale } : {}),
    ...(resolvedDir ? { dir: resolvedDir } : {}),
    style: {
      "--ui-font-scale": Math.max(0.8, Math.min(1.25, theme?.scale ?? 1)),
      "--ui-glass-tint": `${100 - Math.max(0, Math.min(100, theme?.transparency ?? (theme?.design === "ios" ? 86 : 72)))}%`,
      "--ui-glass-frost": String((100 - Math.max(0, Math.min(100, theme?.transparency ?? (theme?.design === "ios" ? 86 : 72)))) / 100),
    },
  };
}
export function portalThemeProps(theme?: Theme, extraClass = "ui-portal") {
  const forceGlass =
    typeof document !== "undefined" &&
    document.documentElement.getAttribute("data-ui-force-glass") === "true";
  if (theme) {
    const isGlassTheme =
      theme.design === "ios" || theme.design === "glass" || theme.material === "liquid";
    return {
      class: ["ui-theme", extraClass],
      ...themeAttrs(theme),
      ...(forceGlass || isGlassTheme ? { "data-ui-force-glass": "true" } : {}),
    };
  }
  if (
    typeof document !== "undefined" &&
    document.documentElement.classList.contains("ui-theme")
  ) {
    return { class: extraClass };
  }
  return { class: ["ui-theme", extraClass], ...themeAttrs() };
}
