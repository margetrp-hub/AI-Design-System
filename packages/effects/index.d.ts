export const BACKDROP_DEFAULT_COLOR: string;
export const DITHER_DEFAULT_COLOR: string;
export type BackdropKind =
  | "rays"
  | "grid"
  | "particles"
  | "particle-field"
  | "nebula"
  | "fluid"
  | "fluted-glass";
export type EffectState = "running" | "paused" | "fallback" | "disposed";
export interface EffectOptions {
  kind?: BackdropKind;
  paused?: boolean;
  intensity?: number;
  speed?: number;
  color?: string;
  /** Five-shape field: ribbon 0, sphere .25, helix .5, rings .75, galaxy 1. */
  progress?: number;
  onState?: (state: EffectState) => void;
}
export interface EffectHandle {
  update(options: Partial<EffectOptions>): void;
  retry(): void;
  destroy(): void;
}
export type CharacterMode = "idle" | "typing" | "password" | "reveal";
export function mountBackdrop(
  host: HTMLElement,
  options?: EffectOptions,
): EffectHandle;
export function mountCharacters(
  host: HTMLElement,
  options?: { mode?: CharacterMode; paused?: boolean },
): {
  update(options: { mode?: CharacterMode; paused?: boolean }): void;
  destroy(): void;
};
export function observeActivity(
  host: HTMLElement,
  callback: (active: boolean) => void,
): () => void;
export function trackIndicator(host: HTMLElement): () => void;
export interface DualSpringIndicatorOptions {
  selector?: string;
  leadingStiffness?: number;
  leadingDamping?: number;
  trailingStiffness?: number;
  trailingDamping?: number;
}
export function trackDualSpringIndicator(
  host: HTMLElement,
  options?: DualSpringIndicatorOptions,
): () => void;
export interface FolderTabsIndicatorOptions {
  selector?: string;
  /** Leading flank duration in ms (default 240). */
  leadMs?: number;
  /** Trailing flank duration in ms (default 420). */
  trailMs?: number;
}
export function trackFolderTabsIndicator(
  host: HTMLElement,
  options?: FolderTabsIndicatorOptions,
): () => void;
export interface HeaderContrastResult {
  luminance: number;
  tone: "dark" | "light";
  foreground: string;
  muted: string;
  border: string;
}
export function parseColorLuminance(color: string): number | null;
export function resolveHeaderContrast(
  color: string,
  threshold?: number,
): HeaderContrastResult | null;
export function sampleElementTint(
  source: HTMLElement | HTMLImageElement | HTMLCanvasElement | null | undefined,
): string | null;
export interface ScrollCollapseOptions {
  scrollContainer?: HTMLElement | Window | null;
  threshold?: number;
  onProgress?: (progress: number, collapsed: boolean) => void;
}
export function observeScrollCollapse(
  target: HTMLElement,
  options?: ScrollCollapseOptions,
): () => void;
export interface AutoHideScrollbarsOptions {
  root?: HTMLElement;
  idleMs?: number;
}
export function enableAutoHideScrollbars(
  options?: AutoHideScrollbarsOptions,
): () => void;
export function suppressThemeSwitchTransitions(
  targetRoot?: HTMLElement | null,
): () => void;
export function withThemeTransition(applyTheme: () => void): void;
export interface SmartHeaderOptions {
  scrollContainer?: HTMLElement | Window | null;
  delta?: number;
  topOffset?: number;
}
export function observeSmartHeader(
  target: HTMLElement,
  options?: SmartHeaderOptions,
): () => void;
export interface OrbitNode {
  id: string;
  label: string;
  symbol?: string;
}
export interface DockItem {
  id: string;
  label: string;
  symbol?: string;
  disabled?: boolean;
}
export interface TerminalLine {
  id: string;
  text: string;
  tone?: "plain" | "success" | "warning" | "error";
}
export interface TimelineStep {
  id: string;
  title: string;
  description?: string;
  time?: string;
  status: "done" | "current" | "pending" | "error";
  action?: string;
}

export interface OpticalDockItem {
  id: "home" | "search" | "optics" | "settings" | string;
  label: string;
}

export interface LiquidGlassDockOptions {
  items?: OpticalDockItem[];
  activeIndex?: number;
  paused?: boolean;
  autoCycle?: boolean;
  onSelect?: (index: number, item: OpticalDockItem) => void;
}

export interface LiquidGlassDockHandle {
  update(options: Partial<LiquidGlassDockOptions>): void;
  select(index: number): void;
  destroy(): void;
}

export interface OpticalCommandItem {
  cmd: string;
  kbd: string;
}

export interface OpticalCommandBarOptions {
  commands?: OpticalCommandItem[];
  paused?: boolean;
  onCommand?: (index: number, item: OpticalCommandItem) => void;
}

export interface OpticalCommandBarHandle {
  update(options: Partial<OpticalCommandBarOptions>): void;
  nextBeat(): void;
  destroy(): void;
}

export interface MagneticVernierOptions {
  minMm?: number;
  maxMm?: number;
  valueMm?: number;
  paused?: boolean;
  onChange?: (focalMm: number) => void;
}

export interface MagneticVernierHandle {
  update(options: Partial<MagneticVernierOptions>): void;
  setFocalMm(focalMm: number): void;
  destroy(): void;
}

export interface OrbitalMagnifierOptions {
  title?: string;
  paused?: boolean;
}

export interface OpticalSimpleHandle {
  update(options: Record<string, unknown>): void;
  destroy(): void;
}

export type MorphButtonPhase = "deploy" | "syncing" | "complete";

export interface LiquidMorphButtonOptions {
  phase?: MorphButtonPhase;
  progress?: number;
  paused?: boolean;
  onPhaseChange?: (phase: MorphButtonPhase) => void;
}

export interface LiquidMorphButtonHandle {
  update(options: Partial<LiquidMorphButtonOptions>): void;
  trigger(): void;
  destroy(): void;
}

export interface GyroResonatorOptions {
  paused?: boolean;
}

export function quinticEaseOut(t: number): number;
export function springOvershoot(t: number): number;
export function sampleRoundedRectPerimeter(
  w: number,
  h: number,
  r: number,
  t: number,
): { x: number; y: number; tx: number; ty: number; nx: number; ny: number };
export function computeVernierTick(
  signedDistance: number,
  sigma?: number,
): { weight: number; heightBoost: number; brightness: number; pushOffset: number };
export function sampleLissajous(
  t: number,
  rx?: number,
  ry?: number,
): { x: number; y: number };

export function mountLiquidGlassDock(
  host: HTMLElement,
  options?: LiquidGlassDockOptions,
): LiquidGlassDockHandle;
export function mountOpticalCommandBar(
  host: HTMLElement,
  options?: OpticalCommandBarOptions,
): OpticalCommandBarHandle;
export function mountMagneticVernier(
  host: HTMLElement,
  options?: MagneticVernierOptions,
): MagneticVernierHandle;
export function mountOrbitalMagnifier(
  host: HTMLElement,
  options?: OrbitalMagnifierOptions,
): OpticalSimpleHandle;
export function mountLiquidMorphButton(
  host: HTMLElement,
  options?: LiquidMorphButtonOptions,
): LiquidMorphButtonHandle;
export function mountGyroResonator(
  host: HTMLElement,
  options?: GyroResonatorOptions,
): OpticalSimpleHandle;

export type DitherMode = "bayer" | "halftone";

export interface DitherCanvasOptions {
  mode?: DitherMode;
  color?: string;
  intensity?: number;
  paused?: boolean;
  pointerTarget?: HTMLElement | null;
}

export interface DitherCanvasHandle {
  update(options: Partial<DitherCanvasOptions>): void;
  destroy(): void;
}

export type ProgressiveBlurDirection = "top" | "bottom";

export interface ProgressiveBlurLayer {
  index: number;
  blurPx: number;
  maskImage: string;
}

export interface SlotCharacterToken {
  key: string;
  kind: "prefix" | "sign" | "digit" | "sep" | "suffix";
  char: string;
  digit: number | null;
}

export interface SlotCounterSplitResult {
  formatted: string;
  tokens: SlotCharacterToken[];
}

export interface TaglineWordToken {
  text: string;
  spaceAfter: boolean;
}

export function clampNumber(
  v: number,
  min: number,
  max: number,
  fallback?: number,
): number;

export interface DialTickMark {
  readonly idx: number;
  readonly deg: number;
  readonly major: boolean;
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
}

export const DIAL_ARC_CIRCUMFERENCE: number;
export const DIAL_ARC_TOTAL: number;
export const DIAL_TICKS: ReadonlyArray<DialTickMark>;

export function pointerDeltaToDialValue(
  dx: number,
  dy: number,
  currentAngle: number,
  min?: number,
  max?: number,
  step?: number,
): number | null;
export function formatDialReadout(
  value: number,
  step?: number,
  unit?: string,
): string;
export function computeElasticStretch(
  clientX: number,
  left: number,
  right: number,
  maxStretch?: number,
): number;

export function bayerThreshold4x4(x: number, y: number): number;
export function bayerThreshold8x8(x: number, y: number): number;
export function mountDitherCanvas(
  host: HTMLElement,
  options?: DitherCanvasOptions,
): DitherCanvasHandle;
export function computeProgressiveBlurLayers(
  blurPx?: number,
  steps?: number,
  direction?: ProgressiveBlurDirection,
): ProgressiveBlurLayer[];
export function splitSlotCharacters(
  value: number,
  decimals?: number,
  prefix?: string,
  suffix?: string,
  format?: Intl.NumberFormatOptions,
  locale?: string,
): SlotCounterSplitResult;
export function clampDialValue(
  value: number,
  min?: number,
  max?: number,
  step?: number,
): number;
export function valueToDialAngle(
  value: number,
  min?: number,
  max?: number,
): number;
export function dialAngleToValue(
  angleDeg: number,
  min?: number,
  max?: number,
  step?: number,
): number;
export function tokenizeTagline(text: string): TaglineWordToken[];
export function computeWordRevealOpacities(
  wordCount: number,
  progress: number,
  reducedMotion?: boolean,
): number[];
export interface ViewTransitionOptions {
  focusTarget?: string | HTMLElement | null;
}

export interface ViewTransitionLike {
  finished: Promise<void>;
  ready: Promise<void>;
  updateCallbackDone: Promise<void>;
  skipTransition?: () => void;
}

export function startSafeViewTransition(
  updateDom: () => unknown | Promise<unknown>,
  options?: ViewTransitionOptions,
): ViewTransitionLike | null;

export function observeTaglineProgress(
  host: HTMLElement,
  onProgress: (progress: number) => void,
): () => void;

export interface AnalyticSpringConfig {
  stiffness?: number;
  damping?: number;
  mass?: number;
  restDelta?: number;
  restSpeed?: number;
}

export interface AnalyticSpringState {
  value: number;
  velocity: number;
  settled?: boolean;
}

export interface AnalyticSpringHandle {
  readonly value: number;
  readonly velocity: number;
  readonly target: number;
  setTarget(next: number): void;
  snap(next?: number): AnalyticSpringState;
  step(dt?: number): AnalyticSpringState;
  isSettled(): boolean;
}

export function stepAnalyticSpring(
  state: Pick<AnalyticSpringState, "value" | "velocity"> | undefined,
  target: number,
  config?: AnalyticSpringConfig,
  dt?: number,
): AnalyticSpringState;

export function createAnalyticSpring(
  initial?: number,
  config?: AnalyticSpringConfig,
): AnalyticSpringHandle;

export interface LiquidPressOptions extends AnalyticSpringConfig {
  pointerPressScale?: number;
  touchPressScale?: number;
  pointerFollow?: number;
  touchFollow?: number;
  maxOffset?: number;
}

export function attachLiquidPress(
  host: HTMLElement,
  options?: LiquidPressOptions,
): () => void;

export interface LiquidLensOptions {
  width: number;
  height: number;
  radius?: number;
  depth?: number;
  bend?: number;
  zoom?: number;
  maxResolution?: number;
  density?: number;
  dark?: boolean;
  createCanvas?: (w: number, h: number) => HTMLCanvasElement | null;
}

export interface LiquidLensMaps {
  acrossUrl: string;
  downUrl: string;
  xyUrl: string;
  rimUrl: string;
  reach: number;
  depth: number;
}

export function computeLiquidBevelProfile(depth: number, bend?: number): number;
export function buildLiquidLensDataUrl(options: LiquidLensOptions): string;
export function buildLiquidLensMaps(options: LiquidLensOptions): LiquidLensMaps | null;

export type QrEccLevel = "L" | "M" | "Q" | "H";

export interface QrMatrixOptions {
  ecc?: QrEccLevel;
}

export interface QrMatrixResult {
  size: number;
  version: number;
  ecc: QrEccLevel;
  modules: Uint8Array;
}

export function encodeQrMatrix(text: string, options?: QrMatrixOptions): QrMatrixResult;

export interface MagneticOffsetOptions {
  strength?: number;
  radius?: number;
  maxTilt?: number;
}

export interface MagneticOffsetResult {
  x: number;
  y: number;
  rx: number;
  ry: number;
  active: boolean;
}

export function computeMagneticOffset(
  pointerX: number,
  pointerY: number,
  rect: { left: number; top: number; width: number; height: number } | null | undefined,
  options?: MagneticOffsetOptions,
): MagneticOffsetResult;

export interface SlideProgressResult {
  progress: number;
  confirmed: boolean;
}

export function resolveSlideProgress(
  deltaX: number,
  maxTrackPx: number,
  threshold?: number,
): SlideProgressResult;

export interface SparkSeriesPoint {
  x: number;
  y: number;
  value: number;
  index: number;
}

export interface SparkSeriesResult {
  linePath: string;
  areaPath: string;
  points: SparkSeriesPoint[];
  min: number;
  max: number;
}

export function sampleSparkSeries(
  values: ReadonlyArray<number>,
  width?: number,
  height?: number,
  pad?: number,
): SparkSeriesResult;

export function describeArcPath(
  cx: number,
  cy: number,
  radius: number,
  startDeg: number,
  endDeg: number,
): string;

export interface Point2D {
  x: number;
  y: number;
}

export interface RectBounds {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export function isPointInSafeTriangle(
  point: Point2D,
  apex: Point2D,
  targetRect: RectBounds,
  padding?: number,
): boolean;

export interface HoverIntentOptions {
  openDelay?: number;
  closeDelay?: number;
  safePadding?: number;
  getTargetRect?: () => RectBounds | null | undefined;
  onOpenChange?: (open: boolean) => void;
}

export interface HoverIntentController {
  isOpen(): boolean;
  onEnterTrigger(): void;
  onLeaveTrigger(event?: { clientX: number; clientY: number }): void;
  onEnterContent(): void;
  onLeaveContent(): void;
  openNow(): void;
  closeNow(): void;
  destroy(): void;
}

export function createHoverIntent(
  options?: HoverIntentOptions,
): HoverIntentController;

export interface GestureDisambiguatorState {
  phase: "idle" | "pending" | "dragging";
  axis: "none" | "x" | "y";
  dx?: number;
  dy?: number;
  distance?: number;
}

export function createGestureDisambiguator(options?: {
  slopPx?: number;
  lockRatio?: number;
  hysteresisPx?: number;
}): {
  start(x: number, y: number): GestureDisambiguatorState;
  move(x: number, y: number): GestureDisambiguatorState;
  reset(): void;
  getState(): { phase: "idle" | "pending" | "dragging"; axis: "none" | "x" | "y" };
};

export interface MagneticDetentResult {
  value: number;
  snapped: boolean;
  detent: number | null;
}

export function snapToMagneticDetent(
  value: number,
  detents: ReadonlyArray<number>,
  radius?: number,
  options?: { releaseRadius?: number; activeDetent?: number | null },
): MagneticDetentResult;

export interface DelayedLoadingController {
  isVisible(): boolean;
  setLoading(active: boolean): void;
  destroy(): void;
}

export function createDelayedLoading(options?: {
  delayMs?: number;
  minDurationMs?: number;
  now?: () => number;
  onChange?: (visible: boolean) => void;
}): DelayedLoadingController;

export interface RovingTabindexController {
  sync(preferredIndex?: number): number | void;
  focusIndex(index: number): void;
  destroy(): void;
}

export function createRovingTabindex(
  container: HTMLElement | null | undefined,
  options?: {
    itemSelector?: string;
    orientation?: "horizontal" | "vertical" | "both";
    loop?: boolean;
    onFocusChange?: (index: number, element: HTMLElement) => void;
  },
): RovingTabindexController;

export interface ScrollRestorationController {
  save(key: string, target?: Window | HTMLElement | null): void;
  get(key: string): { x: number; y: number } | null;
  restore(key: string, target?: Window | HTMLElement | null): boolean;
  flush(): void;
  clear(key?: string): void;
  destroy(): void;
}

export function createScrollRestoration(options?: {
  storageKey?: string;
  persistDebounceMs?: number;
}): ScrollRestorationController;

export function observeScrollPause(
  target?: Window | HTMLElement | null,
  options?: {
    rootElement?: HTMLElement | null;
    attribute?: string;
    idleMs?: number;
  },
): () => void;

export function normalizeForgivingInput(
  raw: string,
  kind?: "text" | "email" | "phone" | "slug",
): string;

export interface FieldValidationState {
  status: "idle" | "editing" | "valid" | "invalid";
  touched: boolean;
  error: string | null;
}

export interface FieldValidationFlow {
  getState(): FieldValidationState;
  onInput(value: string): FieldValidationState;
  onBlur(value: string): FieldValidationState;
  onSubmit(value: string): FieldValidationState;
  reset(): FieldValidationState;
}

export function createFieldValidationFlow(
  validate: (value: string) => string | null | undefined,
): FieldValidationFlow;

export function scoreFuzzyMatch(query: string, candidate: string): number;

export function findZeroResultSuggestions<T>(
  query: string,
  items: ReadonlyArray<T>,
  options?: {
    limit?: number;
    minScore?: number;
    getText?: (item: T) => string | ReadonlyArray<string>;
  },
): T[];

export function captureFlipSnapshot(
  elements: Iterable<Element>,
): Map<Element, DOMRect>;

export function playFlipTransition(
  elements: Iterable<Element>,
  snapshot: Map<Element, DOMRect>,
  options?: { duration?: number; easing?: string },
): void;

export function isEditableUndoTarget(target: unknown): boolean;

export function isUndoHotkeyEvent(
  event: {
    key?: string;
    metaKey?: boolean;
    ctrlKey?: boolean;
    shiftKey?: boolean;
    altKey?: boolean;
    defaultPrevented?: boolean;
    isComposing?: boolean;
    target?: unknown;
  } | null | undefined,
): boolean;

export type TactileSoundCue = "tap" | "toggle-on" | "toggle-off" | "snap" | "success" | "undo";

export interface TactileSoundProfile {
  readonly freqStart: number;
  readonly freqEnd: number;
  readonly durationMs: number;
  readonly gain: number;
  readonly type: OscillatorType;
}

export declare const TACTILE_SOUND_PROFILES: Readonly<Record<TactileSoundCue, TactileSoundProfile>>;

export interface TactileSoundController {
  play(cue?: TactileSoundCue): boolean;
  isEnabled(): boolean;
  setEnabled(enabled: boolean): void;
  setVolume(volume: number): void;
  getVolume(): number;
  destroy(): void;
}

export function createTactileSoundController(options?: {
  enabled?: boolean;
  volume?: number;
}): TactileSoundController;

export function playTactileSound(
  cue?: TactileSoundCue,
  options?: { volume?: number },
): boolean;

export function observeFluidHeight(
  containerEl: HTMLElement | null | undefined,
  innerEl: HTMLElement | null | undefined,
  options?: { durationMs?: number; easing?: string },
): () => void;

export type HapticPatternName =
  | "light"
  | "selection"
  | "medium"
  | "heavy"
  | "success"
  | "warning"
  | "error";

export declare const HAPTIC_PATTERNS: Readonly<Record<HapticPatternName, ReadonlyArray<number>>>;

export function triggerHaptic(
  pattern?: HapticPatternName | number | ReadonlyArray<number>,
  options?: { force?: boolean },
): boolean;

export type MorphTextGranularity = "word" | "char";
export type MorphTextTokenState = "stay" | "enter" | "exit";

export interface MorphTextToken {
  key: string;
  text: string;
  state: MorphTextTokenState;
  index: number;
}

export function computeMorphTextTokens(
  prevText: string,
  nextText: string,
  options?: { granularity?: MorphTextGranularity; includeExiting?: boolean },
): MorphTextToken[];

export type Studio3DPresetId =
  | "quiet-studio"
  | "obsidian-rim"
  | "liquid-refraction"
  | "editorial-paper";

export type BlenderExportProfileId =
  | "hero-product"
  | "interactive-scene"
  | "gaussian-splat";

export interface WebGpuSupportResult {
  webgpu: boolean;
  webgl2: boolean;
  preferredRenderer: "webgpu" | "webgl2" | "canvas2d";
}

export interface Studio3DLightSpec {
  readonly role: string;
  readonly type: "directional" | "spot" | "hemisphere" | "rectArea";
  readonly color: string;
  readonly intensity: number;
  readonly position?: ReadonlyArray<number>;
  readonly castShadow?: boolean;
  readonly groundColor?: string;
  readonly width?: number;
  readonly height?: number;
}

export interface Studio3DPreset {
  readonly id: Studio3DPresetId;
  readonly themeAlignment: string;
  readonly background: string;
  readonly toneMapping: "AgX" | "ACESFilmic";
  readonly exposure: number;
  readonly environmentIntensity: number;
  readonly camera: {
    readonly fov: number;
    readonly near: number;
    readonly far: number;
    readonly position: ReadonlyArray<number>;
    readonly dampingFactor: number;
  };
  readonly lights: ReadonlyArray<Studio3DLightSpec>;
  readonly material: Readonly<Record<string, number | string>>;
}

export interface BlenderExportProfile {
  readonly id: BlenderExportProfileId;
  readonly format: "glb" | "spz";
  readonly maxTriangles?: number;
  readonly maxTexturePx?: number;
  readonly geometryCompression?: string;
  readonly textureCompression?: string;
  readonly ktx2Mode?: string;
  readonly renderer?: string;
  readonly maxSplatsDesktop?: number;
  readonly maxSplatsMobile?: number;
  readonly targetPayloadKb: number;
  readonly pipelineSteps: ReadonlyArray<string>;
  readonly cliRecipe: string;
}

export interface Studio3DSceneConfig {
  preset: Studio3DPresetId;
  themeAlignment: string;
  reducedMotion: boolean;
  lowPower: boolean;
  renderer: {
    preferred: "webgpu" | "webgl2" | "canvas2d";
    webgpu: boolean;
    webgl2: boolean;
    antialias: boolean;
    dpr: [number, number];
    toneMapping: string;
    exposure: number;
    powerPreference: "low-power" | "high-performance";
    frameloop: "always" | "demand";
  };
  background: string;
  environmentIntensity: number;
  camera: {
    fov: number;
    near: number;
    far: number;
    position: ReadonlyArray<number>;
    dampingFactor: number;
  };
  lights: Studio3DLightSpec[];
  material: Record<string, number | string>;
}

export declare const STUDIO_3D_LIGHTING_PRESETS: Readonly<Record<Studio3DPresetId, Studio3DPreset>>;
export declare const BLENDER_EXPORT_PROFILES: Readonly<Record<BlenderExportProfileId, BlenderExportProfile>>;

export function detectWebGpuSupport(nav?: unknown, doc?: unknown): WebGpuSupportResult;

export function resolveStudio3DSceneConfig(
  preset?: Studio3DPresetId,
  options?: {
    mode?: "light" | "dark";
    background?: string;
    toneMapping?: string;
    exposure?: number;
    environmentIntensity?: number;
    reducedMotion?: boolean;
    lowPower?: boolean;
    deviceMemory?: number;
    hardwareConcurrency?: number;
    capabilities?: WebGpuSupportResult;
    camera?: Partial<Studio3DSceneConfig["camera"]>;
    material?: Record<string, number | string>;
  },
): Studio3DSceneConfig;

export interface Studio3DMetricViolation {
  metric: string;
  actual: number | string | boolean;
  limit: number | string | boolean;
  message: string;
}

export interface Studio3DMetricsInput {
  payloadKb?: number;
  triangles?: number;
  maxTexturePx?: number;
  splatsDesktop?: number;
  splatsMobile?: number;
  drawCalls?: number;
  activeWebGlContexts?: number;
  fps?: number;
  hasPartsSpec?: boolean;
  renderVerified?: boolean;
}

export interface Studio3DValidationResult {
  ok: boolean;
  profile: string;
  checkedMetrics: string[];
  violations: Studio3DMetricViolation[];
}

export declare const STUDIO_3D_QA_GATES: {
  readonly workflowSteps: ReadonlyArray<string>;
  readonly viewports: ReadonlyArray<{ readonly id: string; readonly width: number; readonly height: number }>;
  readonly runtimeBudgets: {
    readonly minFpsDesktop: number;
    readonly maxDrawCallsInteractive: number;
    readonly maxActiveWebGlContexts: number;
    readonly requireReducedMotionDemandLoop: boolean;
    readonly requireAssetIntegrityHash: boolean;
  };
};

export function validateStudio3DMetrics(
  metrics?: Studio3DMetricsInput,
  profileId?: BlenderExportProfileId,
): Studio3DValidationResult;

export interface WordDiffPart {
  type: "same" | "added" | "removed";
  text: string;
}

export function computeWordDiff(
  beforeText?: string,
  afterText?: string,
): WordDiffPart[];

export type ChartTone =
  | "ink"
  | "accent"
  | "info"
  | "muted"
  | "neutral"
  | "slate"
  | "soft"
  | "success"
  | "warning"
  | "danger"
  | "teal"
  | "amber"
  | "blue"
  | "rose"
  | "violet"
  | "lime";

export declare const CHART_TONE_VARS: Readonly<Record<ChartTone, string>>;
export declare const EDITORIAL_TONE_ORDER: ReadonlyArray<ChartTone>;

export function resolveChartToneColor(
  tone?: string,
  index?: number,
  explicitColor?: string,
): string;
export function formatCompactMetric(value: number, decimals?: number): string;

export interface NiceAxisResult {
  min: number;
  max: number;
  ticks: number[];
}
export function computeNiceAxisTicks(
  maxVal: number,
  minVal?: number,
  tickCount?: number,
): NiceAxisResult;

export interface BulletLayoutInput {
  value?: number;
  target?: number | null;
  max?: number;
  min?: number;
  invert?: boolean;
  ranges?: ReadonlyArray<number>;
  tone?: "auto" | ChartTone;
}
export interface BulletLayoutResult {
  value: number;
  min: number;
  max: number;
  target: number | null;
  valuePct: number;
  targetPct: number | null;
  met: boolean | null;
  delta: number | null;
  tone: ChartTone;
  ranges: number[];
}
export function computeBulletLayout(input?: BulletLayoutInput): BulletLayoutResult;

export interface ProportionLayoutSegment {
  id: string;
  label: string;
  value: number;
  formattedValue: string;
  hint: string;
  pct: number;
  widthPct: number;
  color: string;
}
export function computeProportionLayout(
  items?: ReadonlyArray<{
    id?: string;
    label: string;
    value: number;
    formattedValue?: string;
    hint?: string;
    tone?: ChartTone;
    color?: string;
  }>,
  options?: { minSegmentPct?: number },
): { total: number; segments: ProportionLayoutSegment[] };

export interface BarChartLayoutResult {
  max: number;
  ticks: number[];
  series: Array<{ key: string; label: string; color: string }>;
  rows: Array<{
    id: string;
    label: string;
    hint: string;
    bars: Array<{
      key: string;
      label: string;
      value: number;
      formattedValue: string;
      pct: number;
      color: string;
    }>;
  }>;
}
export function computeBarChartLayout(
  items?: ReadonlyArray<{
    id?: string;
    label: string;
    value?: number;
    values?: ReadonlyArray<number>;
    formattedValue?: string;
    hint?: string;
    tone?: ChartTone;
    color?: string;
  }>,
  series?: ReadonlyArray<{
    key: string;
    label: string;
    tone?: ChartTone;
    color?: string;
  }>,
  options?: {
    tickCount?: number;
    defaultSeriesLabel?: string;
    tone?: ChartTone;
    color?: string;
    sort?: "none" | "desc" | "asc";
    colorMode?: "semantic" | "monochrome";
  },
): BarChartLayoutResult;

export interface TrendChartPoint {
  index: number;
  value: number;
  x: number;
  y: number;
}
export interface TrendChartComputedSeries {
  id: string;
  label: string;
  unit: string;
  yAxis: "left" | "right";
  dashed: boolean;
  area: boolean;
  color: string;
  points: TrendChartPoint[];
  linePath: string;
  areaPath: string;
  latest: number;
  peak: number;
  peakIndex: number;
  avg: number;
}
export interface TrendChartLayoutResult {
  width: number;
  height: number;
  pad: { top: number; bottom: number; left: number; right: number };
  plotW: number;
  plotH: number;
  count: number;
  hasRightAxis: boolean;
  series: TrendChartComputedSeries[];
  gridLines: Array<{ value: number; label: string; y: number }>;
  rightTicks: Array<{ value: number; label: string; y: number }>;
  xTicks: Array<{ index: number; x: number; label: string }>;
  referenceY: number | null;
}
export function computeTrendChartLayout(
  series?: ReadonlyArray<{
    id?: string;
    label: string;
    data: ReadonlyArray<number>;
    tone?: ChartTone;
    color?: string;
    dashed?: boolean;
    area?: boolean;
    yAxis?: "left" | "right";
    unit?: string;
  }>,
  labels?: ReadonlyArray<string>,
  options?: {
    width?: number;
    height?: number;
    curve?: "crisp" | "smooth" | "step";
    referenceValue?: number;
  },
): TrendChartLayoutResult;

export type KineticSurface = "porcelain" | "gelatin" | "bento";
export type KineticFeel = "crisp" | "fluid" | "gelatin";

export interface KineticSpringConfig {
  readonly stiffness: number;
  readonly damping: number;
  readonly durationMs: number;
  readonly easing: string;
}

export declare const KINETIC_SPRING_PRESETS: Readonly<Record<KineticFeel, KineticSpringConfig>>;

export interface Point2D {
  x: number;
  y: number;
}
export function monotoneCubicPath(points?: ReadonlyArray<Point2D>): string;
export function sampleSmoothSeries(values?: ReadonlyArray<number>, u?: number): number;

export interface SpreadRibbonPointInput {
  label: string;
  primary: number;
  secondary: number;
  meta?: string;
}
export interface SpreadRibbonPointComputed extends SpreadRibbonPointInput {
  index: number;
  x: number;
  primaryY: number;
  secondaryY: number;
  diff: number;
}
export interface SpreadRibbonLayoutResult {
  width: number;
  height: number;
  pad: { top: number; right: number; bottom: number; left: number };
  plotW: number;
  plotH: number;
  minY: number;
  maxY: number;
  yTicks: Array<{ value: number; y: number }>;
  xTicks: Array<{ index: number; label: string; x: number }>;
  points: SpreadRibbonPointComputed[];
  primaryPath: string;
  secondaryPath: string;
  bandPath: string;
  aboveSecondaryClip: string;
  belowSecondaryClip: string;
  avgPrimary: number;
  avgSecondary: number;
}
export function computeSpreadRibbonLayout(
  points?: ReadonlyArray<SpreadRibbonPointInput>,
  options?: {
    width?: number;
    height?: number;
    pad?: Partial<{ top: number; right: number; bottom: number; left: number }>;
    yTickCount?: number;
    maxXLabels?: number;
  },
): SpreadRibbonLayoutResult;

export interface DumbbellItemInput {
  id?: string;
  label: string;
  sublabel?: string;
  detail?: string;
  meta?: string;
  actual: number;
  baseline: number;
}
export interface DumbbellRowComputed {
  id: string;
  label: string;
  sublabel: string;
  detail: string;
  meta: string;
  actual: number;
  baseline: number;
  delta: number;
  rate: number | null;
  inverted: boolean;
  actualPct: number;
  baselinePct: number;
  bridgeLeftPct: number;
  bridgeWidthPct: number;
}
export interface DumbbellLayoutResult {
  max: number;
  ticks: Array<{ value: number; pct: number }>;
  rows: DumbbellRowComputed[];
  totalActual: number;
  totalBaseline: number;
  totalDelta: number;
}
export function computeDumbbellLayout(
  items?: ReadonlyArray<DumbbellItemInput>,
  options?: { tickCount?: number; invert?: boolean },
): DumbbellLayoutResult;

export interface KineticRingSliceInput {
  id?: string;
  label: string;
  value: number;
  formattedValue?: string;
  hint?: string;
  tone?: ChartTone;
  color?: string;
}
export interface KineticRingArcComputed {
  id: string;
  label: string;
  value: number;
  formattedValue: string;
  hint: string;
  color: string;
  pct: number;
  dashLength: number;
  dashGap: number;
  dashOffset: number;
}
export interface KineticRingLayoutResult {
  radius: number;
  circumference: number;
  total: number;
  arcs: KineticRingArcComputed[];
}
export function computeKineticRingLayout(
  slices?: ReadonlyArray<KineticRingSliceInput>,
  options?: { radius?: number; gap?: number },
): KineticRingLayoutResult;

export interface WaffleCategoryComputed {
  id: string;
  label: string;
  value: number;
  formattedValue: string;
  color: string;
  pct: number;
  cells: number;
}
export interface WaffleCellComputed {
  index: number;
  catIndex: number;
  id: string;
  color: string;
  label: string;
}
export interface WaffleMatrixLayoutResult {
  total: number;
  categories: WaffleCategoryComputed[];
  cells: WaffleCellComputed[];
}
export function computeWaffleMatrixLayout(
  slices?: ReadonlyArray<KineticRingSliceInput>,
  totalCells?: number,
): WaffleMatrixLayoutResult;

export interface WaterfallStepInput {
  id?: string;
  label: string;
  value?: number;
  formattedValue?: string;
  isTotal?: boolean;
  tone?: ChartTone;
  color?: string;
}
export interface WaterfallBarComputed {
  id: string;
  label: string;
  formattedValue: string;
  isTotal: boolean;
  tone: ChartTone;
  color: string;
  start: number;
  end: number;
  delta: number;
  cx: number;
  x: number;
  width: number;
  y: number;
  height: number;
  labelY: number;
}
export interface WaterfallLayoutResult {
  width: number;
  height: number;
  pad: { top: number; right: number; bottom: number; left: number };
  zeroY: number;
  yTicks: Array<{ value: number; y: number }>;
  bars: WaterfallBarComputed[];
  connectors: Array<{ x1: number; x2: number; y: number }>;
}
export function computeWaterfallLayout(
  steps?: ReadonlyArray<WaterfallStepInput>,
  options?: {
    width?: number;
    height?: number;
    pad?: Partial<{ top: number; right: number; bottom: number; left: number }>;
    yTickCount?: number;
  },
): WaterfallLayoutResult;

export type BottomNavKineticVariantId =
  | "expand-pill"
  | "notch-island"
  | "elastic-line"
  | "frosted-lens"
  | "flip-tile"
  | "orbit-center"
  | "drawer-bookmark"
  | "spotlight"
  | "split-island"
  | "ink-metaball";

export interface BottomNavKineticVariantMeta {
  readonly id: BottomNavKineticVariantId;
  readonly index: string;
  readonly name: string;
  readonly english: string;
  readonly summary: string;
}

export const BOTTOM_NAV_KINETIC_VARIANTS: ReadonlyArray<BottomNavKineticVariantMeta>;
export function isKineticBottomNavVariant(variant?: string): variant is BottomNavKineticVariantId;
export function inferBottomNavIconName(
  item: { id?: string; label?: string; icon?: unknown },
  index?: number,
): string;
export function computeBottomNavOrbitSlot(
  index: number,
  activeIndex: number,
  count: number,
): { slot: number; dist: number; centerSlot: number };

export interface OpticalPointerGlowOptions {
  selector?: string;
  xVar?: string;
  yVar?: string;
  scrollAttr?: string;
  dampRate?: number;
  settleEpsilon?: number;
  resnapIdleMs?: number;
  maxDepth?: number;
  target?: EventTarget;
}

export function mountOpticalPointerGlow(
  options?: OpticalPointerGlowOptions,
): () => void;

export interface SplitArcItemInput {
  id?: string;
  label: string;
  value: number;
  max?: number;
  displayValue?: string;
  meta?: string;
  tone?: "auto" | ChartTone;
  color?: string;
}

export interface SplitArcComputed {
  id: string;
  index: number;
  label: string;
  value: number;
  max: number;
  ratio: number;
  pct: number;
  displayValue: string;
  meta: string;
  tone: string;
  color: string;
  startDeg: number;
  endDeg: number;
  spanDeg: number;
  arcLength: number;
  dashArray: string;
  dashOffset: number;
  hasFill: boolean;
  trackPath: string;
}

export interface SplitArcLayoutResult {
  viewBox: string;
  cx: number;
  cy: number;
  radius: number;
  innerRadius: number;
  arcs: SplitArcComputed[];
}

export function computeSplitArcLayout(
  items?: ReadonlyArray<SplitArcItemInput>,
  options?: {
    radius?: number;
    innerRadius?: number;
    gapDeg?: number;
    thresholdMode?: "remaining" | "usage";
  },
): SplitArcLayoutResult;

export interface CalendarMonthGridCell {
  iso: string;
  year: number;
  month: number;
  day: number;
  outside: boolean;
}

export interface CalendarMonthGridResult {
  year: number;
  month: number;
  rows: number;
  cells: CalendarMonthGridCell[];
}

export function formatCalendarMonthTitle(
  year: number,
  month: number,
  locale?: "zh" | "en",
): string;

export function getCalendarWeekdays(
  locale?: "zh" | "en",
  weekStartsOn?: 0 | 1,
): string[];

export function computeCalendarMonthGrid(
  year: number,
  month: number,
  options?: { weekStartsOn?: 0 | 1; fixedWeeks?: boolean },
): CalendarMonthGridResult;

export interface FunnelStageInput {
  id?: string;
  label: string;
  value: number;
  formattedValue?: string;
  hint?: string;
  tone?: ChartTone;
  color?: string;
}

export interface FunnelStageComputed {
  id: string;
  index: number;
  label: string;
  hint: string;
  value: number;
  formattedValue: string;
  widthRatio: number;
  nextWidthRatio: number;
  overallPct: number;
  stepPct: number;
  dropPct: number;
  color: string;
}

export interface FunnelLayoutResult {
  max: number;
  totalConversionPct: number;
  stages: FunnelStageComputed[];
}

export function computeFunnelLayout(
  stages?: ReadonlyArray<FunnelStageInput>,
  options?: {
    colorMode?: "monochrome" | "semantic";
    tone?: ChartTone;
    color?: string;
    minWidthRatio?: number;
  },
): FunnelLayoutResult;

export interface DotMatrixCell {
  col: number;
  row: number;
  cx: number;
  cy: number;
  on: boolean;
}

export interface DotMatrixLayoutResult {
  text: string;
  cols: number;
  rows: number;
  dotSize: number;
  radius: number;
  width: number;
  height: number;
  viewBox: string;
  cells: DotMatrixCell[];
}

export function computeDotMatrixLayout(
  value?: string | number,
  options?: { dotSize?: number; gap?: number; charGap?: number },
): DotMatrixLayoutResult;
