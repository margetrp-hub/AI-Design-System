export type UiLocale = "zh-CN" | "en-US" | "ja-JP" | "ar-SA";
export type TextDirection = "ltr" | "rtl";

export interface LocaleOption {
  readonly code: UiLocale;
  readonly label: string;
  readonly nativeLabel: string;
  readonly shortLabel: string;
  readonly dir: TextDirection;
}

export interface UiMessageBundle {
  readonly common: {
    readonly close: string;
    readonly cancel: string;
    readonly confirm: string;
    readonly reset: string;
    readonly details: string;
    readonly collapse: string;
    readonly all: string;
  };
  readonly locale: {
    readonly switcherLabel: string;
    readonly zhCN: string;
    readonly enUS: string;
    readonly jaJP: string;
    readonly arSA: string;
  };
  readonly presence: {
    readonly idle: string;
    readonly connecting: string;
    readonly listening: string;
    readonly thinking: string;
    readonly speaking: string;
    readonly disconnected: string;
  };
  readonly taskLifecycle: {
    readonly ready: string;
    readonly queued: string;
    readonly running: string;
    readonly succeeded: string;
    readonly failed: string;
    readonly unknown: string;
    readonly manual: string;
    readonly interrupted: string;
  };
  readonly canvas: {
    readonly toolbarLabel: string;
    readonly modeGroupLabel: string;
    readonly selectMode: string;
    readonly panMode: string;
    readonly zoomGroupLabel: string;
    readonly zoomOut: string;
    readonly zoomReset: string;
    readonly zoomIn: string;
    readonly fitView: string;
    readonly fitLabel: string;
  };
  readonly voice: {
    readonly pickerLabel: string;
    readonly localeFilterLabel: string;
    readonly allLocales: string;
    readonly emptyVoices: string;
    readonly preview: string;
    readonly stopPreview: string;
    readonly previewing: string;
    readonly selected: string;
    readonly sampleLabel: string;
    readonly callBarLabel: string;
    readonly muteMic: string;
    readonly unmuteMic: string;
    readonly muteSpeaker: string;
    readonly unmuteSpeaker: string;
    readonly rateLabel: string;
    readonly endCall: string;
  };
  readonly appearance: {
    readonly title: string;
    readonly triggerLabel: string;
    readonly tabsAriaLabel: string;
    readonly tabTheme: string;
    readonly tabStyle: string;
    readonly tabTypography: string;
    readonly modeLabel: string;
    readonly modeGroupLabel: string;
    readonly modeLight: string;
    readonly modeDark: string;
    readonly modeSystem: string;
    readonly modeLockedDefault: string;
    readonly bundlesLabel: string;
    readonly bundlesMeta: string;
    readonly moreBundlesLabel: string;
    readonly lessBundlesLabel: string;
    readonly palettesLabel: string;
    readonly designsLabel: string;
    readonly decorationsLabel: string;
    readonly densitiesLabel: string;
    readonly densityCompactFallback: string;
    readonly densityComfortableFallback: string;
    readonly fontSizeLabel: string;
    readonly fontSizeReset: string;
    readonly fontSizeDecrease: string;
    readonly fontSizeIncrease: string;
    readonly fontSizeSliderLabel: string;
    readonly fontSizePreviewTitle: string;
    readonly fontsLabel: string;
    readonly fontDemoText: string;
    readonly resetLabel: string;
    readonly shortLight: string;
    readonly shortDark: string;
    readonly shortSystem: string;
    readonly glassControlsLabel: string;
    readonly glassVariantLabel: string;
    readonly glassClear: string;
    readonly glassRegular: string;
    readonly glassTinted: string;
    readonly glassTransparencyLabel: string;
    readonly sidebarVariantLabel: string;
    readonly ambientLightLabel: string;
    readonly ambientOff: string;
    readonly ambientSoft: string;
  };
}

export type PartialUiMessages = {
  [K in keyof UiMessageBundle]?: Partial<UiMessageBundle[K]>;
};

export const DEFAULT_LOCALE: UiLocale;
export const SUPPORTED_LOCALES: ReadonlyArray<LocaleOption>;
export const UI_MESSAGES: Readonly<Record<UiLocale, UiMessageBundle>>;

export function normalizeLocale(input?: string): UiLocale;
export function getLocaleDirection(locale?: string): TextDirection;
export function getUiMessages(
  locale?: string,
  overrides?: PartialUiMessages,
): UiMessageBundle;
export function t(
  locale?: string,
  key?: string,
  params?: Record<string, string | number>,
  overrides?: PartialUiMessages,
): string;
