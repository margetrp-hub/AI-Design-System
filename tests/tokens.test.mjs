import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { resolveTokens, getNativeTokens, getChartPalette, getContrastRatio, toCssVars, resolveSystemThemePair, BREAKPOINTS, CONTAINERS, resolveViewportProfile } from '../packages/tokens/runtime.js'
import { definitions } from '../packages/tokens/definitions.js'
import * as appearancePresets from '../packages/tokens/appearance-presets.js'
import * as sharedTableModel from '../packages/tokens/table-model.js'
import * as i18n from '../packages/tokens/i18n.js'
const contrast = getContrastRatio
test('every skin, palette and appearance retains readable text and controls',()=>{
  for(const skin of Object.keys(definitions.skins)) for(const palette of Object.keys(definitions.palettes)) for(const mode of ['light','dark']) {
    const t=resolveTokens({skin,mode,palette})
    for(const surface of ['canvas','surface','soft','raised']) for(const text of ['text','muted']) assert.ok(contrast(t[text],t[surface])>=4.5,`${skin}/${mode} ${text}/${surface}`)
    assert.ok(contrast(t.accent,t['on-accent'])>=4.5,`${skin}/${mode} primary`)
    for(const state of ['info','success','warning','danger']) assert.ok(contrast(t[state],t[state+'-soft'])>=4.5,`${skin}/${mode} ${state}`)
    assert.ok(contrast(t['input-border'],t.surface)>=3,`${skin}/${mode} input boundary`)
  }
})

test('category text and progress retain contrast in every theme without changing semantic status colors',()=>{
  for(const skin of Object.keys(definitions.skins)) for(const palette of Object.keys(definitions.palettes)) for(const mode of ['light','dark']) {
    const t=resolveTokens({skin,mode,palette})
    for(const name of Object.keys(definitions.categories)) {
      const category=definitions.categories[name][mode]
      assert.equal(t[`category-${name}-ink`],category.ink)
      for(const bg of [category.soft,t.canvas,t.surface,t.soft,t.raised]) assert.ok(contrast(category.ink,bg)>=4.5,`${skin}/${palette}/${mode}/${name} text`)
      assert.ok(contrast(category.solid,category.soft)>=3,`${mode}/${name} progress`)
      assert.equal(getNativeTokens({skin,mode,palette}).colors[`category-${name}-ink`],category.ink)
    }
    assert.equal(t.danger,mode==='dark'?definitions.dark.danger:definitions.base.danger)
  }
})
test('native mapping stays numeric, touch sized, scales type without shrinking layout and reduces motion',()=>{
  const base=getNativeTokens({skin:'workspace',mode:'dark',density:'compact'})
  const scaled=getNativeTokens({skin:'workspace',mode:'dark',density:'compact',scale:1.2,reducedMotion:true})
  const compactScaled=getNativeTokens({skin:'workspace',mode:'dark',density:'compact',scale:0.8125})
  assert.equal(base.sizes.controlMinHeight,44);assert.equal(base.typography.body,15);assert.equal(scaled.typography.body,18)
  assert.equal(compactScaled.typography.body,12.1875);assert.deepEqual(base.sizes,compactScaled.sizes)
  assert.deepEqual(base.sizes,scaled.sizes);assert.deepEqual(scaled.motionMs,{fast:0,normal:0,enter:0})
  assert.equal(scaled.colors.accent,resolveTokens({skin:'workspace',mode:'dark'}).accent)
  assert.equal('shadow' in scaled,false);assert.throws(()=>resolveTokens({skin:'unknown'}))
})

test('visual languages, fonts and motion resolve independently of palette and retain native geometry',()=>{
 const base=resolveTokens({palette:'jade'})
 for(const design of Object.keys(definitions.designs)){
  const t=resolveTokens({palette:'jade',design,font:'wenkai',headingFont:'fraunces',motion:'none'})
  assert.equal(t.accent,base.accent);assert.equal(t.danger,base.danger)
  assert.equal(t['font-sans'],definitions.fonts.wenkai.family);assert.equal(t.fast,'0ms')
  assert.equal(getNativeTokens({design}).radii.panel,parseFloat(t['panel-radius']))
 }
 assert.throws(()=>resolveTokens({design:'imaginary'}));assert.throws(()=>resolveTokens({font:'uninstalled'}))
})

test('concentric radius, icon container steps, spacing grid and motion easing curves resolve cleanly',()=>{
  for(const design of Object.keys(definitions.designs)){
    const n=getNativeTokens({design})
    assert.equal(n.radii.inner,Math.max(0,n.radii.panel-n.sizes.inset),`${design} concentric inner radius`)
  }
  assert.equal(getNativeTokens({design:'carbon'}).radii.inner,0)
  assert.equal(getNativeTokens({design:'glass'}).radii.inner,6)
  const base=getNativeTokens()
  assert.deepEqual(base.iconSizes,{sm:16,md:24,lg:32,xl:40})
  assert.ok(base.spacing.every((step)=>step%4===0))
  assert.equal(resolveTokens({motion:'none'})['ease-spring'],'linear')
})

test('html.ui-theme preserves root rem while applying body and scoped font-size',()=>{
  const css=readFileSync(new URL('../packages/tokens/tokens.css',import.meta.url),'utf8')
  const baseBlock=css.match(/^\.ui-theme\s*\{[^}]*\}/m)?.[0] ?? ''
  assert.equal(baseBlock.includes('font-size:'),false,'.ui-theme root rule must not override html 1rem font-size')
  assert.match(css,/\.ui-theme:not\(:root\),\s*:where\(:root\.ui-theme\) body\s*\{\s*font-size:calc\(var\(--ui-font-base\)\*var\(--ui-font-scale\)\);\s*\}/)
})

test('v1.1.0 style modularity, Tier-1 per-language stylesheets, chart palette, v1.1 Agent/business/empty styles exist', async () => {
  const coreCss = readFileSync(new URL('../packages/styles/core.css', import.meta.url), 'utf8')
  const aiCss = readFileSync(new URL('../packages/styles/ai.css', import.meta.url), 'utf8')
  const effectsCss = readFileSync(new URL('../packages/styles/effects.css', import.meta.url), 'utf8')
  const shaders = await import('../packages/effects/shaders.js')
  assert.match(coreCss, /text-wrap:\s*balance;/)
  assert.match(coreCss, /max-inline-size:\s*65ch;/)
  assert.match(coreCss, /\.ui-media-slot\s*\{/)
  assert.match(coreCss, /\.ui-cta-band\s*\{/)
  assert.match(coreCss, /\.ui-site-footer\s*\{/)
  assert.match(coreCss, /\.ui-stat-card\s*\{/)
  assert.match(coreCss, /\.ui-filter-bar\s*\{/)
  assert.match(coreCss, /\.ui-date-range\s*\{/)
  assert.match(coreCss, /\.ui-bottom-nav\s*\{/)
  assert.match(coreCss, /\.ui-chart-card\s*\{/)
  assert.match(coreCss, /\.ui-kv-editor\s*\{/)
  assert.match(coreCss, /\.ui-bulk-bar\s*\{/)
  assert.match(coreCss, /\.ui-empty-illustration\s*\{/)
  assert.match(aiCss, /\.ui-agent-shell\s*\{/)
  assert.match(aiCss, /\.ui-chat-message\s*\{/)
  assert.match(aiCss, /\.ui-thinking-block\s*\{/)
  assert.match(aiCss, /\.ui-approval-card\s*\{/)
  assert.match(aiCss, /\.ui-citation-list\s*\{/)
  assert.match(aiCss, /\.ui-code-block\s*\{/)
  assert.match(aiCss, /\.ui-slash-menu\s*\{/)
  assert.match(aiCss, /\.ui-agent-plan\s*\{/)
  assert.match(aiCss, /\.ui-msg-feedback\s*\{/)
  for (const lang of ['base', 'ios', 'material', 'glass', 'geist', 'carbon', 'atelier', 'astryx', 'brutal', 'nexus', 'bento', 'obsidian']) {
    const langCss = readFileSync(new URL(`../packages/styles/languages/${lang}.css`, import.meta.url), 'utf8')
    assert.ok(langCss.length > 100, `Expected non-empty languages/${lang}.css`)
  }
  const lightChart = getChartPalette({ design: 'geist', mode: 'light' })
  const darkChart = getChartPalette({ design: 'geist', mode: 'dark' })
  assert.equal(lightChart.preset, 'editorial')
  assert.equal(lightChart.series.length, 6)
  assert.equal(darkChart.series.length, 6)
  assert.notEqual(lightChart.tooltipBg, darkChart.tooltipBg)
  assert.equal(getChartPalette({ design: 'geist', mode: 'light', preset: 'classic' }).preset, 'classic')
  assert.equal(getChartPalette({ design: 'geist', mode: 'dark', preset: 'monochrome' }).series.length, 6)
  assert.match(effectsCss, /\.ui-backdrop\[data-kind="fluid"\]/)
  assert.match(effectsCss, /\.ui-backdrop\[data-kind="fluted-glass"\]/)
  assert.equal(typeof shaders.fluid, 'string')
  assert.equal(typeof shaders.flutedGlass, 'string')
  assert.ok(shaders.fluid.includes('uniform float progress;'))
  assert.ok(shaders.flutedGlass.includes('uniform float progress;'))
  assert.match(coreCss, /scrollbar-width:\s*thin;/)
  assert.match(coreCss, /scrollbar-color:\s*var\(--ui-scrollbar-thumb\)/)
  assert.match(coreCss, /prefers-contrast:\s*more/)
  assert.match(coreCss, /@supports \(-moz-appearance:\s*none\)/)
  assert.match(coreCss, /::-webkit-scrollbar-button/)
  assert.match(coreCss, /::-webkit-scrollbar-corner/)
  assert.match(coreCss, /:root\[data-ui-scrollbar-autohide="true"\]/)
  assert.doesNotMatch(aiCss, /scrollbar-color:/)
  assert.match(coreCss, /--ui-fade-start/)
  assert.match(coreCss, /\.ui-select\b/)
  assert.match(coreCss, /\.ui-tree-search\b/)
  assert.match(coreCss, /\.ui-table-scroll\b/)
  assert.match(coreCss, /\.ui-timeline-grid\b/)
  assert.match(coreCss, /\.ui-code-block-pre\b/)
  assert.match(coreCss, /\.ui-tabs-indicator\b/)
  assert.match(coreCss, /\[data-frosted="true"\]/)
  assert.match(coreCss, /blur\(var\(--ui-blur-md\)\)/)
  assert.match(coreCss, /\.ui-expandable-search\b/)
  assert.match(coreCss, /\.ui-focus-cards\b/)
  assert.match(coreCss, /\.ui-window-drag\b/)
  assert.match(coreCss, /\.ui-safe-bottom\b/)
  assert.match(coreCss, /\.ui-bounce-in\b/)
  const layeredCss = readFileSync(new URL('../packages/styles/layered.css', import.meta.url), 'utf8')
  assert.match(layeredCss, /@property\s+--ui-fade-start/)
  assert.match(layeredCss, /@property\s+--ui-fade-end/)
  assert.match(coreCss, /prefers-reduced-transparency:\s*reduce/)
  assert.match(coreCss, /\.ui-ap-body/)
  assert.match(coreCss, /\.ui-popover:has\(>\s*\.ui-ap-panel\)/)
  assert.match(coreCss, /select\.ui-input/)
  assert.match(coreCss, /\.ui-toast-progress\s*\{/)
  assert.match(coreCss, /@keyframes\s+ui-toast-countdown/)
  assert.match(coreCss, /\.ui-command-group-label\s*\{/)
  assert.match(coreCss, /\.ui-async-stage\s*\{/)
  assert.match(coreCss, /\.ui-empty-actions\s*\{/)
  assert.match(coreCss, /--ui-border-subtle:/)
  assert.match(coreCss, /--ui-border-strong:/)
  assert.match(coreCss, /--ui-control-track:/)
  assert.match(coreCss, /--ui-control-thumb-shadow:/)
  assert.match(coreCss, /--ui-ease-smooth:/)
  for (const step of ['xs','sm','md','lg','xl','control','field','inner','chip'])
    assert.match(coreCss, new RegExp(`--ui-radius-${step}:`), `radius ladder missing ${step}`)
  assert.match(coreCss, /\.ui-segmented-ctrl[\s\S]*?border:\s*0;/)
  assert.doesNotMatch(coreCss, /border-radius:\s*(?:5|8|10)px/)
  assert.match(coreCss, /@media\s*\(hover:\s*hover\)\s*and\s*\(pointer:\s*fine\)/)
  assert.match(coreCss, /:not\(\[aria-expanded="true"\]\)/)
  assert.match(coreCss, /\.ui-switch-track\s*\{[^}]*pointer-events:\s*none/)
  assert.ok(Buffer.byteLength(coreCss, 'utf8') <= 380928, `core.css exceeds 380928B: ${Buffer.byteLength(coreCss, 'utf8')}`)
  assert.match(effectsCss, /\.ui-orbit-track/)
})

test('W3C DTCG dtcg.tokens.json and dual-package metadata stay valid and symmetric', () => {
  const dtcg = JSON.parse(readFileSync(new URL('../packages/tokens/dtcg.tokens.json', import.meta.url), 'utf8'))
  const tokensPkg = JSON.parse(readFileSync(new URL('../packages/tokens/package.json', import.meta.url), 'utf8'))
  const uiPkg = JSON.parse(readFileSync(new URL('../packages/ui/package.json', import.meta.url), 'utf8'))
  const reactPkg = JSON.parse(readFileSync(new URL('../packages/react/package.json', import.meta.url), 'utf8'))
  const uiReadme = readFileSync(new URL('../packages/ui/README.md', import.meta.url), 'utf8')

  assert.equal(tokensPkg.exports['./dtcg.tokens.json'], './dtcg.tokens.json')
  assert.ok(tokensPkg.files.includes('dtcg.tokens.json'))

  assert.equal(dtcg.semantic.light.canvas.$type, 'color')
  assert.equal(dtcg.semantic.light.canvas.$value, definitions.base.canvas)
  assert.equal(dtcg.semantic.dark.canvas.$type, 'color')
  assert.equal(dtcg.semantic.dark.canvas.$value, definitions.dark.canvas)
  assert.equal(dtcg.palettes.iris.light.accent.$type, 'color')
  assert.equal(dtcg.palettes.iris.dark.accent.$value, definitions.palettes.iris.dark.accent)
  assert.equal(dtcg.categories.blue.light.ink.$type, 'color')
  assert.equal(dtcg.spacing['space-4'].$type, 'dimension')
  assert.equal(dtcg.spacing['space-4'].$value, '16px')
  assert.equal(dtcg.radii.designs.astryx['panel-radius'].$type, 'dimension')
  assert.equal(dtcg.radii.designs.astryx['heading-weight'].$type, 'fontWeight')
  assert.equal(typeof dtcg.radii.designs.astryx['heading-weight'].$value, 'number')
  assert.equal(dtcg.typography.scale.base.$type, 'dimension')
  assert.equal(dtcg.typography.families.geist.$type, 'fontFamily')
  assert.ok(Array.isArray(dtcg.typography.families.geist.$value))
  assert.equal(dtcg.motion.standard.fast.$type, 'duration')
  assert.equal(dtcg.motion.standard['ease-spring'].$type, 'cubicBezier')
  assert.equal(dtcg.motion.standard['ease-spring'].$value.length, 4)
  assert.ok(dtcg.motion.standard['ease-spring'].$value.every((n) => typeof n === 'number'))

  assert.ok(uiPkg.files.includes('README.md'))
  assert.ok(uiReadme.includes('@ai-design-system/ui'))
  assert.equal(typeof uiPkg.main, 'string')
  assert.equal(typeof uiPkg.types, 'string')
  assert.equal(reactPkg.main, './dist/index.js')
  assert.equal(reactPkg.types, './dist/index.d.ts')
})

test('vermilion palette, paper/brushed/halftone decorations, stamp feel and CJK serif tracking live in shared language base without duplicating across pure-delta slices', () => {
  assert.ok(definitions.palettes.vermilion)
  const dtcg = JSON.parse(readFileSync(new URL('../packages/tokens/dtcg.tokens.json', import.meta.url), 'utf8'))
  assert.equal(dtcg.palettes.vermilion.light.accent.$value, definitions.palettes.vermilion.base.accent)
  for (const rel of ['../packages/styles/languages.css', '../packages/styles/languages/shared.css']) {
    const css = readFileSync(new URL(rel, import.meta.url), 'utf8')
    assert.match(css, /data-ui-decoration="paper"/, `${rel} paper`)
    assert.match(css, /data-ui-decoration="brushed"/, `${rel} brushed`)
    assert.match(css, /data-ui-decoration="halftone"/, `${rel} halftone`)
    assert.match(css, /data-ui-button-feel="stamp"/, `${rel} stamp`)
    assert.match(css, /data-ui-heading-font="noto-serif"/, `${rel} CJK serif tracking`)
  }
  for (const id of ['base', 'geist', 'astryx', 'carbon', 'atelier', 'glass']) {
    const css = readFileSync(new URL(`../packages/styles/languages/${id}.css`, import.meta.url), 'utf8')
    assert.match(css, new RegExp(`data-ui-design="${id}"`), `${id} delta missing own selector`)
    assert.doesNotMatch(css, /data-ui-decoration="paper"/, `${id} delta must not duplicate shared base`)
  }
})

test('semantic focus/z-index/line-height tokens, adaptive glass edge highlight, toCssVars, getContrastRatio and shared token submodules work cleanly', () => {
  const baseTokens = resolveTokens({ design: 'glass', mode: 'dark', palette: 'iris' })
  assert.equal(baseTokens['focus-ring-width'], '2px')
  assert.equal(baseTokens['focus-ring-offset'], '2px')
  assert.equal(baseTokens['z-sticky'], '10')
  assert.equal(baseTokens['z-dropdown'], '1000')
  assert.equal(baseTokens['z-overlay'], '2200')
  assert.equal(baseTokens['z-toast'], '2400')
  assert.equal(baseTokens['overlay-z'], '2200')
  assert.equal(baseTokens['line-height-tight'], '1.25')
  assert.equal(baseTokens['line-height-base'], '1.6')
  assert.match(baseTokens.shadow, /color-mix\(in srgb,var\(--ui-glass-edge,#ffffff80\) 85%,transparent\)/)
  assert.match(baseTokens['overlay-shadow'], /color-mix\(in srgb,var\(--ui-glass-edge,#ffffff80\) 85%,transparent\)/)
  assert.match(baseTokens['button-shadow'], /color-mix\(in srgb,var\(--ui-glass-edge,#ffffff80\) 85%,transparent\)/)

  const vars = toCssVars({ mode: 'dark', palette: 'iris', design: 'glass' })
  assert.equal(vars['--ui-canvas'], baseTokens.canvas)
  assert.equal(vars['--ui-z-toast'], '2400')
  assert.equal(vars['--ui-focus-ring-width'], '2px')

  assert.equal(getContrastRatio('#ffffff', '#000000'), 21)
  assert.equal(getContrastRatio('#fff', '#000'), 21)
  assert.throws(() => getContrastRatio('invalid', '#000'), TypeError)

  const dtcg = JSON.parse(readFileSync(new URL('../packages/tokens/dtcg.tokens.json', import.meta.url), 'utf8'))
  assert.deepEqual(dtcg.zIndex.sticky, { $type: 'number', $value: 10 })
  assert.deepEqual(dtcg.zIndex.dropdown, { $type: 'number', $value: 1000 })
  assert.deepEqual(dtcg.zIndex.overlay, { $type: 'number', $value: 2200 })
  assert.deepEqual(dtcg.zIndex.toast, { $type: 'number', $value: 2400 })
  assert.deepEqual(dtcg.typography.lineHeight.tight, { $type: 'number', $value: 1.25 })
  assert.deepEqual(dtcg.typography.lineHeight.base, { $type: 'number', $value: 1.6 })

  const tokensPkg = JSON.parse(readFileSync(new URL('../packages/tokens/package.json', import.meta.url), 'utf8'))
  for (const sub of ['table-model', 'appearance-presets']) {
    assert.ok(`./${sub}` in tokensPkg.exports, `missing ./${sub} in exports`)
    assert.ok(tokensPkg.files.includes(`${sub}.js`), `missing ${sub}.js in files`)
    assert.ok(tokensPkg.files.includes(`${sub}.d.ts`), `missing ${sub}.d.ts in files`)
    assert.ok(existsSync(new URL(`../packages/tokens/${sub}.js`, import.meta.url)))
    assert.ok(existsSync(new URL(`../packages/tokens/${sub}.d.ts`, import.meta.url)))
  }

  assert.ok(Object.isFrozen(appearancePresets.DEFAULT_BUNDLES) && appearancePresets.DEFAULT_BUNDLES.length >= 4)
  assert.ok(Object.isFrozen(appearancePresets.DEFAULT_FONT_STOPS))
  assert.ok(Object.isFrozen(appearancePresets.DEFAULT_DENSITIES))
  assert.ok(Object.isFrozen(appearancePresets.DEFAULT_DESIGNS))
  assert.ok(Object.isFrozen(appearancePresets.DEFAULT_PALETTES))
  assert.ok(Object.isFrozen(appearancePresets.DEFAULT_FONTS))
  assert.equal(typeof sharedTableModel.computeVirtualWindow, 'function')
})

test('mineral palette, system day/night theme pairing, text-autospace, and i18n submodule work cleanly', () => {
  assert.ok(definitions.palettes.mineral)
  assert.ok(appearancePresets.ALL_PALETTES.some((p) => p.value === 'mineral'))
  const dtcg = JSON.parse(readFileSync(new URL('../packages/tokens/dtcg.tokens.json', import.meta.url), 'utf8'))
  assert.equal(dtcg.palettes.mineral.light.accent.$value, definitions.palettes.mineral.base.accent)
  assert.equal(dtcg.palettes.mineral.dark.accent.$value, definitions.palettes.mineral.dark.accent)

  const pairDark = resolveSystemThemePair({
    systemDark: true,
    followSystem: true,
    lightPreset: { design: 'astryx', palette: 'mineral' },
    darkPreset: { design: 'glass', palette: 'black-gold' },
  })
  assert.equal(pairDark.mode, 'dark')
  assert.equal(pairDark.followSystem, true)
  assert.equal(pairDark.tokenOptions.palette, 'black-gold')
  assert.equal(pairDark.tokenOptions.design, 'glass')

  const pairManualLight = resolveSystemThemePair({
    systemDark: true,
    followSystem: false,
    mode: 'light',
    lightPreset: { design: 'astryx', palette: 'mineral' },
    darkPreset: { design: 'glass', palette: 'black-gold' },
  })
  assert.equal(pairManualLight.mode, 'light')
  assert.equal(pairManualLight.tokenOptions.palette, 'mineral')

  assert.equal(i18n.DEFAULT_LOCALE, 'zh-CN')
  assert.equal(i18n.SUPPORTED_LOCALES.length, 4)
  assert.equal(i18n.normalizeLocale('en-GB'), 'en-US')
  assert.equal(i18n.normalizeLocale('ar-EG'), 'ar-SA')
  assert.equal(i18n.getLocaleDirection('ar-SA'), 'rtl')
  assert.equal(i18n.getLocaleDirection('zh-CN'), 'ltr')
  assert.equal(i18n.t('en-US', 'presence.listening'), 'Listening')
  assert.equal(i18n.t('ja-JP', 'taskLifecycle.unknown'), '状態不明')
  assert.equal(i18n.t('ar-SA', 'voice.endCall'), 'إنهاء')
  const customMsgs = i18n.getUiMessages('en-US', { presence: { idle: 'Standby' } })
  assert.equal(customMsgs.presence.idle, 'Standby')
  assert.equal(i18n.UI_MESSAGES['en-US'].presence.idle, 'Idle')

  const tokensPkg = JSON.parse(readFileSync(new URL('../packages/tokens/package.json', import.meta.url), 'utf8'))
  assert.ok('./i18n' in tokensPkg.exports)
  assert.ok(tokensPkg.files.includes('i18n.js'))
  assert.ok(tokensPkg.files.includes('i18n.d.ts'))

  const coreCss = readFileSync(new URL('../packages/styles/core.css', import.meta.url), 'utf8')
  const aiCss = readFileSync(new URL('../packages/styles/ai.css', import.meta.url), 'utf8')
  assert.match(coreCss, /text-autospace:\s*normal/)
  assert.match(coreCss, /text-autospace:\s*no-autospace/)
  assert.match(coreCss, /\.ui-canvas-toolbar\s*\{/)
  assert.match(coreCss, /\.ui-task-lifecycle\s*\{/)
  assert.match(coreCss, /\.ui-locale-switcher\s*\{/)
  assert.match(aiCss, /\.ui-presence-orb\s*\{/)
  assert.match(aiCss, /\.ui-voice-picker\s*\{/)
  assert.match(aiCss, /\.ui-voice-call-bar\s*\{/)
})

test('responsive breakpoints, container tokens, viewport profile, and pixel-grammar/adaptive CSS primitives work cleanly', () => {
  assert.equal(BREAKPOINTS.xs, 360)
  assert.equal(BREAKPOINTS['2xl'], 1536)
  assert.equal(CONTAINERS.compact, '320px')
  assert.equal(CONTAINERS['max-prose'], '65ch')

  const xs = resolveViewportProfile(360)
  assert.equal(xs.tier, 'xs')
  assert.equal(xs.columns, 1)
  assert.equal(xs.density, 'compact')
  assert.equal(xs.sidebarMode, 'drawer')
  assert.equal(xs.toolbarMode, 'stacked')

  const md = resolveViewportProfile(820)
  assert.equal(md.tier, 'md')
  assert.equal(md.columns, 2)
  assert.equal(md.sidebarMode, 'collapsible')

  const xl = resolveViewportProfile(1440)
  assert.equal(xl.tier, 'xl')
  assert.equal(xl.columns, 4)
  assert.equal(xl.maxContainer, '1360px')
  assert.equal(xl.sidebarMode, 'docked')

  const dtcg = JSON.parse(readFileSync(new URL('../packages/tokens/dtcg.tokens.json', import.meta.url), 'utf8'))
  assert.equal(dtcg.breakpoints.xs.$value, '360px')
  assert.equal(dtcg.containers.wide.$value, '960px')
  assert.equal(dtcg.layout['container-max'].$value, '1360px')

  const coreCss = readFileSync(new URL('../packages/styles/core.css', import.meta.url), 'utf8')
  const langCss = readFileSync(new URL('../packages/styles/languages.css', import.meta.url), 'utf8')
  for (const selector of [
    '.ui-surface-block',
    '.ui-display-metric',
    '.ui-breath-stack',
    '.ui-breath-pad',
    '.ui-optical-play',
    '.ui-optical-icon',
    '.ui-lock-inline',
    '.ui-scroll-fade-bar',
    '.ui-adaptive-container',
    '.ui-adaptive-grid',
    '.ui-adaptive-split',
    '.ui-adaptive-bar',
  ]) {
    assert.ok(coreCss.includes(selector), `expected ${selector} in core.css`)
  }
  assert.match(coreCss, /@container\s+ui-adaptive/)
  assert.match(langCss, /\.ui-surface\[data-interactive="true"\]/)
})

test('google palette, material (Google M3) design slice, and liquid glass RGB chromatic aberration optics work cleanly', () => {
  assert.ok(definitions.palettes.google)
  assert.ok(definitions.designs.material)
  assert.equal(definitions.designs.material.radius, '14px')
  assert.ok(appearancePresets.ALL_PALETTES.some((p) => p.value === 'google'))
  assert.ok(appearancePresets.DEFAULT_DESIGNS.some((d) => d.value === 'material'))

  const dtcg = JSON.parse(readFileSync(new URL('../packages/tokens/dtcg.tokens.json', import.meta.url), 'utf8'))
  assert.equal(dtcg.palettes.google.light.accent.$value, '#0b57d0')
  assert.equal(dtcg.palettes.google.dark.accent.$value, '#a8c7fa')
  assert.equal(dtcg.radii.designs.material['panel-radius'].$value, '24px')

  const sharedCss = readFileSync(new URL('../packages/styles/languages/shared.css', import.meta.url), 'utf8')
  const materialCss = readFileSync(new URL('../packages/styles/languages/material.css', import.meta.url), 'utf8')
  const glassCss = readFileSync(new URL('../packages/styles/languages/glass.css', import.meta.url), 'utf8')
  assert.match(materialCss, /\[data-ui-design="material"\]/)
  assert.match(materialCss, /data-ui-design="material"/)
  assert.match(glassCss, /\[data-ui-design="glass"\]/)
  assert.match(glassCss, /\[data-ui-force-glass="true"\]/)
  assert.match(sharedCss, /\[data-rim="true"\]/)
  assert.match(sharedCss, /--ui-lens-rim/)
  assert.match(sharedCss, /var\(--ui-refraction,\s*blur\(0\)\)\s+blur\(/)

  const vueLens = readFileSync(new URL('../packages/ui/src/motion/UiLens.vue', import.meta.url), 'utf8')
  const reactPrimitives = readFileSync(new URL('../packages/react/src/primitives/primitives.tsx', import.meta.url), 'utf8')
  for (const src of [vueLens, reactPrimitives]) {
    assert.match(src, /buildLiquidLensMaps/)
    assert.match(src, /maxResolution:\s*384/)
    assert.match(src, /feDisplacementMap/)
    assert.match(src, /feComposite/)
    assert.match(src, /feColorMatrix/)
  }
})

test('independent ios palette, iOS 26 design slice, and DTCG export work cleanly', () => {
  assert.ok(definitions.palettes.ios)
  assert.ok(definitions.designs.ios)
  assert.equal(definitions.designs.ios.radius, '10px')
  assert.ok(appearancePresets.DEFAULT_PALETTES.some((p) => p.value === 'ios'))
  assert.ok(appearancePresets.DEFAULT_DESIGNS.some((d) => d.value === 'ios'))

  const dtcg = JSON.parse(readFileSync(new URL('../packages/tokens/dtcg.tokens.json', import.meta.url), 'utf8'))
  assert.equal(dtcg.palettes.ios.light.accent.$value, '#0a4ec2')
  assert.equal(dtcg.palettes.ios.dark.accent.$value, '#7ab8ff')
  assert.equal(dtcg.radii.designs.ios['panel-radius'].$value, '20px')

  const iosCss = readFileSync(new URL('../packages/styles/languages/ios.css', import.meta.url), 'utf8')
  assert.match(iosCss, /\[data-ui-design="ios"\]/)
  assert.match(iosCss, /data-ui-design="ios"/)
  assert.match(iosCss, /34c759/)
})

test('P1 THEME_PRESETS, de-branded 10 Chinese design names, control anatomy and languages.css <= 69632B budget pass', () => {
  const expectedLabels = new Map([
    ['base', '静序 · 纯平工作台'],
    ['ios', '液态 · 玻璃'],
    ['material', '彩阶 · 质感层级'],
    ['glass', '霜降 · 冰川'],
    ['geist', '墨界 · 简约黑白'],
    ['carbon', '格构 · 工业蓝图'],
    ['atelier', '织光 · 柔光展陈'],
    ['astryx', '素构 · 温润纸墨'],
    ['brutal', '波普 · 粗野扁平'],
    ['nexus', '玄枢 · 商业中台'],
    ['bento', '便当 · 柔影卡片'],
    ['obsidian', '曜石 · 极光终端'],
  ])
  assert.equal(appearancePresets.DEFAULT_DESIGNS.length, 12)
  for (const [id, label] of expectedLabels) {
    const entry = appearancePresets.DEFAULT_DESIGNS.find((item) => item.value === id)
    assert.ok(entry, `Missing ${id} in DEFAULT_DESIGNS`)
    assert.equal(entry.label, label)
    assert.doesNotMatch(entry.label, /Vercel|IBM|Stripe|Astryx/i)
  }

  const themeTs = readFileSync(new URL('../packages/ui/src/core/theme.ts', import.meta.url), 'utf8')
  const uiThemeVue = readFileSync(new URL('../packages/ui/src/primitives/UiTheme.vue', import.meta.url), 'utf8')
  const compositionTs = readFileSync(new URL('../packages/ui/src/core/composition.ts', import.meta.url), 'utf8')
  for (const preset of ['clarity', 'liquid', 'frost', 'frost-gold', 'tonal', 'ink', 'grid', 'paper', 'atelier', 'pop', 'nexus']) {
    assert.ok(themeTs.includes(`${preset}:`) || themeTs.includes(`"${preset}":`), `Missing preset ${preset} in theme.ts`)
  }
  assert.match(themeTs, /export const THEME_PRESETS/)
  assert.match(themeTs, /export function resolveThemePreset/)
  assert.match(uiThemeVue, /theme\?:\s*ThemePresetName/)
  assert.match(uiThemeVue, /resolveThemePreset\(props\.theme/)
  for (const [, label] of expectedLabels) {
    assert.ok(compositionTs.includes(label), `Missing de-branded label ${label} in composition.ts`)
  }

  const languagesCss = readFileSync(new URL('../packages/styles/languages.css', import.meta.url), 'utf8')
  assert.ok(Buffer.byteLength(languagesCss, 'utf8') <= 69632, `languages.css exceeds 69632B: ${Buffer.byteLength(languagesCss, 'utf8')}`)

  for (const design of ['base', 'ios', 'glass', 'material', 'geist', 'carbon', 'astryx', 'brutal', 'nexus', 'bento', 'obsidian']) {
    const slice = readFileSync(new URL(`../packages/styles/languages/${design}.css`, import.meta.url), 'utf8')
    assert.match(slice, new RegExp(`data-ui-design="${design}"`), `${design}.css shell`)
    for (const cls of ['.ui-button', '.ui-switch-track', '.ui-slider-thumb', '.ui-input', '.ui-tab', '.ui-checkbox', '.ui-table', '.ui-dialog']) {
      assert.ok(slice.includes(cls), `${design}.css missing ${cls}`)
    }
  }
})

test('v1.22.0 slimmed curated DEFAULT_BUNDLES/PALETTES/FONTS while preserving full ALL_* backward compatibility', () => {
  assert.equal(appearancePresets.THEME_PACK_LIST.length, 12)
  assert.equal(appearancePresets.ALL_BUNDLES.length, 12)
  assert.equal(appearancePresets.DEFAULT_BUNDLES.length, 4)
  assert.equal(appearancePresets.DEFAULT_GLASS_VARIANTS.length, 3)
  assert.deepEqual(
    appearancePresets.DEFAULT_BUNDLES.map((b) => b.id),
    ['paper', 'liquid', 'frost-gold', 'ink'],
  )
  assert.equal(appearancePresets.DEFAULT_PALETTES.length, 6)
  assert.equal(appearancePresets.ALL_PALETTES.length, 22)
  assert.equal(appearancePresets.DEFAULT_FONTS.length, 3)
  assert.equal(appearancePresets.ALL_FONTS.length, 9)
  assert.equal(appearancePresets.DEFAULT_DECORATIONS.length, 8)

  for (const pack of appearancePresets.THEME_PACK_LIST) {
    const bundle = appearancePresets.ALL_BUNDLES.find((b) => b.id === pack.id)
    assert.ok(bundle, `ALL_BUNDLES missing pack ${pack.id}`)
    assert.equal(bundle.packId, pack.id)
    assert.equal(bundle.design, pack.design)
    assert.equal(bundle.palette, pack.palette)
    assert.equal(bundle.material, pack.material)
    assert.equal(bundle.decoration, pack.decoration)
    assert.equal(bundle.font, pack.font)
  }

  assert.equal(appearancePresets.resolveThemePack('liquid-black-gold')?.id, 'frost-gold')
  assert.equal(appearancePresets.resolveThemePack('frost')?.id, 'liquid')
  assert.equal(appearancePresets.resolveThemePack('bundle-liquid-glass')?.id, 'liquid')
  assert.equal(appearancePresets.resolveThemePack('ios-liquid-dark')?.id, 'liquid')
  assert.equal(appearancePresets.resolveThemePack('obsidian')?.id, 'obsidian')
  assert.equal(appearancePresets.resolveThemePack('base')?.design, 'base')
  for (const pack of appearancePresets.THEME_PACK_LIST) {
    assert.ok(['comfortable', 'compact'].includes(pack.density), `${pack.id} density`)
  }
  const tokensCss = readFileSync(new URL('../packages/tokens/tokens.css', import.meta.url), 'utf8')
  const coreCss = readFileSync(new URL('../packages/styles/core.css', import.meta.url), 'utf8')
  for (const sel of ["data-ui-font='manrope'", "data-ui-heading-font='noto-serif'"]) {
    assert.ok(tokensCss.includes(sel), `tokens.css missing ${sel}`)
  }
  for (const sel of ['data-ui-motion="soft"', 'data-ui-motion="crisp"']) {
    assert.ok(coreCss.includes(sel), `theme foundation missing ${sel}`)
  }

  const obsidianBundle = appearancePresets.ALL_BUNDLES.find((b) => b.id === 'obsidian')
  const obsidianDarkPreview = appearancePresets.resolveAppearanceBundlePreview(obsidianBundle)
  const obsidianLightPreview = appearancePresets.resolveAppearanceBundlePreview(obsidianBundle, 'light')
  assert.equal(obsidianDarkPreview.bg, '#000000')
  assert.equal(obsidianDarkPreview.accent, '#a78bfa')
  assert.equal(obsidianLightPreview.bg, '#f3f5f9')
  assert.equal(obsidianLightPreview.accent, '#6d28d9')

  const attrs = new Map()
  const classes = new Set()
  const styles = new Map()
  const mockRoot = {
    setAttribute: (k, v) => attrs.set(k, v),
    removeAttribute: (k) => attrs.delete(k),
    classList: { toggle: (cls, force) => (force ? classes.add(cls) : classes.delete(cls)) },
    style: {
      colorScheme: '',
      fontSize: '',
      setProperty: (k, v) => styles.set(k, v),
    },
  }
  appearancePresets.applyAppearanceToRoot(
    {
      mode: 'dark',
      design: 'obsidian',
      palette: 'obsidian',
      density: 'compact',
      font: 'plex-mono',
      headingFont: 'space-grotesk',
      material: 'frosted',
      glassVariant: 'regular',
      transparency: 76,
      decoration: 'gradient',
      buttonFeel: 'flat',
      motion: 'crisp',
      pack: 'obsidian',
      fontSize: 17,
      sidebarVariant: 'floating-islands',
      ambientBreath: 'soft',
    },
    mockRoot,
    { syncThemeColor: false },
  )
  assert.equal(attrs.get('data-ui-mode'), 'dark')
  assert.equal(attrs.get('data-ui-design'), 'obsidian')
  assert.equal(attrs.get('data-palette'), 'obsidian')
  assert.equal(attrs.get('data-ui-palette'), 'obsidian')
  assert.equal(attrs.get('data-ui-pack'), 'obsidian')
  assert.equal(attrs.get('data-ui-glass'), 'regular')
  assert.equal(attrs.has('data-ui-glass-variant'), false)
  assert.equal(attrs.get('data-ui-sidebar'), 'floating-islands')
  assert.equal(attrs.get('data-ui-ambient'), 'soft')
  assert.equal(classes.has('dark'), true)
  assert.equal(mockRoot.style.fontSize, '17px')
  assert.equal(styles.get('--ui-root-font-size'), '17px')
  assert.equal(styles.get('--ui-glass-tint'), '24%')
  assert.ok(Object.isFrozen(appearancePresets.DEFAULT_SIDEBAR_VARIANTS))
  assert.equal(appearancePresets.DEFAULT_SIDEBAR_VARIANTS.length, 5)
  assert.ok(Object.isFrozen(appearancePresets.DEFAULT_AMBIENT_MODES))
  assert.equal(appearancePresets.DEFAULT_AMBIENT_MODES.length, 2)

  let ran = false
  appearancePresets.withThemeTransition(() => { ran = true })
  assert.equal(ran, true)

  assert.equal(i18n.t('zh-CN', 'appearance.title'), '外观设置')
  assert.equal(i18n.t('zh-CN', 'appearance.sidebarVariantLabel'), '导航栏形态')
  assert.equal(i18n.t('en-US', 'appearance.title'), 'Appearance')
  assert.equal(i18n.t('en-US', 'appearance.ambientLightLabel'), 'Ambient Light')
  assert.equal(i18n.t('ja-JP', 'appearance.tabTheme'), 'テーマ')
  assert.equal(i18n.t('ar-SA', 'appearance.resetLabel'), 'استعادة الافتراضي')
})
