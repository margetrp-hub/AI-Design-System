export const QUIET_LUXURY_PALETTES = Object.freeze([
  Object.freeze({
    id: 'cashmere-sand',
    index: '01',
    name: 'Cashmere Sand',
    labelZh: '羊绒砂',
    surface: '#F6F1E9',
    soft: '#DFD1BF',
    accent: '#9D8C7A',
    ink: '#2F2721',
    stops: Object.freeze(['#F6F1E9', '#DFD1BF', '#9D8C7A', '#2F2721']),
  }),
  Object.freeze({
    id: 'velvet-bordeaux',
    index: '02',
    name: 'Velvet Bordeaux',
    labelZh: '丝绒波尔多',
    surface: '#F6ECEE',
    soft: '#D5A7B1',
    accent: '#7E3546',
    ink: '#2A0E16',
    stops: Object.freeze(['#F6ECEE', '#D5A7B1', '#7E3546', '#2A0E16']),
  }),
  Object.freeze({
    id: 'nordic-fjord',
    index: '03',
    name: 'Nordic Fjord',
    labelZh: '北欧峡湾',
    surface: '#EDF3F7',
    soft: '#A3BED0',
    accent: '#3A617E',
    ink: '#0F1F2E',
    stops: Object.freeze(['#EDF3F7', '#A3BED0', '#3A617E', '#0F1F2E']),
  }),
  Object.freeze({
    id: 'smoked-iris',
    index: '04',
    name: 'Smoked Iris',
    labelZh: '烟熏鸢尾',
    surface: '#F2EEF6',
    soft: '#C3BCD6',
    accent: '#6D607E',
    ink: '#22192B',
    stops: Object.freeze(['#F2EEF6', '#C3BCD6', '#6D607E', '#22192B']),
  }),
  Object.freeze({
    id: 'amber-dusk',
    index: '05',
    name: 'Amber Dusk',
    labelZh: '琥珀暮色',
    surface: '#FAF2E2',
    soft: '#E4BE82',
    accent: '#A66332',
    ink: '#2C170C',
    stops: Object.freeze(['#FAF2E2', '#E4BE82', '#A66332', '#2C170C']),
  }),
  Object.freeze({
    id: 'champagne-slate',
    index: '06',
    name: 'Champagne Slate',
    labelZh: '香槟石板',
    surface: '#F9F5EB',
    soft: '#E2D4B7',
    accent: '#8B8780',
    ink: '#242321',
    stops: Object.freeze(['#F9F5EB', '#E2D4B7', '#8B8780', '#242321']),
  }),
  Object.freeze({
    id: 'venetian-clay',
    index: '07',
    name: 'Venetian Clay',
    labelZh: '威尼斯陶土',
    surface: '#F8ECE4',
    soft: '#DFB39E',
    accent: '#AB684B',
    ink: '#3B1E18',
    stops: Object.freeze(['#F8ECE4', '#DFB39E', '#AB684B', '#3B1E18']),
  }),
  Object.freeze({
    id: 'silver-noir',
    index: '08',
    name: 'Silver Noir',
    labelZh: '银灰曜墨',
    surface: '#F6F5F3',
    soft: '#C4C5C1',
    accent: '#5A5C60',
    ink: '#131415',
    stops: Object.freeze(['#F6F5F3', '#C4C5C1', '#5A5C60', '#131415']),
  }),
  Object.freeze({
    id: 'obsidian-pine',
    index: '09',
    name: 'Obsidian Pine',
    labelZh: '曜石青松',
    surface: '#E8EFEA',
    soft: '#8FA89B',
    accent: '#1E4D45',
    ink: '#0B1F1C',
    stops: Object.freeze(['#E8EFEA', '#8FA89B', '#1E4D45', '#0B1F1C']),
  }),
  Object.freeze({
    id: 'kyoto-matcha',
    index: '10',
    name: 'Kyoto Matcha',
    labelZh: '京都抹茶',
    surface: '#F6F3E8',
    soft: '#C9CFAF',
    accent: '#6B734A',
    ink: '#252A1B',
    stops: Object.freeze(['#F6F3E8', '#C9CFAF', '#6B734A', '#252A1B']),
  }),
])

export const QUIET_LUXURY_PALETTE_MAP = Object.freeze(
  Object.fromEntries(QUIET_LUXURY_PALETTES.map((p) => [p.id, p])),
)

export function getQuietLuxuryPalette(id = 'cashmere-sand') {
  const palette = QUIET_LUXURY_PALETTE_MAP[id]
  if (!palette) throw new TypeError(`Unknown Quiet Luxury palette: ${id}`)
  return palette
}

export function buildQuietLuxuryGradient(
  id = 'cashmere-sand',
  { angle = 135, variant = 'full' } = {},
) {
  const p = getQuietLuxuryPalette(id)
  const deg = Number.isFinite(angle) ? Math.round(angle) : 135
  if (variant === 'light') {
    return `linear-gradient(${deg}deg, ${p.surface} 0%, ${p.soft} 100%)`
  }
  if (variant === 'dark') {
    return `linear-gradient(${deg}deg, ${p.accent} 0%, ${p.ink} 100%)`
  }
  return `linear-gradient(${deg}deg, ${p.surface} 0%, ${p.soft} 34%, ${p.accent} 70%, ${p.ink} 100%)`
}

export function toQuietLuxuryCssVars(id = 'cashmere-sand', options = {}) {
  const p = getQuietLuxuryPalette(id)
  return {
    '--ui-ql-surface': p.surface,
    '--ui-ql-soft': p.soft,
    '--ui-ql-accent': p.accent,
    '--ui-ql-ink': p.ink,
    '--ui-ql-gradient': buildQuietLuxuryGradient(id, options),
  }
}
