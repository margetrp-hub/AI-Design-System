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

export interface AppearanceModeCard {
  value: "light" | "dark";
  label: string;
  sub: string;
  bg: string;
  surface: string;
  rail: string;
  accent: string;
  line: string;
}

export interface AppearanceFontMetrics {
  safeMin: number;
  safeMax: number;
  safeStep: number;
  safeDefaultSize: number;
  safeSize: number;
  rangeSpan: number;
  fillPercent: number;
  tickCount: number;
}

export const DEFAULT_FONT_STOPS: ReadonlyArray<AppearanceFontSizeStop>;
export const DEFAULT_FONT_SIZE_STOPS: ReadonlyArray<AppearanceFontSizeStop>;
export const DEFAULT_DENSITIES: ReadonlyArray<AppearanceDensityOption>;
export const DEFAULT_DESIGNS: ReadonlyArray<AppearanceDesignOption>;
export const DEFAULT_PALETTES: ReadonlyArray<AppearancePaletteOption>;
export const DEFAULT_FONTS: ReadonlyArray<AppearanceFontOption>;
export type ThemePackName =
  | "liquid"
  | "ink"
  | "wasteland"
  | "tonal"
  | "paper"
  | "atelier"
  | "pop"
  | "nexus"
  | "bento"
  | "obsidian";

export interface ThemePackOption {
  readonly id: ThemePackName;
  readonly label: string;
  readonly badge?: string;
  readonly description?: string;
  readonly design: string;
  readonly palette: string;
  readonly mode: "light" | "dark";
  readonly material: "solid" | "frosted" | "glass" | "liquid";
  readonly glassVariant: "clear" | "regular";
  readonly transparency?: number;
  readonly decoration: string;
  readonly font: string;
  readonly headingFont: string;
  readonly buttonFeel: string;
  readonly motion: string;
  readonly swatches?: readonly string[];
}

export const THEME_PACKS: Readonly<Record<ThemePackName, ThemePackOption>>;
export const THEME_PRESETS: Readonly<Record<ThemePackName, Partial<ThemePackOption>>>;
export const DEFAULT_BUNDLES: ReadonlyArray<AppearanceBundleOption>;
export const APPEARANCE_TAB_ORDER: ReadonlyArray<{ id: AppearanceTab; label: string }>;
export const APPEARANCE_MODE_CARDS: ReadonlyArray<AppearanceModeCard>;

export function resolveAppearanceBundlePreview(
  bundle: AppearanceBundleOption,
): AppearanceBundlePreview;

export function formatAppearanceFontSizeTag(
  value: number,
  stops?: ReadonlyArray<AppearanceFontSizeStop>,
): string;

export function normalizeAppearanceFontMetrics(options?: {
  fontSize?: number;
  defaultFontSize?: number;
  minFontSize?: number;
  maxFontSize?: number;
  fontSizeStep?: number;
}): AppearanceFontMetrics;
