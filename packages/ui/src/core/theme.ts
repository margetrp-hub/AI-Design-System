import { computed, inject, type ComputedRef, type InjectionKey } from "vue";
export type Skin = "console" | "workspace" | "warm";
export type Mode = "light" | "dark";
export type Density = "comfortable" | "compact";
export type { Palette } from "@ai-design-system/tokens";
import type { Palette } from "@ai-design-system/tokens";
import type { DesignStyle, FontFamily, Material, Decoration, ButtonFeel, MotionPreset } from "@ai-design-system/tokens";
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
  skin: Skin;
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
  glassVariant?: 'clear' | 'regular';
  locale?: UiLocale;
  dir?: TextDirection;
  messages?: PartialUiMessages;
};

export type ThemePresetName =
  | "clarity"
  | "liquid"
  | "frost"
  | "frost-gold"
  | "tonal"
  | "ink"
  | "grid"
  | "paper"
  | "atelier"
  | "pop"
  | "nexus";

export type ThemePreset = Partial<Theme> & {
  design: DesignStyle;
  palette: Palette;
  material: Material;
  glassVariant: "clear" | "regular";
  decoration: Decoration;
  font: FontFamily;
  headingFont: FontFamily;
  buttonFeel: ButtonFeel;
  motion: MotionPreset;
};

export const THEME_PRESETS: Readonly<Record<ThemePresetName, ThemePreset>> = Object.freeze({
  clarity: {
    design: "base",
    palette: "cobalt",
    material: "solid",
    glassVariant: "regular",
    decoration: "none",
    font: "geist",
    headingFont: "geist",
    buttonFeel: "flat",
    motion: "crisp",
  },
  liquid: {
    design: "ios",
    palette: "ios",
    material: "liquid",
    glassVariant: "clear",
    transparency: 52,
    decoration: "none",
    font: "system",
    headingFont: "system",
    buttonFeel: "standard",
    motion: "soft",
  },
  frost: {
    design: "glass",
    palette: "glacier",
    material: "frosted",
    glassVariant: "regular",
    transparency: 76,
    decoration: "gradient",
    font: "manrope",
    headingFont: "space-grotesk",
    buttonFeel: "standard",
    motion: "soft",
  },
  "frost-gold": {
    mode: "dark",
    design: "glass",
    palette: "black-gold",
    material: "frosted",
    glassVariant: "regular",
    transparency: 74,
    decoration: "brushed",
    font: "manrope",
    headingFont: "fraunces",
    buttonFeel: "standard",
    motion: "soft",
  },
  tonal: {
    design: "material",
    palette: "google",
    material: "solid",
    glassVariant: "regular",
    decoration: "none",
    font: "manrope",
    headingFont: "manrope",
    buttonFeel: "standard",
    motion: "standard",
  },
  ink: {
    design: "geist",
    palette: "neutral-black",
    material: "solid",
    glassVariant: "regular",
    decoration: "grid",
    font: "geist",
    headingFont: "geist",
    buttonFeel: "flat",
    motion: "crisp",
  },
  grid: {
    design: "carbon",
    palette: "cobalt",
    material: "solid",
    glassVariant: "regular",
    decoration: "none",
    font: "system",
    headingFont: "space-grotesk",
    buttonFeel: "flat",
    motion: "crisp",
  },
  paper: {
    design: "astryx",
    palette: "vermilion",
    material: "solid",
    glassVariant: "regular",
    decoration: "paper",
    font: "noto-sans",
    headingFont: "noto-serif",
    buttonFeel: "stamp",
    motion: "crisp",
  },
  atelier: {
    design: "atelier",
    palette: "iris",
    material: "solid",
    glassVariant: "regular",
    decoration: "gradient",
    font: "manrope",
    headingFont: "fraunces",
    buttonFeel: "tactile",
    motion: "soft",
  },
  pop: {
    design: "brutal",
    palette: "pop",
    material: "solid",
    glassVariant: "regular",
    decoration: "none",
    font: "space-grotesk",
    headingFont: "space-grotesk",
    buttonFeel: "stamp",
    motion: "crisp",
  },
  nexus: {
    design: "nexus",
    palette: "nexus",
    material: "solid",
    glassVariant: "regular",
    decoration: "none",
    font: "geist",
    headingFont: "geist",
    buttonFeel: "standard",
    motion: "crisp",
  },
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
    skin: "console",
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
    "data-ui-skin": theme?.skin ?? "console",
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
    style: { "--ui-font-scale": Math.max(0.8, Math.min(1.25, theme?.scale ?? 1)), "--ui-glass-tint": `${100-Math.max(0,Math.min(100,theme?.transparency??72))}%` },
  };
}
export function portalThemeProps(theme?: Theme, extraClass = "ui-portal") {
  if (theme) return { class: ["ui-theme", extraClass], ...themeAttrs(theme) };
  if (
    typeof document !== "undefined" &&
    document.documentElement.classList.contains("ui-theme")
  ) {
    return { class: extraClass };
  }
  return { class: ["ui-theme", extraClass], ...themeAttrs() };
}
