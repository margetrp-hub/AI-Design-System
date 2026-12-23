export const DESKTOP_LAYOUT_MODES = Object.freeze([
  'islands',
  'classic',
  'inverted',
])

export const DESKTOP_MOTION_MODES = Object.freeze([
  'system',
  'full',
  'reduced',
])

export const DESKTOP_SURFACE_TONES = Object.freeze([
  'cool-neutral',
  'warm-paper',
])

export const DESKTOP_AUTONOMY_MODES = Object.freeze([
  Object.freeze({
    id: 'approve',
    label: '审批',
    description: '高风险动作逐项确认',
  }),
  Object.freeze({
    id: 'auto',
    label: '自动',
    description: '常规步骤自动推进',
  }),
  Object.freeze({
    id: 'solo',
    label: '专注',
    description: '连续静默执行任务',
  }),
])

export const DESKTOP_DENSITY_SPEC = Object.freeze({
  chromeFontSize: 13,
  metaFontSize: 11.5,
  proseFontSize: 14,
  rowHeight: 34,
  railWidth: 48,
  sidebarWidth: 224,
  islandRadius: 10,
  islandGutter: 6,
  focusBarWidth: 2,
  commandWidth: 440,
  commandTopVh: 11,
})

export const DESKTOP_SURFACE_LADDERS = Object.freeze({
  'cool-neutral': Object.freeze({
    light: Object.freeze({
      shell: '#EFF1F5',
      island: '#FCFCFD',
      subtle: '#F4F6F9',
      raised: '#FFFFFF',
      hairline: 'rgba(15, 23, 42, 0.085)',
      hairlineStrong: 'rgba(15, 23, 42, 0.14)',
      text: '#14161A',
      muted: '#5D6472',
      ctaBg: '#18191E',
      ctaFg: '#F8F9FB',
      focusBar: '#1E6053',
      hostHex: '#EFF1F5',
      borderHex: '#D8DDE6',
      hostRgb: Object.freeze({ r: 239, g: 241, b: 245 }),
    }),
    dark: Object.freeze({
      shell: '#111317',
      island: '#171A20',
      subtle: '#1E222A',
      raised: '#232832',
      hairline: 'rgba(255, 255, 255, 0.085)',
      hairlineStrong: 'rgba(255, 255, 255, 0.15)',
      text: '#ECEFF4',
      muted: '#949DAB',
      ctaBg: '#ECEFF4',
      ctaFg: '#14161A',
      focusBar: '#3AB89C',
      hostHex: '#111317',
      borderHex: '#282E38',
      hostRgb: Object.freeze({ r: 17, g: 19, b: 23 }),
    }),
  }),
  'warm-paper': Object.freeze({
    light: Object.freeze({
      shell: '#F3EFE9',
      island: '#FDFBF8',
      subtle: '#F6F2EC',
      raised: '#FFFFFF',
      hairline: 'rgba(42, 34, 26, 0.09)',
      hairlineStrong: 'rgba(42, 34, 26, 0.15)',
      text: '#1D1915',
      muted: '#665D53',
      ctaBg: '#1E1B18',
      ctaFg: '#FAF8F4',
      focusBar: '#B83828',
      hostHex: '#F3EFE9',
      borderHex: '#DDD5CA',
      hostRgb: Object.freeze({ r: 243, g: 239, b: 233 }),
    }),
    dark: Object.freeze({
      shell: '#141210',
      island: '#1B1815',
      subtle: '#231F1B',
      raised: '#29241F',
      hairline: 'rgba(255, 245, 232, 0.09)',
      hairlineStrong: 'rgba(255, 245, 232, 0.16)',
      text: '#F2ECE4',
      muted: '#A3988C',
      ctaBg: '#F2ECE4',
      ctaFg: '#1A1613',
      focusBar: '#E06B58',
      hostHex: '#141210',
      borderHex: '#302A24',
      hostRgb: Object.freeze({ r: 20, g: 18, b: 16 }),
    }),
  }),
})

export function resolveDesktopSurfaceLadder(mode = 'light', surface = 'cool-neutral') {
  const safeMode = mode === 'dark' ? 'dark' : 'light'
  const family = DESKTOP_SURFACE_LADDERS[surface]
  if (!family) {
    throw new TypeError(`Unknown desktop surface tone: ${surface}`)
  }
  return family[safeMode]
}

export function resolveDesktopHostBackground(mode = 'light', surface = 'cool-neutral') {
  const safeMode = mode === 'dark' ? 'dark' : 'light'
  const ladder = resolveDesktopSurfaceLadder(safeMode, surface)
  return {
    r: ladder.hostRgb.r,
    g: ladder.hostRgb.g,
    b: ladder.hostRgb.b,
    a: 255,
    hex: ladder.hostHex,
    borderHex: ladder.borderHex,
    isDark: safeMode === 'dark',
  }
}

export function toDesktopShellCssVars({
  mode = 'light',
  surface = 'cool-neutral',
  layout = 'islands',
} = {}) {
  const ladder = resolveDesktopSurfaceLadder(mode, surface)
  const isClassic = layout === 'classic'
  return {
    '--ui-desk-shell': ladder.shell,
    '--ui-desk-island': ladder.island,
    '--ui-desk-subtle': ladder.subtle,
    '--ui-desk-raised': ladder.raised,
    '--ui-desk-hairline': ladder.hairline,
    '--ui-desk-hairline-strong': ladder.hairlineStrong,
    '--ui-desk-text': ladder.text,
    '--ui-desk-muted': ladder.muted,
    '--ui-desk-cta-bg': ladder.ctaBg,
    '--ui-desk-cta-fg': ladder.ctaFg,
    '--ui-desk-focus-bar': ladder.focusBar,
    '--ui-desk-gutter': isClassic ? '0px' : `${DESKTOP_DENSITY_SPEC.islandGutter}px`,
    '--ui-desk-radius': isClassic ? '0px' : `${DESKTOP_DENSITY_SPEC.islandRadius}px`,
    '--ui-desk-row-h': `${DESKTOP_DENSITY_SPEC.rowHeight}px`,
  }
}

export function applyDesktopShellPreferences({
  root,
  layout,
  motion,
  surface,
} = {}) {
  const target =
    root ??
    (typeof document !== 'undefined' ? document.documentElement : null)
  if (!target || typeof target.setAttribute !== 'function') {
    return {
      layout: DESKTOP_LAYOUT_MODES.includes(layout) ? layout : 'islands',
      motion: DESKTOP_MOTION_MODES.includes(motion) ? motion : 'system',
      surface: DESKTOP_SURFACE_TONES.includes(surface) ? surface : 'cool-neutral',
    }
  }
  const safeLayout = DESKTOP_LAYOUT_MODES.includes(layout) ? layout : 'islands'
  const safeMotion = DESKTOP_MOTION_MODES.includes(motion) ? motion : 'system'
  const safeSurface = DESKTOP_SURFACE_TONES.includes(surface)
    ? surface
    : 'cool-neutral'
  target.setAttribute('data-ui-desktop-layout', safeLayout)
  target.setAttribute('data-ui-motion', safeMotion)
  target.setAttribute('data-ui-desktop-surface', safeSurface)
  return {
    layout: safeLayout,
    motion: safeMotion,
    surface: safeSurface,
  }
}

function isEditableElement(node) {
  if (!node || typeof node !== 'object') return false
  const el =
    node.nodeType === 1
      ? node
      : node.parentElement ?? null
  if (!el) return false
  if (el.isContentEditable) return true
  const tag = typeof el.tagName === 'string' ? el.tagName.toUpperCase() : ''
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true
  if (typeof el.closest === 'function') {
    return Boolean(
      el.closest('input, textarea, select, [contenteditable="true"], [data-ui-allow-context="true"]'),
    )
  }
  return false
}

export function installDesktopNativeGuards(
  target = typeof window !== 'undefined' ? window : null,
  {
    blockContextMenu = true,
    blockReload = true,
    blockZoomWheel = true,
  } = {},
) {
  if (!target || typeof target.addEventListener !== 'function') {
    return () => {}
  }

  const onContextMenu = (event) => {
    if (!blockContextMenu) return
    if (isEditableElement(event.target)) return
    event.preventDefault?.()
  }

  const onKeyDown = (event) => {
    if (!blockReload) return
    const key = typeof event.key === 'string' ? event.key.toLowerCase() : ''
    const isReload =
      key === 'f5' ||
      ((event.ctrlKey || event.metaKey) && !event.altKey && key === 'r')
    if (isReload) {
      event.preventDefault?.()
    }
  }

  const onWheel = (event) => {
    if (!blockZoomWheel) return
    if (event.ctrlKey || event.metaKey) {
      event.preventDefault?.()
    }
  }

  target.addEventListener('contextmenu', onContextMenu)
  target.addEventListener('keydown', onKeyDown)
  target.addEventListener('wheel', onWheel, { passive: false })

  return () => {
    target.removeEventListener('contextmenu', onContextMenu)
    target.removeEventListener('keydown', onKeyDown)
    target.removeEventListener('wheel', onWheel)
  }
}
