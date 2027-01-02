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
  packId?: ThemePackName;
  label: string;
  description?: string;
  badge?: string;
  design: string;
  palette: string;
  mode: "light" | "dark";
  previewDarkLock?: boolean;
  material?: "solid" | "frosted" | "glass" | "liquid";
  glassVariant?: "clear" | "regular" | "tinted";
  transparency?: number;
  decoration?: string;
  font?: string;
  headingFont?: string;
  buttonFeel?: string;
  motion?: string;
  density?: "comfortable" | "compact";
  preview?: AppearanceBundlePreview;
  swatches?: readonly string[];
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

export interface AppearanceDecorationOption {
  value: string;
  label: string;
  description?: string;
}

export interface AppearanceGlassVariantOption {
  value: "clear" | "regular" | "tinted";
  label: string;
  description?: string;
}

export type SidebarVariant =
  | "classic"
  | "floating-islands"
  | "frameless"
  | "magnetic-rail"
  | "spatial-capsule"
  | "fluid-ribbon";

export type AmbientBreath = "off" | "soft";

export interface AppearanceSidebarVariantOption {
  value: SidebarVariant;
  label: string;
  description?: string;
}

export interface AppearanceAmbientOption {
  value: AmbientBreath;
  label: string;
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

export interface AppearanceRootState {
  mode?: "light" | "dark" | "system";
  design?: string;
  palette?: string;
  density?: "comfortable" | "compact";
  font?: string;
  headingFont?: string | null;
  material?: "solid" | "frosted" | "glass" | "liquid";
  glassVariant?: "clear" | "regular" | "tinted";
  transparency?: number;
  decoration?: string;
  buttonFeel?: string;
  motion?: string;
  pack?: string | null;
  fontSize?: number;
  sidebarVariant?: SidebarVariant;
  ambientBreath?: AmbientBreath;
}

export interface ApplyAppearanceOptions {
  syncThemeColor?: boolean;
  themeColor?: string;
  transition?: boolean;
}

export const DEFAULT_FONT_STOPS: ReadonlyArray<AppearanceFontSizeStop>;
export const DEFAULT_FONT_SIZE_STOPS: ReadonlyArray<AppearanceFontSizeStop>;
export const DEFAULT_GLASS_VARIANTS: ReadonlyArray<AppearanceGlassVariantOption>;
export const DEFAULT_DENSITIES: ReadonlyArray<AppearanceDensityOption>;
export const DEFAULT_SIDEBAR_VARIANTS: ReadonlyArray<AppearanceSidebarVariantOption>;
export const DEFAULT_AMBIENT_MODES: ReadonlyArray<AppearanceAmbientOption>;
export const DEFAULT_DESIGNS: ReadonlyArray<AppearanceDesignOption>;
export const DEFAULT_PALETTES: ReadonlyArray<AppearancePaletteOption>;
export const ALL_PALETTES: ReadonlyArray<AppearancePaletteOption>;
export const DEFAULT_FONTS: ReadonlyArray<AppearanceFontOption>;
export const ALL_FONTS: ReadonlyArray<AppearanceFontOption>;
export const DEFAULT_DECORATIONS: ReadonlyArray<AppearanceDecorationOption>;

export type ThemePackName =
  | "liquid"
  | "frost-gold"
  | "ink"
  | "wasteland"
  | "tonal"
  | "paper"
  | "atelier"
  | "pop"
  | "nexus"
  | "bento"
  | "obsidian"
  | "base";

export interface ThemePackOption {
  readonly id: ThemePackName;
  readonly label: string;
  readonly badge?: string;
  readonly description?: string;
  readonly design: string;
  readonly palette: string;
  readonly mode: "light" | "dark";
  readonly previewDarkLock?: boolean;
  readonly material: "solid" | "frosted" | "glass" | "liquid";
  readonly glassVariant: "clear" | "regular" | "tinted";
  readonly transparency?: number;
  readonly decoration: string;
  readonly font: string;
  readonly headingFont: string;
  readonly buttonFeel: string;
  readonly motion: string;
  readonly density?: "comfortable" | "compact";
  readonly swatches?: readonly string[];
}

export const THEME_PACKS: Readonly<Record<ThemePackName, ThemePackOption>>;
export const THEME_PACK_LIST: ReadonlyArray<ThemePackOption>;
export const CURATED_THEME_PACK_IDS: ReadonlyArray<ThemePackName>;
export const LEGACY_THEME_PACK_ALIASES: Readonly<Record<string, ThemePackName>>;
export const THEME_PRESETS: Readonly<Record<ThemePackName, Partial<ThemePackOption>>>;
export const ALL_BUNDLES: ReadonlyArray<AppearanceBundleOption>;
export const DEFAULT_BUNDLES: ReadonlyArray<AppearanceBundleOption>;
export const EXTENDED_BUNDLES: ReadonlyArray<AppearanceBundleOption>;
export const APPEARANCE_TAB_ORDER: ReadonlyArray<{ id: AppearanceTab; label: string }>;
export const APPEARANCE_MODE_CARDS: ReadonlyArray<AppearanceModeCard>;

export function resolveThemePack(idOrAlias?: string | null): ThemePackOption | undefined;

export function pickAppearanceBundles(
  ids: ReadonlyArray<string>,
): ReadonlyArray<AppearanceBundleOption>;

export function resolveAllowedThemePack(
  idOrAlias: string | null | undefined,
  allowedIds: ReadonlyArray<string>,
  fallbackId?: string,
): ThemePackOption;

export function resolveAppearanceBundlePreview(
  bundle: AppearanceBundleOption,
  previewMode?: "light" | "dark",
): AppearanceBundlePreview;

export function suppressThemeSwitchTransitions(targetRoot?: HTMLElement | null): () => void;
export function withThemeTransition(applyTheme: () => void): void;

export function applyAppearanceToRoot<T extends HTMLElement = HTMLElement>(
  state?: AppearanceRootState,
  root?: T | null,
  options?: ApplyAppearanceOptions,
): T | null;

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

export interface ThemeEditorTokenPreset {
  id: string;
  label: string;
  swatch?: string;
  tokens: Record<string, string>;
}

export const THEME_EDITOR_DEFAULTS: Readonly<{
  canvas: string;
  sidebar: string;
  surface: string;
  text: string;
  accent: string;
  border: string;
}>;

export const THEME_EDITOR_PRESETS: ReadonlyArray<ThemeEditorTokenPreset>;
