export type QuietLuxuryPaletteId =
  | "cashmere-sand"
  | "velvet-bordeaux"
  | "nordic-fjord"
  | "smoked-iris"
  | "amber-dusk"
  | "champagne-slate"
  | "venetian-clay"
  | "silver-noir"
  | "obsidian-pine"
  | "kyoto-matcha";

export type QuietLuxuryGradientVariant = "full" | "light" | "dark";

export interface QuietLuxuryPalette {
  readonly id: QuietLuxuryPaletteId;
  readonly index: string;
  readonly name: string;
  readonly labelZh: string;
  readonly surface: string;
  readonly soft: string;
  readonly accent: string;
  readonly ink: string;
  readonly stops: readonly [string, string, string, string];
}

export interface QuietLuxuryGradientOptions {
  angle?: number;
  variant?: QuietLuxuryGradientVariant;
}

export const QUIET_LUXURY_PALETTES: readonly QuietLuxuryPalette[];
export const QUIET_LUXURY_PALETTE_MAP: Readonly<Record<QuietLuxuryPaletteId, QuietLuxuryPalette>>;

export function getQuietLuxuryPalette(id?: QuietLuxuryPaletteId): QuietLuxuryPalette;
export function buildQuietLuxuryGradient(
  id?: QuietLuxuryPaletteId,
  options?: QuietLuxuryGradientOptions,
): string;
export function toQuietLuxuryCssVars(
  id?: QuietLuxuryPaletteId,
  options?: QuietLuxuryGradientOptions,
): Record<"--ui-ql-surface" | "--ui-ql-soft" | "--ui-ql-accent" | "--ui-ql-ink" | "--ui-ql-gradient", string>;
