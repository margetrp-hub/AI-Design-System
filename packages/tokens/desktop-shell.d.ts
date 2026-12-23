export type DesktopLayoutMode = "islands" | "classic" | "inverted";
export type DesktopMotionMode = "system" | "full" | "reduced";
export type DesktopSurfaceTone = "cool-neutral" | "warm-paper";
export type DesktopAutonomyMode = "approve" | "auto" | "solo";

export interface DesktopAutonomyOption {
  readonly id: DesktopAutonomyMode;
  readonly label: string;
  readonly description: string;
}

export interface DesktopDensitySpec {
  readonly chromeFontSize: number;
  readonly metaFontSize: number;
  readonly proseFontSize: number;
  readonly rowHeight: number;
  readonly railWidth: number;
  readonly sidebarWidth: number;
  readonly islandRadius: number;
  readonly islandGutter: number;
  readonly focusBarWidth: number;
  readonly commandWidth: number;
  readonly commandTopVh: number;
}

export interface DesktopSurfaceLadder {
  readonly shell: string;
  readonly island: string;
  readonly subtle: string;
  readonly raised: string;
  readonly hairline: string;
  readonly hairlineStrong: string;
  readonly text: string;
  readonly muted: string;
  readonly ctaBg: string;
  readonly ctaFg: string;
  readonly focusBar: string;
  readonly hostHex: string;
  readonly borderHex: string;
  readonly hostRgb: Readonly<{ r: number; g: number; b: number }>;
}

export interface DesktopHostBackground {
  r: number;
  g: number;
  b: number;
  a: number;
  hex: string;
  borderHex: string;
  isDark: boolean;
}

export interface DesktopShellPreferences {
  root?: Pick<Element, "setAttribute"> | null;
  layout?: DesktopLayoutMode;
  motion?: DesktopMotionMode;
  surface?: DesktopSurfaceTone;
}

export interface DesktopNativeGuardOptions {
  blockContextMenu?: boolean;
  blockReload?: boolean;
  blockZoomWheel?: boolean;
}

export const DESKTOP_LAYOUT_MODES: readonly DesktopLayoutMode[];
export const DESKTOP_MOTION_MODES: readonly DesktopMotionMode[];
export const DESKTOP_SURFACE_TONES: readonly DesktopSurfaceTone[];
export const DESKTOP_AUTONOMY_MODES: readonly DesktopAutonomyOption[];
export const DESKTOP_DENSITY_SPEC: DesktopDensitySpec;
export const DESKTOP_SURFACE_LADDERS: Readonly<
  Record<DesktopSurfaceTone, Readonly<{ light: DesktopSurfaceLadder; dark: DesktopSurfaceLadder }>>
>;

export function resolveDesktopSurfaceLadder(
  mode?: "light" | "dark",
  surface?: DesktopSurfaceTone,
): DesktopSurfaceLadder;

export function resolveDesktopHostBackground(
  mode?: "light" | "dark",
  surface?: DesktopSurfaceTone,
): DesktopHostBackground;

export function toDesktopShellCssVars(options?: {
  mode?: "light" | "dark";
  surface?: DesktopSurfaceTone;
  layout?: DesktopLayoutMode;
}): Record<string, string>;

export function applyDesktopShellPreferences(
  options?: DesktopShellPreferences,
): {
  layout: DesktopLayoutMode;
  motion: DesktopMotionMode;
  surface: DesktopSurfaceTone;
};

export function installDesktopNativeGuards(
  target?: EventTarget | null,
  options?: DesktopNativeGuardOptions,
): () => void;
