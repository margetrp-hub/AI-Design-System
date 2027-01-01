import { definitions } from './definitions.js'
export {
  QUIET_LUXURY_PALETTES,
  QUIET_LUXURY_PALETTE_MAP,
  getQuietLuxuryPalette,
  buildQuietLuxuryGradient,
  toQuietLuxuryCssVars,
} from './quiet-luxury.js'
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
} from './desktop-shell.js'
export {
  THEME_EDITOR_DEFAULTS,
  THEME_EDITOR_PRESETS,
} from './appearance-presets.js'
export const colorRecipes = definitions.colorRecipes
export const BREAKPOINTS = Object.freeze(
  Object.fromEntries(
    Object.entries(definitions.breakpoints ?? {}).map(([k, v]) => [k, parseFloat(v)]),
  ),
)
export const CONTAINERS = Object.freeze({ ...(definitions.containers ?? {}) })

const buildCategoryMap = (mode) =>
  Object.freeze(
    Object.fromEntries(
      Object.entries(definitions.categories).flatMap(([name, modes]) =>
        Object.entries(modes[mode]).map(([role, value]) => [
          `category-${name}-${role}`,
          value,
        ]),
      ),
    ),
  )

const categoryTokens = Object.freeze({
  light: buildCategoryMap('light'),
  dark: buildCategoryMap('dark'),
})

const CATEGORY_COLOR_KEYS = Object.freeze(Object.keys(categoryTokens.light))
const BASE_NATIVE_COLOR_KEYS = Object.freeze([
  'canvas',
  'surface',
  'raised',
  'soft',
  'text',
  'muted',
  'border',
  'input-border',
  'accent',
  'on-accent',
  'accent-soft',
  'info',
  'info-soft',
  'success',
  'success-soft',
  'warning',
  'warning-soft',
  'danger',
  'danger-soft',
  'backdrop',
  ...CATEGORY_COLOR_KEYS,
])

function parseHexLuminance(hex) {
  if (typeof hex !== 'string') throw new TypeError('Invalid hex color')
  const raw = hex.trim().replace(/^#/, '')
  let r, g, b
  if (raw.length === 3 || raw.length === 4) {
    r = parseInt(raw[0] + raw[0], 16)
    g = parseInt(raw[1] + raw[1], 16)
    b = parseInt(raw[2] + raw[2], 16)
  } else if (raw.length === 6 || raw.length === 8) {
    r = parseInt(raw.slice(0, 2), 16)
    g = parseInt(raw.slice(2, 4), 16)
    b = parseInt(raw.slice(4, 6), 16)
  } else {
    throw new TypeError(`Invalid hex color: ${hex}`)
  }
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
    throw new TypeError(`Invalid hex color: ${hex}`)
  }
  const lin = (v) => {
    const s = v / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return lin(r) * 0.2126 + lin(g) * 0.7152 + lin(b) * 0.0722
}

export function getContrastRatio(hexA, hexB) {
  const lumA = parseHexLuminance(hexA)
  const lumB = parseHexLuminance(hexB)
  const lighter = Math.max(lumA, lumB)
  const darker = Math.min(lumA, lumB)
  return (lighter + 0.05) / (darker + 0.05)
}

export function resolveTokens({
  skin = 'console',
  mode = 'light',
  density = 'comfortable',
  palette = 'default',
  design,
  font,
  headingFont,
  motion,
} = {}) {
  if (!Object.hasOwn(definitions.skins, skin)) throw new TypeError('Unknown UI skin')
  if (!['light', 'dark'].includes(mode) || !['comfortable', 'compact'].includes(density)) {
    throw new TypeError('Unknown UI mode or density')
  }
  const family = definitions.skins[skin]
  if (!Object.hasOwn(definitions.palettes, palette)) throw new TypeError('Unknown UI palette')
  const colors = definitions.palettes[palette]
  for (const [key, value] of [
    ['designs', design],
    ['fonts', font],
    ['fonts', headingFont],
    ['motions', motion],
  ]) {
    if (value !== undefined && !Object.hasOwn(definitions[key], value)) {
      throw new TypeError(`Unknown UI ${key}`)
    }
  }
  return {
    ...definitions.base,
    ...(mode === 'dark' ? definitions.dark : {}),
    ...family.base,
    ...(mode === 'dark' ? family.dark : {}),
    ...(density === 'compact' ? definitions.compact : {}),
    ...colors.base,
    ...(mode === 'dark' ? colors.dark : {}),
    ...categoryTokens[mode],
    ...definitions.designs[design],
    ...(mode === 'dark' && design ? definitions.designsDark?.[design] : {}),
    ...(font ? { 'font-sans': definitions.fonts[font].family } : {}),
    ...(headingFont ? { 'font-heading': definitions.fonts[headingFont].family } : {}),
    ...definitions.motions[motion],
  }
}

export function toCssVars(options = {}) {
  const resolved = resolveTokens(options)
  const vars = {}
  for (const [key, value] of Object.entries(resolved)) {
    vars[`--ui-${key}`] = String(value)
  }
  return vars
}

export function resolveSystemThemePair({
  systemDark = false,
  followSystem = true,
  mode = 'light',
  lightPreset = {},
  darkPreset = {},
} = {}) {
  const safeMode = mode === 'dark' ? 'dark' : 'light'
  const resolvedMode = followSystem ? (systemDark ? 'dark' : 'light') : safeMode
  const activePreset = resolvedMode === 'dark' ? darkPreset : lightPreset
  const preset = activePreset && typeof activePreset === 'object' ? { ...activePreset } : {}
  const tokenOptions = { ...preset, mode: resolvedMode }
  return {
    mode: resolvedMode,
    followSystem: Boolean(followSystem),
    preset,
    tokenOptions,
  }
}

export function getNativeTokens(options = {}) {
  const t = resolveTokens(options)
  const scale = Math.max(0.8, Math.min(1.25, Number.isFinite(options.scale) ? options.scale : 1))
  const colors = {}
  for (const key of BASE_NATIVE_COLOR_KEYS) colors[key] = t[key]
  return {
    colors,
    radii: {
      control: parseFloat(t.radius),
      panel: parseFloat(t['panel-radius']),
      inner: Math.max(0, parseFloat(t['panel-radius']) - parseFloat(t.inset)),
    },
    spacing: [1, 2, 3, 4, 5, 6, 8, 10].map((step) => parseFloat(t[`space-${step}`])),
    iconSizes: {
      sm: parseFloat(t['icon-sm']),
      md: parseFloat(t['icon-md']),
      lg: parseFloat(t['icon-lg']),
      xl: parseFloat(t['icon-xl']),
    },
    typography: {
      body: parseFloat(t['font-base']) * scale,
      caption: parseFloat(t['font-caption']) * scale,
      title: parseFloat(t['font-title']) * scale,
    },
    sizes: {
      controlMinHeight: Math.max(44, parseFloat(t.control)),
      rowMinHeight: Math.max(44, parseFloat(t.row)),
      inset: parseFloat(t.inset),
    },
    motionMs: {
      fast: options.reducedMotion ? 0 : parseFloat(t.fast),
      normal: options.reducedMotion ? 0 : parseFloat(t.normal),
      enter: options.reducedMotion ? 0 : parseFloat(t.enter),
    },
  }
}

export function getChartPalette(options = {}) {
  const t = resolveTokens(options)
  const preset = options.preset || 'editorial'
  const editorial = [
    t.text,
    t.accent,
    t.muted,
    t['category-teal-solid'],
    t['category-amber-solid'],
    t['category-rose-solid'],
  ]
  const classic = [
    t['category-blue-solid'],
    t['category-teal-solid'],
    t['category-violet-solid'],
    t['category-amber-solid'],
    t['category-rose-solid'],
    t['category-lime-solid'],
  ]
  const semantic = [
    t.success,
    t.warning,
    t.danger,
    t.accent,
    t.muted,
    t.text,
  ]
  const monochrome = [
    t.text,
    t.muted,
    t.accent,
    t['category-teal-solid'],
    t.border,
    t['category-amber-solid'],
  ]
  const series =
    preset === 'classic'
      ? classic
      : preset === 'semantic'
        ? semantic
        : preset === 'monochrome'
          ? monochrome
          : editorial
  return {
    preset,
    series,
    editorial,
    grid: t.border,
    axis: t.muted,
    tooltipBg: t.raised,
    tooltipText: t.text,
    tooltipBorder: t.border,
    accent: t.accent,
    positive: t.success,
    warning: t.warning,
    negative: t.danger,
  }
}

export function resolveViewportProfile(width = 1280) {
  const w = Number.isFinite(width) && width > 0 ? Math.round(width) : 1280
  if (w < 480) {
    return {
      tier: 'xs',
      width: w,
      columns: 1,
      density: 'compact',
      gutter: '16px',
      gap: '12px',
      maxContainer: '100%',
      sidebarMode: 'drawer',
      toolbarMode: 'stacked',
    }
  }
  if (w < 768) {
    return {
      tier: 'sm',
      width: w,
      columns: 1,
      density: 'compact',
      gutter: '20px',
      gap: '16px',
      maxContainer: definitions.breakpoints?.sm ?? '640px',
      sidebarMode: 'drawer',
      toolbarMode: 'wrapped',
    }
  }
  if (w < 1024) {
    return {
      tier: 'md',
      width: w,
      columns: 2,
      density: 'comfortable',
      gutter: '24px',
      gap: '20px',
      maxContainer: definitions.breakpoints?.md ?? '768px',
      sidebarMode: 'collapsible',
      toolbarMode: 'wrapped',
    }
  }
  if (w < 1440) {
    return {
      tier: 'lg',
      width: w,
      columns: 3,
      density: 'comfortable',
      gutter: '32px',
      gap: '24px',
      maxContainer: definitions.breakpoints?.xl ?? '1280px',
      sidebarMode: 'docked',
      toolbarMode: 'inline',
    }
  }
  return {
    tier: 'xl',
    width: w,
    columns: 4,
    density: 'comfortable',
    gutter: '40px',
    gap: '32px',
    maxContainer: definitions.base['container-max'] ?? '1360px',
    sidebarMode: 'docked',
    toolbarMode: 'inline',
  }
}
