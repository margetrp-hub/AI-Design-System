export type Palette =
  | "default"
  | "cobalt"
  | "iris"
  | "dream-pink"
  | "powder-blue"
  | "yellow-violet"
  | "jade"
  | "black-gold"
  | "neutral-black"
  | "glacier"
  | "vermilion"
  | "mineral"
  | "google"
  | "ios"
  | "pop"
  | "nexus"
  | "bento"
  | "obsidian"
  | "liquid-glass"
  | "wasteland-industrial"
  | "workspace"
  | "warm";
export type CategoryColor =
  "blue" | "violet" | "teal" | "amber" | "rose" | "lime";
export type ColorRecipe = "workbench" | "soft" | "garden";
export const colorRecipes: Readonly<
  Record<
    ColorRecipe,
    { readonly label: string; readonly colors: readonly CategoryColor[] }
  >
>;
export type DesignStyle =
  | "base"
  | "ios"
  | "glass"
  | "material"
  | "geist"
  | "carbon"
  | "atelier"
  | "astryx"
  | "brutal"
  | "nexus"
  | "bento"
  | "obsidian";
export type FontFamily =
  | "system"
  | "geist"
  | "noto-sans"
  | "noto-serif"
  | "plex-mono"
  | "manrope"
  | "space-grotesk"
  | "fraunces"
  | "wenkai";
export type Material = "solid" | "frosted" | "glass" | "liquid";
export type Decoration = "none" | "gradient" | "fluted" | "grid" | "paper" | "brushed" | "halftone" | "aurora";
export type ButtonFeel = "standard" | "tactile" | "flat" | "stamp";
export type MotionPreset = "standard" | "crisp" | "soft" | "none";
export interface TokenOptions {
  skin?: "console" | "workspace" | "warm";
  mode?: "light" | "dark";
  density?: "comfortable" | "compact";
  palette?: Palette;
  design?: DesignStyle;
  font?: FontFamily;
  headingFont?: FontFamily;
  motion?: MotionPreset;
}
export interface SystemThemePairOptions {
  systemDark?: boolean;
  followSystem?: boolean;
  mode?: "light" | "dark";
  lightPreset?: Partial<TokenOptions>;
  darkPreset?: Partial<TokenOptions>;
}
export interface SystemThemePairResult {
  mode: "light" | "dark";
  followSystem: boolean;
  preset: Partial<TokenOptions>;
  tokenOptions: TokenOptions;
}
export function resolveTokens(options?: TokenOptions): Record<string, string>;
export function toCssVars(options?: TokenOptions): Record<string, string>;
export function resolveSystemThemePair(options?: SystemThemePairOptions): SystemThemePairResult;
export function getContrastRatio(hexA: string, hexB: string): number;
export function getNativeTokens(
  options?: TokenOptions & { scale?: number; reducedMotion?: boolean },
): {
  colors: Record<string, string>;
  radii: { control: number; panel: number; inner: number };
  spacing: number[];
  iconSizes: { sm: number; md: number; lg: number; xl: number };
  typography: { body: number; caption: number; title: number };
  sizes: { controlMinHeight: number; rowMinHeight: number; inset: number };
  motionMs: { fast: number; normal: number; enter: number };
};
export type ChartPalettePreset = "editorial" | "monochrome" | "semantic" | "classic";

export interface ChartPaletteOptions extends TokenOptions {
  preset?: ChartPalettePreset;
}

export interface ChartPalette {
  preset: ChartPalettePreset;
  series: [string, string, string, string, string, string];
  editorial: [string, string, string, string, string, string];
  grid: string;
  axis: string;
  tooltipBg: string;
  tooltipText: string;
  tooltipBorder: string;
  accent: string;
  positive: string;
  warning: string;
  negative: string;
}
export function getChartPalette(options?: ChartPaletteOptions): ChartPalette;

export type BreakpointName = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
export type ContainerTokenName = "compact" | "narrow" | "panel" | "wide" | "max-prose";
export type ViewportTier = "xs" | "sm" | "md" | "lg" | "xl";

export const BREAKPOINTS: Readonly<Record<BreakpointName, number>>;
export const CONTAINERS: Readonly<Record<ContainerTokenName, string>>;

export interface ViewportProfile {
  tier: ViewportTier;
  width: number;
  columns: 1 | 2 | 3 | 4;
  density: "comfortable" | "compact";
  gutter: string;
  gap: string;
  maxContainer: string;
  sidebarMode: "drawer" | "collapsible" | "docked";
  toolbarMode: "stacked" | "wrapped" | "inline";
}

export function resolveViewportProfile(width?: number): ViewportProfile;
export {
  QUIET_LUXURY_PALETTES,
  QUIET_LUXURY_PALETTE_MAP,
  getQuietLuxuryPalette,
  buildQuietLuxuryGradient,
  toQuietLuxuryCssVars,
  type QuietLuxuryPaletteId,
  type QuietLuxuryGradientVariant,
  type QuietLuxuryPalette,
  type QuietLuxuryGradientOptions,
} from "./quiet-luxury";
export {
  DESKTOP_LAYOUT_MODES,
  DESKTOP_MOTION_MODES,
  DESKTOP_SURFACE_TONES,
  DESKTOP_AUTONOMY_MODES,
  DESKTOP_DENSITY_SPEC,
  DESKTOP_SURFACE_LADDERS,
  resolveDesktopSurfaceLadder,
  resolveDesktopHostBackground,
  toDesktopShellCssVars,
  applyDesktopShellPreferences,
  installDesktopNativeGuards,
  type DesktopLayoutMode,
  type DesktopMotionMode,
  type DesktopSurfaceTone,
  type DesktopAutonomyMode,
  type DesktopAutonomyOption,
  type DesktopDensitySpec,
  type DesktopSurfaceLadder,
  type DesktopHostBackground,
  type DesktopShellPreferences,
  type DesktopNativeGuardOptions,
} from "./desktop-shell";
export {
  THEME_EDITOR_DEFAULTS,
  THEME_EDITOR_PRESETS,
  type ThemeEditorTokenPreset,
} from "./appearance-presets";
