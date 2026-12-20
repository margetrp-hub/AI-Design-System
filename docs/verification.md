# Verification

## Release · 1.27.0 · Editorial Precision Data Visualization Suite (Anti-Plastic Charts) · 2026-12-20

- **Zero-Dependency Editorial SVG Charts, Matte Tokens & Anti-Plastic Lint (`packages/effects`, `packages/tokens`, `packages/styles`, `packages/ui`, `packages/react`, `scripts/lib/ui-engine.mjs`, `registry/`, `tests/`)**:
  - Shipped `@ai-design-system/effects` **`chart-primitives.js`** (`computeNiceAxisTicks`, `computeBulletLayout`, `computeProportionLayout`, `computeBarChartLayout`, `computeTrendChartLayout`, `formatCompactMetric`, `resolveChartToneColor`) and 4 symmetric Vue 3 + React 18/19 `/core` data-viz components: **`UiBulletBar`**, **`UiProportionBar`**, **`UiMetricBarChart`**, and **`UiTrendChart`** (**497 verified exports: 257 Vue + 240 React**).
  - Upgraded `getChartPalette()` in `@ai-design-system/tokens` to default to `preset: "editorial"` (ink-first + restrained single accent + neutral slate ramp) and added `plastic-gradient-bar` / `plastic-thick-donut` anti-plastic chart rules to `scripts/lib/ui-engine.mjs`.
  - Verified with `node scripts/bump-version.mjs --check --include-lockfile` (`1.27.0`), `npm run check` (`76/76` unit tests, `vue-tsc`, `build`, `build:examples`, `build-styles --check`, `build-registry --check`), `npm run pack:all && npm run check:packages` (`6` `1.27.0` `.tgz` packages), and `npm run ui -- doctor` (`ready`, `497` components, `9/9` bundle budgets `withinBudget: true`: `core.css` `204,780 B`, `ui/dist` `505,322 B`, `react/dist` `489,998 B`).

## Release · 1.26.0 · Own-Project Studio & Workshop Asset Absorption (`image-sub2api-studio` & `craft-workshop`) · 2026-12-20

- **Symmetric AI & Effects Primitives (`packages/effects`, `packages/styles`, `packages/ui`, `packages/react`, `registry/`, `scripts/lib/ui-engine.mjs`, `docs/`, `tests/`)**:
  - Absorbed non-duplicate production primitives from maintainer's own `image-sub2api-studio` (`image-agent-studio`) and `craft-workshop` (`ohlao-workshop`): `computeWordDiff()` in `@ai-design-system/effects` (`ux-primitives.js` + `index.d.ts`) and symmetric Vue 3 + React 18/19 `/ai` components **`UiCritiqueCard`** (AI review/auto-tune round history + `<ins>`/`<del>` prompt diff), **`UiPreviewBanner`** (live try-on/sandbox confirmation bar with `Escape` exit), and **`UiThemeTokenEditor`** (TweakCN-style visual `--ui-*` token editor with 5 curated presets, 6 semantic color pickers, and auto-contrast live mini-card sandbox).
  - Verified with `npm run build:styles`, `npm run build:registry`, `npm run typecheck` (`vue-tsc --noEmit`), `npm test` (`75/75` passed, `0` failed), `npm run build`, `npm run build:examples`, `node scripts/build-styles.mjs --check`, `node scripts/build-registry.mjs --check`, `npm run ui -- doctor` (`ready`, **`489` components: `253` Vue + `236` React**, `9/9` bundle budgets `withinBudget: true`: `tokens.css` `28,553 B`, `core.css` `200,150 B`, `languages.css` `65,529 B`, `effects.css` `63,625 B`, `ai.css` `55,324 B`, `effects/index.js` `45,186 B`, `stream/index.js` `4,091 B`, `ui/dist` `487,941 B`, `react/dist` `474,901 B`), `npm run ui -- audit` (`apps/catalog/src/cases`, `packages/ui/src/ai`, `packages/react/src/ai/ai.tsx`, `packages/styles/src/ai-base.css`: all `0` issues), and `npm run ui -- optimize apps/catalog/src` (`0` suggestions).

## Release · 1.25.0 · Wave 2 High-Craft, Streaming Generative UI, 3D QA Gates & Anti-AI-Slop Hardening · 2026-12-20

- **Wave 2 Primitives, Zero-Dependency 3D Studio QA & Anti-AI-Slop Gates (`packages/effects`, `packages/stream`, `packages/styles`, `packages/ui`, `packages/react`, `apps/catalog`, `scripts/`, `DESIGN.md`, `skills/ai-design-system`, `docs/*`)**:
  - Shipped symmetric Vue & React **`UiMorphText`** (`computeMorphTextTokens`) and **`UiGenerativeView`** (`validateGenerativeUiSpec`), plus `@ai-design-system/effects` **`high-craft.js`** (`createTactileSoundController`, `observeFluidHeight`, `triggerHaptic`) and **`studio-3d.js`** (`STUDIO_3D_LIGHTING_PRESETS`, `BLENDER_EXPORT_PROFILES`, `STUDIO_3D_QA_GATES`, `detectWebGpuSupport`, `resolveStudio3DSceneConfig`, `validateStudio3DMetrics`), `@ai-design-system/stream` **`markdown.js`** / **`generative-ui.js`**, progressive `@supports (corner-shape: squircle)`, 4-level optical elevation shadows, and workshop 9-standard refinements.
  - Hardened `scripts/lib/ui-engine.mjs`: expanded `black-font-weight` to `800 / 900` & `font-extrabold / font-black` with `--fix` converging to `600 / font-semibold`; expanded `hardcoded-indigo-violet` to Tailwind default indigo/violet/purple utility classes; added low-priority `decorative-ui-glyphs` rule in `ui optimize` and synced `DESIGN.md`, `README*.md`, `docs/*`, `skills/ai-design-system/SKILL.md`, and `/llms.txt` (including `Gelatin UI`, `Godly`, `Fontshare`, and `Realtime Colors` license boundaries).
  - Verified with `node scripts/bump-version.mjs --check --include-lockfile` (`consistent` `1.25.0`, `9` internal deps), `npm run build:registry`, `npm run check` (`build:ui`, `build:react`, `vue-tsc`, `node --test tests/*.test.mjs`: `74/74` passed, `build`, `build:examples`, `build-styles --check`, `build-registry --check`), `npm run pack:all && npm run check:packages` (`6` `1.25.0` `.tgz` packages verified), `npm run ui -- doctor` (`ready`, `483` components: `250` Vue + `233` React, `9/9` bundle budgets `withinBudget: true`: `tokens.css` `28,553 B`, `core.css` `200,150 B`, `languages.css` `65,529 B`, `effects.css` `63,625 B`, `ai.css` `44,993 B`, `effects/index.js` `45,186 B`, `stream/index.js` `4,091 B`, `ui/dist` `473,795 B`, `react/dist` `461,477 B`), `npm run ui -- audit apps/catalog/src/cases` (`clean`, `7` files, `0` issues), and `npm run ui -- optimize apps/catalog/src` (`clean`, `59` files, `0` suggestions).

## Release · 1.24.0 · Workshop Convergence, 6-Benchmark Motion Craft, GPU Silkiness & Toolchain Unification · 2026-12-20

- **Workshop IA Convergence, 6-Benchmark Motion Craft & Toolchain Unification (`apps/catalog`, `packages/tokens`, `packages/styles`, `packages/effects`, `packages/ui`, `packages/react`, `scripts/`, `skills/ai-design-system`, `DESIGN.md`, `README*.md`, `docs/*`, `tests/`)**:
  - Converged catalog navigation from 20 scattered routes into a 3-tier, 9-entry sidebar + `.catalog-hub-bar` sub-navigation (100% compatible with all 20 `#hash` routes and `?demo=` links), removed the redundant `#overview` `.theme-toolbar` in favor of top-bar `UiAppearancePicker` (`show-more-bundles` + 3-stop `pickerFont` mapping), and rebuilt `#overview` around live 4-primary-theme cards (`paper`, `liquid`, `frost-gold`, `ink`) and the Core 30 everyday primitives directory.
  - Distilled physical micro-interaction mechanics from `Animate UI`, `React Bits`, `Motion Primitives`, `Cult UI`, `Aceternity UI`, and `Libraries.dev` into existing core/effects primitives (`0` new toy exports, 100% original MIT code): 2D dual-spring sliding capsule on `UiTabs` (`variant="segment"`), spring stroke-draw/pop on `UiCopyButton` / `UiAccordion` / `UiAppearancePicker`, orthogonal CSS `translate` on `UiMagneticField`, 1px `mask-composite: exclude` specular border ring + cached `DOMRect` on `UiSpotlight`, `rAF`-coalesced geometry/pointer loops, `WEBGL_lose_context` cleanup, and zero-GC `Uint32Array` liquid lens maps.
  - Upgraded `ui-engine.mjs`, `mcp-server.mjs`, and `skills/ai-design-system` with the 3-tier theme & component priority (`CURATED_MAIN_THEMES` + `TIER1_CORE_COMPONENTS` 30 primitives) and `EXTERNAL_MOTION_ALIASES`; unified naming (`OHLao Craft UI` / `@ai-design-system/*` vs `craft.ohlao.cfd` online skin hub), two-layer theme mapping, and 6-benchmark license/component ledgers across `DESIGN.md`, `README*.md`, and `docs/*.md`.
  - Verified with `node scripts/bump-version.mjs --check --include-lockfile` (`consistent` `1.24.0`), `npm run build:registry`, `npm run check` (`node --test tests/*.test.mjs`: `68/68` passed, `build-styles --check`, `build-registry --check`), `npm run ui -- doctor` (`ready`, `479` components: `248` Vue + `231` React, `9/9` bundle budgets `withinBudget: true`: `tokens.css` `28,553 B`, `core.css` `204,020 B`, `languages.css` `65,529 B`, `effects.css` `63,093 B`, `ai.css` `41,462 B`, `effects/index.js` `45,121 B`, `stream/index.js` `3,879 B`, `ui/dist` `454,450 B`, `react/dist` `436,211 B`), `npm run ui -- audit` (`clean`, `0` issues), `npm run ui -- optimize apps/catalog/src` (`clean`, `0` suggestions), `npm run pack:all && npm run check:packages` (`verified`, `6` `1.24.0` `.tgz` packages), and full Playwright suite (`npx playwright test`: `46/46` passed across `1440×900` & `390×844` with `0` horizontal overflow and `0` console/page errors).

## Release · 1.23.0 · Bespoke Structural Miniature Previews & Obsidian-Gold Dark Lock · 2026-12-17

- **Bespoke Miniature Previews & `frost-gold` Dark Lock (`packages/tokens`, `packages/styles`, `packages/ui`, `packages/react`)**:
  - Locked `previewDarkLock: true` on `frost-gold` (`霜降 · 黑金`) so `resolveAppearanceBundlePreview()` consistently renders deep obsidian `#0b0a08` + 24K brushed gold `#e2be68` across light/dark host modes; refined `ink` badge to `极简工程` (`Minimal Grid`), enriched `liquid` swatches/decoration, and upgraded Vue/React `UiAppearancePicker` miniature artwork (`paper` rice-paper weave + seal, `liquid` aurora mesh + frosted squircle, `frost-gold` brushed obsidian + gold pill, `ink` sharp `1–3px` wireframe grid) with localized craft sub-tags and `点缀色` (`Accent`) swatch labeling.

## Release · 1.22.0 · Zero-Tab Single-Screen `UiAppearancePicker` & Curated Defaults · 2026-12-17

- **Zero-Tab Single-Screen Picker Surface (`packages/tokens`, `packages/styles`, `packages/ui`, `packages/react`)**:
  - Slimmed default `UiAppearancePicker` surface to a single zero-tab screen featuring **4 curated structural themes** (`CURATED_THEME_PACK_IDS = ['paper', 'liquid', 'frost-gold', 'ink']`), **6 accent dots** (`DEFAULT_PALETTES`), **3 font families** (`DEFAULT_FONTS`: `现代` / `衬线` / `等宽`), **4 font size stops** (`14–17px`), and **2 densities** (`舒适` / `紧凑`), while preserving full backward-compatible exports for `ALL_BUNDLES` (12), `ALL_PALETTES` (22), `ALL_FONTS` (9), `THEME_PACKS` (12), and `LEGACY_THEME_PACK_ALIASES`.

## Release · 1.21.0 · Unified 12 Theme Packs, Consumer Absorptions & CLI/MCP Parity · 2026-12-16

- **Unified 12 Theme Packs (`4×3`), Consumer Absorptions, CLI/MCP & Doc Parity (`packages/tokens`, `packages/styles`, `packages/ui`, `packages/react`, `scripts/lib/ui-engine.mjs`, `scripts/ui.mjs`, `scripts/mcp-server.mjs`, `apps/catalog`, `skills/ai-design-system`)**:
  - Closed all 12 catalog/CLI/MCP/doc gaps: aligned `listDesigns`/`ui init`/`ui plan`/`ui mcp` to all 12 Tier-1 visual languages (`bento`, `obsidian` included) and 18 palettes, added `--framework react|vue|all` to `ui sync`, added `applyAppearanceToRoot()` `<meta name="theme-color">` synchronization, fixed Vue `UiAppearancePicker` `showReset` listener detection (`getCurrentInstance()?.vnode.props?.onReset`) and `adaptivePreview` dark swatch resolution, and refreshed `DESIGN.md`, `README*.md`, `docs/*`, and `skills/ai-design-system/*` to v1.21.0.
  - Absorbed 6 cross-consumer capabilities into the design system: zero-dependency `withThemeTransition()` in `@ai-design-system/tokens/appearance-presets`; 3-state `light / dark / system` mode (`allowSystemMode`, `modePreference`, `systemMode`, `update:modePreference` / `onModePreferenceChange`) plus `modeLocked` / `modeLockedHint` while keeping `mode` strictly `"light" | "dark"`; built-in 4-locale i18n (`zh-CN` / `en-US` / `ja-JP` / `ar-SA`) for `UiAppearancePicker` via `@ai-design-system/tokens/i18n`; optional `decoration` / `decorations` slot in the Style tab; promoted `frost` (`冰川琉璃`) and `frost-gold` (`黑金奢曜`) into canonical 12-pack `THEME_PACKS`; and adaptive light/dark bundle preview (`resolveAppearanceBundlePreview(bundle, previewMode?)` + `adaptivePreview`).
  - Verified with `node scripts/bump-version.mjs --check --include-lockfile` (`consistent` `1.21.0`), `npm run check` (`build:ui`, `build:react`, `vue-tsc`, `node --test tests/*.test.mjs`: `67/67` passed, `37.66s`, `build`, `build:examples`, `build-styles --check` 14 files, `build-registry --check`), `npm run ui -- audit` (`clean`, `7` files scanned, `0` issues), `npm run ui -- doctor` (`ready`, `479` components, `9/9` bundle budgets ok: `styles/core.css` `185,776 B` / `204,800 B`, `styles/languages.css` `65,515 B` / `65,536 B`, `ui/dist/*.js` `457,551 B` / `524,288 B`, `react/dist/**/*.js` `430,371 B` / `491,520 B`), and `npm run pack:all && npm run check:packages` (`verified`, `6` `1.21.0` `.tgz` packages).

## Release · 1.15.0 · Google M3 Theme & High-Refraction iOS 26 Liquid Glass · 2026-12-07

- **Google Material 3 (`material` + `google`) & iOS 26 Liquid Glass (`packages/tokens`, `packages/effects`, `packages/styles`, `packages/ui`, `packages/react`, `apps/catalog`)**:
  - Verified WCAG AA contrast for `google` palette across all skins/modes, `designs.material` DTCG & runtime tokens, standalone `packages/styles/languages/material.css` slice, convex bevel refraction (`bend = 0.9`, thicker `rim`) + hardware-accelerated `<feDisplacementMap scale="56">` in Vue `UiLens` & React `ReactLiquidLens`, CSS cyan/rose optical prism micro-dispersion highlights, `[data-ui-force-glass="true"]` overview showcase bypass, and live interactive `GlassExamples` workbench.
  - Verified with `node scripts/bump-version.mjs --check --include-lockfile` (`consistent` `1.15.0`), `npm run build:registry`, `npm run check` (`node --test tests/*.test.mjs`: `56/56` passed, `36.25s`), `npm run ui -- audit` (`clean`, `7` files scanned, `0` issues), `npm run ui -- optimize apps/catalog/src/cases` (`clean`, `7` files scanned, `0` suggestions), `npm run ui -- doctor` (`ready`, `445` components, `9/9` bundle budgets ok: `styles/core.css` `167,703 B` raw / `26,579 B` gzip, `styles/languages.css` `41,003 B` raw / `7,392 B` gzip, `tokens/tokens.css` `19,939 B` raw / `4,195 B` gzip, `effects/index.js` `40,887 B` raw / `10,336 B` gzip), and `npm run pack:all && npm run check:packages` (`6` `1.15.0` `.tgz` packages verified); Edge (`1440×960`) Playwright `tests/composition.spec.ts` (`7 passed`, `46.2s`) and visual screenshot inspection (`ios-liquid-glass-light`, `google-m3-light`, `google-m3-dark`, 0 horizontal overflow, 0 console errors) passed against identical pre-bump implementation sources.

## Release · 1.14.0 · i18n/Multi-Voice, Glisse Liquid Optics, Pixel Visual Grammar & Responsive Adaptation · 2026-12-07

- **i18n/RTL, 6 Cross-Framework Components, Glisse Physics, 8 Visual Tokens & Container Queries (`packages/tokens`, `packages/effects`, `packages/styles`, `packages/ui`, `packages/react`, `scripts/lib/ui-engine.mjs`, `scripts/mcp-server.mjs`)**:
  - Verified Morandi `mineral` palette, `resolveSystemThemePair()`, `@ai-design-system/tokens/i18n` (`zh-CN` / `en-US` / `ja-JP` / `ar-SA` RTL), 6 symmetric Vue/React components (`UiLocaleSwitcher`, `UiPresenceOrb`, `UiVoicePicker`, `UiVoiceCallBar`, `UiCanvasToolbar`, `UiTaskLifecycleBadge`), `computeLiquidBevelProfile` / `buildLiquidLensDataUrl` / `stepAnalyticSpring` / `createAnalyticSpring` / `attachLiquidPress`, dual-specular `.ui-lens::after` + SSR-safe React `UiSurface`, `BREAKPOINTS` / `CONTAINERS` / `resolveViewportProfile(width)` / `@container ui-adaptive`, `ui optimize --fix` (`linear-ui-transition`), and MCP `design_tokens(viewportWidth)`.
  - Verified with `node scripts/bump-version.mjs --check --include-lockfile` (`consistent` `1.14.0`), `npm run build:registry`, `npm run check` (`node --test tests/*.test.mjs`: `55/55` passed, `36.49s`), `npm run ui -- audit` (`clean`, `7` files scanned, `0` issues), `npm run ui -- optimize apps/catalog/src/cases` (`clean`, `7` files scanned, `0` suggestions), `npm run ui -- doctor` (`ready`, `445` components, `9/9` bundle budgets ok: `styles/core.css` `167,703 B` raw / `26,579 B` gzip, `styles/ai.css` `38,697 B` raw / `6,879 B` gzip, `tokens/tokens.css` `18,898 B` raw / `4,005 B` gzip, `effects/index.js` `40,887 B` raw / `10,336 B` gzip), and `npm run pack:all && npm run check:packages` (`6` `1.14.0` `.tgz` packages verified); targeted Playwright suite (`tests/a11y-audit.spec.ts`, `tests/components.spec.ts`, `tests/composition.spec.ts`, `tests/react-overlays.spec.ts`, `19 passed`, `2.5m`) passed against identical pre-bump implementation sources.

## Release · 1.13.0 · Core Compaction, UI Tokens, `ui optimize` & Native MCP · 2026-12-06

- **Shared Core, UI Tokens, `ui optimize` & Stdio MCP Server (`packages/tokens`, `packages/styles`, `packages/effects`, `packages/ui`, `packages/react`, `scripts/lib/ui-engine.mjs`, `scripts/mcp-server.mjs`)**:
  - Verified shared token submodules (`@ai-design-system/tokens/table-model` and `@ai-design-system/tokens/appearance-presets`), semantic focus/z-index/line-height tokens + `dtcg.tokens.json` (`zIndex` & `typography.lineHeight`), adaptive glass edge highlight, `getContrastRatio()` / `toCssVars()` helpers, `ui optimize --fix` on consumer fixtures, and dual-framing (NDJSON & `Content-Length`) MCP Server across 9 tools, 3 resources, and 2 prompts in `tests/tokens.test.mjs`, `tests/ui-cli.test.mjs`, and `tests/mcp-server.test.mjs`.
  - Verified with `node scripts/bump-version.mjs --check --include-lockfile` (`consistent` `1.13.0`), `npm run build:registry`, `npm run check` (`node --test tests/*.test.mjs`: `51/51` passed, `32.85s`), `npm run ui -- audit` (`clean`, `7` files scanned, `0` issues), `npm run ui -- optimize apps/catalog/src/cases` (`clean`, `7` files scanned, `0` suggestions), `npm run ui -- doctor` (`ready`, `433` components, `9/9` bundle budgets ok: `styles/core.css` `160,402 B` raw / `25,447 B` gzip, `styles/ai.css` `33,221 B` raw / `6,056 B` gzip, `tokens/tokens.css` `18,151 B` raw / `3,816 B` gzip), `npx playwright test --reporter=line` (`45 passed`, `3.3m`), and `npm run pack:all && npm run check:packages` (`6` `.tgz` packages verified).

## Release · 1.12.1 · Single-Line `base-select` & Compact Toolbar Slider Fix · 2026-12-06

- **Native Select Wrapping & Toolbar Alignment (`packages/styles/src/native-controls.css`, `apps/catalog/src/library.css`)**:
  - Edge (`1440×900`) Playwright geometry measurement on `/#overview` (`glass` mode): all 6 `.theme-toolbar select` elements render on a single line at exact `30px` height (`maxSelectHeight: 30`), `.theme-toolbar > .ui-field:has(.ui-slider)` measures `250×30px`, and both `1440×900` and `390×844` have zero horizontal overflow (`overflow: false`).
  - Verified with `node scripts/bump-version.mjs --check --include-lockfile` (`consistent` `1.12.1`), `npm run build:registry`, `npm run check` (`node --test tests/*.test.mjs`: `46/46` passed), `npm run ui -- audit` (`clean`, `0` issues), `npm run ui -- doctor` (`ready`, `433` components, `9/9` bundle budgets ok), `npx playwright test tests/composition.spec.ts tests/colors.spec.ts tests/components.spec.ts --reporter=line` (`18 passed`, `2.1m`), and `npm run pack:all && npm run check:packages` (`6` `.tgz` packages verified).

## Release · 1.12.0 · Physical Textures, Stamp Feel, Vermilion Palette, Virtual Pinned DataTable, React Overlay Stack & Audit Guardrails · 2026-12-06

- **Tokens, Styles, Components & CLI Guardrails (`packages/tokens`, `packages/styles`, `packages/ui`, `packages/react`, `scripts/ui.mjs`)**:
  - Verified `vermilion` contrast across every `skin × category × mode` (`>= 4.5` text/accent, `>= 3.0` input boundary), propagation of `paper` / `brushed` / `halftone`, `stamp` button feel, and CJK heading tracking across all 6 Tier-1 CSS language subsets, `"use client";` directives across React component dist outputs, and symmetric `computeVirtualWindow` windowing across Vue and React.
  - Added nested `UiDialog` + `UiPopconfirm` stack-top Escape & focus-restoration E2E coverage in `tests/react-overlays.spec.ts` and downstream `ui audit` rule assertions in `tests/ui-cli.test.mjs`.
  - Verified with `node scripts/bump-version.mjs --check --include-lockfile` (`consistent` `1.12.0`), `npm run build:registry`, `npm run check` (`node --test tests/*.test.mjs`: `46/46` passed), `npm run ui -- audit` (`clean`, `0` issues), `npm run ui -- doctor` (`ready`, `433` components, `9/9` bundle budgets ok), `npx playwright test --reporter=line` (`45 passed`, `3.9m`), and `npm run pack:all && npm run check:packages` (`6` `.tgz` packages verified).

## Release · 1.11.3 · Consumer Bundle Tree-Shaking, Shared Observers & Compositor Transitions · 2026-12-05

- **Consumer Footprint & Runtime Resource Checks (`scripts/annotate-react-pure.mjs`, `packages/effects`, `packages/styles`, `packages/ui`, `packages/react`)**:
  - Isolated Vite 8 (`minify: true`) consumer tree-shaking measurements: React `{ UiBadge }` (`0.29 KB` min / `0.22 KB` gzip), React `{ UiInput }` (`0.94 KB` min / `0.53 KB` gzip), React `{ UiButton }` (`3.74 KB` min / `1.60 KB` gzip, retaining `asChild` `@radix-ui/react-slot` with all 12 sibling exports tree-shaken), React `{ UiWaveLoader }` (`3.12 KB` min / `1.39 KB` gzip), Vue `{ UiButton }` (`1.84 KB` min / `0.87 KB` gzip), Vue `{ UiWaveLoader }` (`3.29 KB` min / `1.47 KB` gzip), Effects `{ enableAutoHideScrollbars }` (`0.79 KB` min / `0.41 KB` gzip).
  - Unit & compositor runtime checks: `tests/effects.test.mjs` verifies 50 concurrent `observeActivity` subscribers share 1 `IntersectionObserver` and 1 `visibilitychange` listener and drop to 0 after teardown; Playwright `#craft` confirms `UiWaveLoader` toggles `data-paused` (`null` visible -> `"true"` offscreen -> `null` on return); CDP `Performance.getMetrics` on `#feedback` `.ui-progress-fill` over 20 frames of `--ui-progress-scale` (`0.05` -> `1.00`) measured `LayoutCount` delta `0` (`0 ms`).
  - Verified with `node scripts/bump-version.mjs --check --include-lockfile`, `npm run build:registry`, `npm run check` (`node --test tests/*.test.mjs`: `45/45` passed), `npm run ui -- audit` (`clean`, `0` issues), `npm run ui -- doctor` (`ready`, `433` components, `9/9` bundle budgets ok), `npx playwright test --reporter=line` (`44` passed, `4.2m`), and `npm run pack:all && npm run check:packages` (`6` `.tgz` packages verified).

## Release · 1.11.2 · Performance Optimization & Wide-Screen Toolbar Compaction · 2026-12-05

- **Runtime Rendering Performance & Wide-Screen Layout Polish (`packages/effects`, `packages/styles`, `packages/ui`, `packages/react`, `apps/catalog`)**:
  - Eliminated per-frame forced reflows and paused offscreen redraws across `optical.js` / `craft.js` / `index.js`, replaced root `:root:has(.ui-theme)` selectors in `scrollbars.css` with ref-counted `html[data-ui-theme="true"]`, moved `UiMotionSurface` / `UiSpotlight` / `UiSurface` pointer updates to rAF-coalesced DOM CSS properties and `UiTextScramble` animation ticks off reactive VDOM state, removed full-page `ViewTransition` capture blocking on catalog navigation, pruned offscreen `#cases` preview subtrees (`1511` -> `1060` nodes; scroll average `30.4ms` -> `8.8ms`, layout time `80.5ms` -> `0.8ms`), and compacted wide-screen `.theme-toolbar` / `.catalog-subtabs` / `.demo-card-heading` spacing.
  - Verified with `node scripts/bump-version.mjs --check --include-lockfile`, `BASE_PATH=/AI-Design-System/ npm run check`, `npm run ui -- doctor`, `npm run ui -- audit`, `npm run pack:all && npm run check:packages`, full Playwright regression suite, and desktop `1920×1080` / `1440×900` screenshot QA + CDP performance comparison.

## Release · 1.11.1 · Top Header & Toolbar Whitespace Elimination · 2026-12-05

- **Header & Toolbar Compression Across Remaining Views (`apps/catalog`)**:
  - Compressed `#cases` gallery heading (`18px` inline baseline) and single-row `.case-library-toolbar` (`width: auto` categories), flattened `#compose` top preset/language controls (`.composer-top-bar`) and scenario strip (`.composer-scenario`), and replaced `#studio` / `#logs` / `#assets` tall hero intros and split toolbars with compact single-row `.catalog-subbar` headers.
  - Verified with `BASE_PATH=/AI-Design-System/ npm run check`, `npm run ui -- doctor`, `npm run ui -- audit`, Playwright regression (`a11y-audit`, `catalog-journeys`, `composition`, `assets-stream`), and desktop screenshot QA across `#cases`, `#compose`, `#studio`, `#logs`, and `#assets`.

## Release · 1.11.0 · Long Page Splitting, API Table Drawer & Section Sub-Tabs · 2026-12-05

- **Long Page Splitting (`apps/catalog`)**:
  - Split `#ai` -> `#ai` + `#agent`, `#motion` -> `#motion` + `#craft`, and `#assets` -> `#assets` + `#optical` across navigation, routes, and component registry, and flattened `32px` in-page secondary headers into single-row compact `.catalog-subbar` headers while preserving `H1 -> H2` hierarchy.
- **API Drawer, Sub-Tabs & RAF Back-to-Top (`apps/catalog`)**:
  - Moved the per-group exported API table into a right `UiDrawer` (`导出接口 (N)` button in `.page-heading-actions`), added sticky `.catalog-subtabs` segment filters on `#forms`, `#data`, `#blocks`, and `#themes`, and added an `rAF`-throttled floating `回到顶部` button.
  - Verified with `BASE_PATH=/AI-Design-System/ npm run check`, `npm run ui -- doctor`, `npm run ui -- audit`, `tests/a11y-audit.spec.ts` (expanded across `/#ai`, `/#agent`, `/#craft`, `/#optical`, `/#data`, `/#themes` + API drawer Escape focus return), full Playwright regression, and desktop height comparison + screenshot QA.

## Release · 1.10.0 · Native Browser Controls & Pseudo-Elements Unification · 2026-12-05

- **Full P0/P1/P2 Native Controls Unification (`packages/styles/src/native-controls.css`, `core-base.css`, `languages.css`, `ai-base.css`)**:
  - Unified `.ui-theme` `color-scheme` (`light`/`dark`), `:-webkit-autofill` takeover, `::-webkit-search-cancel-button` removal, cross-browser `<select>` chevrons with progressive Chromium `appearance: base-select` (`::picker(select)` / `::picker-icon` / `::checkmark`), `<input type="range">` tracks/thumbs (excluding `.ui-ap-range-input` & `.ui-elastic-slider-input`), `::-webkit-calendar-picker-indicator`, `input[type="number"]` spinner removal, `::-webkit-resizer`, rotatable `<details> > summary` chevrons (excluding `.ui-thinking-block`), `::selection`/`caret-color`, and bare native `checkbox`/`radio` controls (excluding `.ui-checkbox`, `.ui-radio`, `[role="switch"]`, and `[aria-hidden="true"]`).
  - Converted `background` shorthands on `.ui-input`/`.ui-select` and `.ui-task-toolbar select` to `background-color` so language rules preserve `<select>` chevron icons, and verified in desktop Chromium light/dark screenshots (`select`, `range`, `date`, `checkbox`, `details`).

## Release · 1.9.1 · Root Scrollbar Arrow-Free & Idle Auto-Hide Fix · 2026-12-05

- **Root & Sidebar Scrollbar Polish (`packages/styles/src/scrollbars.css`, `apps/catalog/src/App.vue`, `library.css`)**:
  - Added root `html:has(.ui-theme)` and `html[data-ui-scrollbar-autohide="true"]` scrollbar rules (`7px` pill thumb, hidden `::-webkit-scrollbar-button`, transparent corner, dark mode contrast variables) plus `enableAutoHideScrollbars({ idleMs: 800 })` and `:root[data-ui-mode]` sync in the catalog workbench, eliminating both the idle sidebar gray bar and native Windows arrowed viewport scrollbars.
  - Verified with `node scripts/bump-version.mjs --check --include-lockfile`, `BASE_PATH=/AI-Design-System/ npm run check`, `npm run ui -- doctor`, `npm run ui -- audit`, `npm run pack:all && npm run check:packages`, `tests/a11y-audit.spec.ts`, `tests/catalog-journeys.spec.ts`, and `1680×950` idle/scrolling Chromium screenshots.

## Release · 1.9.0 · Tier-1 Language Convergence, Radius Clipping Guard & Modular Catalog Routes · 2026-12-05

- **6 Tier-1 Production Visual Languages Only**: Removed the 7 legacy/archived visual languages (`brutalist`, `industrial`, `editorial`, `soft`, `kinetic`, `spectrum`, `material`) from `@ai-design-system/tokens`, `@ai-design-system/styles/languages.css`, `@ai-design-system/ui/core/composition`, `scripts/ui.mjs`, and catalog pickers.
- **Container Border-Radius Clipping Fix**: Clamped large container radii (`.ui-table-scroll`, `.ui-menu`/`.ui-popover`, `.ui-alert`, `.ui-tags`, `.ui-file-drop`, `.ui-split-group`) via `min(var(--ui-radius), 12px)` in `packages/styles/src/core-base.css`.
- **Modular Catalog IA & Zero-Hole 2-Column Grids**: Added `blocks` (`页面区块与官网`) and `workbench` (`业务工作台套件`) catalog routes, trimmed `#overview` / `#forms` / `#navigation` back to crisp domain boundaries, and eliminated single-card half-row grid gaps across overview/forms/navigation/overlays.
- **Verification Gate**: Verified via `node scripts/bump-version.mjs --check --include-lockfile`, `BASE_PATH=/AI-Design-System/ npm run check`, `npm run ui -- doctor` (`1.9.0`, `433` exports, 9/9 budgets `ok`), `npm run ui -- audit` (`clean`), `npm run pack:all && npm run check:packages` (`verified`), and full Playwright regression + `1680×950` screenshots.

## Release · 1.8.0 · High-Density Workbench, KitesMotion Micro-Interactions, Modern Web Guidance & A11y Audit · 2026-12-05

- **KitesMotion UI Moments & `UiAvatar` Brand Polish (+6 exports -> 225 Vue + 208 React = 433 total)**:
  1. Added `UiPullCordSwitch`, `UiElasticSlider`, and `UiWaveLoader` (WCAG 2.2.2 pause semantics without conflicting `aria-pressed`) across Vue, React, and `@ai-design-system/styles/effects.css`.
  2. Added optional `fallback` prop and `data-dense="true"` compact sizing to Vue/React `UiAvatar` and replaced workshop demo placeholder `林晓` with `OHLAO`.
- **High-Density Workbench Layout (`apps/catalog`)**:
  - Removed centered `max-width` lateral gutters (`1680px` `#main-content` fills `100%` of `.studio-body`), compressed `.studio-topbar` to `50px`, unified `.page-heading` into a `34px` single-row workbench bar, and retained `H1 -> H2 -> H3` heading hierarchy at zero visual height via `.ui-sr-only`.
- **Modern Web Guidance, Google `DESIGN.md` & Automated `a11y-debugging`**:
  - Added `startSafeViewTransition` (`@ai-design-system/effects`), progressive pure CSS scroll-driven `.ui-scroll-reveal` (`@supports ((animation-timeline: view()) and (animation-range: entry))`), `css-transition-all` enforcement in `npm run ui -- audit`, Google Labs YAML frontmatter in `DESIGN.md`, and Playwright layout/a11y test suite `tests/a11y-audit.spec.ts`.
- **Verification Gate**:
  - Verified with `node scripts/bump-version.mjs --check --include-lockfile`, `BASE_PATH=/AI-Design-System/ npm run check`, `npm run ui -- doctor` (433 exports, 9/9 bundle budgets `ok`), `npm run ui -- audit` (`clean`, 0 issues), `npm run pack:all && npm run check:packages` (`verified`), and Playwright (`tests/a11y-audit.spec.ts` + `tests/catalog-journeys.spec.ts`).

## Release · 1.7.0 · Route C Craft Primitives, 8 Flagship Cases, Aesthetic Gate & Modern Repo Hygiene · 2026-12-05

- **Batch 2 Shader & Precision Micro-Interaction Primitives (+12 exports -> 222 Vue + 205 React = 427 total)**:
  1. `UiDitherCanvas`: WebGL2 Bayer 4×4/8×8 ordered dithering & halftone dot shader with pointer light field, automatic Canvas 2D fallback, offscreen pause, and `prefers-reduced-motion` static frame.
  2. `UiProgressiveBlur`: Multi-layer exponential `backdrop-filter` + linear `mask-image` depth-of-field feather mask (`top` / `bottom`) with `prefers-reduced-transparency` solid fade fallback.
  3. `UiMorphPopover`: Capsule trigger smoothly morphing (`cubic-bezier(0.22, 1, 0.36, 1)`) into a concentric-radius `role="dialog"` panel with `Escape` / outside-click dismissal and focus return.
  4. `UiSlotCounter`: Independent decimal wheel columns (`0–9` vertical slide, `tabular-nums`, `aria-hidden` internal wheels + single accessible formatted readout).
  5. `UiRotaryDial`: Optical damped instrument dial with luminous scale ring, pointer angle drag, arrow-key stepping, and full `role="slider"` (`aria-valuemin/max/now`) semantics.
  6. `UiTaglineReveal`: Balanced mid-page spotlight word-by-word reveal (`0.28` -> `1.0` opacity via controlled `progress` or `IntersectionObserver` + `rAF` scroll tracking).
- **8 Zero-Duplication Flagship Case Templates (`apps/catalog/src/cases/`)**: Distilled the previous 16 cases into 8 distinct visual-language flagship templates (`apple`, `stripe`, `vercel`, `linear`, `astryx`, `kinetic`, `claude`, `ibm` across `templates/{ProductCases,WorkspaceCases,ConsumerCases,AiDataCases}.vue`), preserving viewport iframe state, `claude` textarea draft retention, and `vercel` build-failure retry flow.
- **Aesthetic Anti-Slop CLI, Bundle Budgets & Modern Design Repo Engineering**:
  - Added `npm run ui -- audit [targetPath] [--raw]` (`exit 0` on clean, `exit 1` on AI-slop violations) and integrated raw + gzip **Bundle Size Budgets** into `npm run ui -- doctor`.
  - Added W3C DTCG token generation (`packages/tokens/dtcg.tokens.json`), symmetric `packages/ui/README.md` & `packages/react` `main`/`types` fields, `CHANGELOG.md`, `.editorconfig`, `scripts/bump-version.mjs` (`--check`), and `.github/workflows/ci.yml`.
- **Verification Results**:
  - `node scripts/bump-version.mjs --check` → exit 0 (`state: "consistent"`, 6 workspace packages + 9 internal dependencies aligned at `1.7.0`);
  - `npm run ui -- audit apps/catalog/src/cases` & `npm run ui -- audit apps/catalog/src/examples/CraftPrimitivesExamples.vue` → exit 0 (`state: "clean"`, `issueCount: 0`);
  - `npm run ui -- doctor` → exit 0 (`components: 427`, `bundleBudgets.status: "ok"`);
  - `npm run typecheck`, `npx vite build`, `node scripts/build-site-notices.mjs`, and `node scripts/build-registry.mjs --check` → exit 0 (0 errors, 0 chunk warnings).

## Release · 1.6.1 · Optics & Design-Skills Absorption · 2026-12-04

- Absorbed landing-page conversion, Tailwind scale discipline, mandatory Tagline Reveal rules, and two-layer Figma variable governance (`Core Colors` + `Color System` Light/Dark aliases) from [elayadesign/ai-design-skills](https://github.com/elayadesign/ai-design-skills) (MIT) into [skills/ai-design-system/references/landing-and-figma.md](../skills/ai-design-system/references/landing-and-figma.md), [SKILL.md](../skills/ai-design-system/SKILL.md), and [interaction.md](../skills/ai-design-system/references/interaction.md).
- Added 6 WebGL2 / Zero-GC Canvas optical & liquid-glass primitives across `@ai-design-system/effects` (`packages/effects/optical.js`), `@ai-design-system/styles` (`effects.css`), Vue (`packages/ui/src/effects/Ui*.vue`), React (`packages/react/src/optical.tsx`), catalog showcase ([OpticalExamples.vue](../apps/catalog/src/examples/OpticalExamples.vue) in `AssetExamples.vue`), and `registry/{usage.mjs,tasks.json,manifest.json}`, bringing total exports to **216 Vue + 199 React = 415**:
  1. `UiLiquidGlassDock`: static HiDPI offscreen base uploaded once to GPU, quintic easing glide with up to 22% velocity stretch, capsule SDF lens magnification, RGB `1.12/1.00/0.88` dispersion, and dual Fresnel highlights (no flat CSS blur).
  2. `UiOpticalCommandBar`: dark dot-matrix backdrop, exact rounded-rect arc-length sky-to-white sweeping beam, and 3-beat copy/kbd rhythm.
  3. `UiMagneticVernier`: 49 hairline ticks with Gaussian magnification/brightness/push response, `16.0 mm`–`85.0 mm` monospace readout, horizontal pointer drag, and exponential damping rebound.
  4. `UiOrbitalMagnifier`: pure white base + tight `Optics` title + diffuse sky orb, single-upload GPU texture, WebGL2 spherical height-field lens on a closed figure-8 Lissajous loop with pointer takeover.
  5. `UiLiquidMorphButton`: ceramic-white WebGL2 morphing capsule cycling `deploy` → `syncing` (`0%`–`100%` liquid wave fill) → `complete` (stroke check + halo) with spring overshoot and rim chromatic dispersion.
  6. `UiGyroResonator`: pre-allocated `Float32Array` zero-GC 3D multi-ring gyro with equator ticks, comet tail pulses, Z-depth perspective fog, and pointer-driven 3D tilt reset.
- Verified after final code edits:
  - `npm run build:registry` (exit 0, 415 exports synced with `apps/catalog/src/catalog-index.json` & `catalog-meta.ts`);
  - `npm run check` (`build:tokens`, `build:styles`, `build:react`, `vue-tsc --noEmit`, `node --test tests/*.test.mjs` **35 / 35** passed, catalog `vite build` 3.17s with 0 warnings, `build:examples` 667ms, `build-styles.mjs --check`, `build-registry.mjs --check`) → exit 0;
  - `npm run pack:all` (6 tarballs) & `npm run check:packages` (`"state": "verified"`) → exit 0;
  - Headless Edge Playwright check on `http://127.0.0.1:4318/#assets` (`1440×900` & `390×844`): all 6 `.ui-optical-stage canvas` rendered (`521×196`), click/drag interactions transitioned (`deploy` → `syncing`, `54.1 mm` → `64.0 mm`), `overflowX: 0`, `pageErrors: []`, `consoleErrors: []`.

## Release · 1.6.1 · 2026-12-03

Added cross-framework `UiAppearancePicker` (visual light/dark mode cards, curated theme bundles, palette swatches, visual language mini-cards, density previews, and a continuous 13–19px font-size range slider in both inline and popover modes) across Vue (`packages/ui/src/shell/UiAppearancePicker.vue`), React (`packages/react/src/appearance-picker.tsx`), and shared CSS (`packages/styles/src/appearance-picker.css`), bringing totals to **210 Vue + 193 React = 403** production exports.

In this audit pass (`apps/catalog/`, `docs/`, `skills/`, `registry/`):
- Eliminated the 534.86 kB `manifest-*.js` main-bundle bottleneck in `apps/catalog` by extracting lightweight `catalog-meta.ts` / `catalog-sources.ts` and lazy-loading `catalog-index.json` (140 kB raw / ~35 kB gzip) in `CatalogSearchPanel.vue`, making Vite production builds emit **0 errors and 0 chunk-size warnings**.
- Added live interactive demos and Vue/React snippets for `UiAppearancePicker` (plus side-by-side light/dark contrast comparison in `AppearanceExamples.vue`), `UiPageHeader`, `UiExpandableSearch`, `UiTabs` (`elastic` / `edgeFade`), `UiFocusCards`, `UiFeatureCompareTable`, `UiNotificationCenter`, `UiUptimeCard`, and `UiStatusIsland`.
- Synchronized `registry/usage.mjs`, `registry/tasks.json`, `docs/components.md`, `docs/ai.md`, `skills/ai-design-system/`, and `llms.txt` to **403 exports (`v1.6.1`)**.

## Release · 1.6.0 · 2026-12-03

Added desktop/mobile cross-platform ergonomics (`.ui-window-drag`, `.ui-window-no-drag`, `.ui-viewport-dvh`, `.ui-safe-*`, 44px coarse pointer targets, WebKit bidirectional auto-hide scrollbars `enableAutoHideScrollbars()`, `withThemeTransition()`), navbar micro-interactions (`UiPageHeader` sticky/frosted/collapsible/autoHide/tinted/windowDrag, `UiExpandableSearch`, `UiFocusCards`, dual-spring `UiTabs` indicator & edge fade), and `@ai-design-system/effects` helpers (`trackDualSpringIndicator`, `observeScrollCollapse`, `observeSmartHeader`, `resolveHeaderContrast`). Totals: **209 Vue + 192 React = 401** exports.

## Release · 1.5.1 · 2026-12-03

Deep audit & hardening patch fixing 8 subtle defects: expanded `packages/styles/src/scrollbars.css` with `:where()` selectors to cover all real scrollable containers (`.ui-table-scroll`, `.ui-timeline-grid`, `.ui-code-block-pre`, `.ui-dialog`, `.ui-tabs-list`, `.ui-menu`, `.ui-popover`, `.ui-command-list`, `.ui-split-panel`, `.ui-viewport-stage`, `.ui-agent-*`, `.ui-task-viewport`, `.ui-diff-pane`, `.ui-kanban`), moved `@property --ui-fade-start` / `--ui-fade-end` outside CSS cascade layers in `packages/styles/layered.css` for Tailwind CSS v4 builds, added `.ui-select` and `.ui-tree-search` styling, moved `UiNotificationCenter` grid layout out of `.ui-scroll-y` pseudo-element track flow, fixed `UiShareInvitePanel` `defaultRole` sync, fixed `UiScheduleTimeline` right-edge width overflow, added `useId()` unique field IDs in `UiPropertySheet`, and added full `role="radio"` / arrow-key / `Escape` keyboard support across `UiRatingInput`, `UiLightboxModal`, `UiMobileSheet`, and `UiShortcutHelpDialog`.

## Release · 1.2.0 – 1.5.0 · 2026-12-03

Renamed the design system to **OHLao Craft UI** (while keeping `@ai-design-system/*` package scopes), purged all legacy project skin aliases and vertical-industry labels (`console` | `workspace` | `warm` generic skins only), added global bidirectional scrollbar polish (`packages/styles/src/scrollbars.css`), and expanded cross-framework parity across 4 batched releases (`v1.2.0` -> `v1.3.0` -> `v1.4.0` -> `v1.5.0`) by **+120 dual-framework components (+240 exports)** covering Workbench, MaaS Gateway, Multi-Agent/Orchestration/Multimodal, Universal Data Platform Telemetry, RBAC/2FA Governance, Billing & Reconciliation, Ops Pipelines & Monitoring, Media & Inbox, Advanced Inputs & Range Sliders, and App Shell/Marketing Fallbacks. Totals: **207 Vue + 190 React = 397** production exports.

| Area | Change & Result |
| --- | --- |
| Brand & Legacy Purge (`v1.2.0`) | Renamed UI, catalog titles, CLI recipe banners, and docs to **OHLao Craft UI**; replaced legacy project skin enums with generic `workspace`/`warm` (React default fallback updated to `console`), verified 0 legacy/industry matches across the entire repo. |
| Scrollbar & Slider Polish (`v1.4.0`) | Added `packages/styles/src/scrollbars.css` with high-contrast `--ui-scrollbar-thumb`, `scrollbar-width: thin`, `@media (prefers-contrast: more)`, `@supports not (scrollbar-color: auto)` WebKit fallbacks + transparent `::-webkit-scrollbar-corner`, zero-JS `.ui-scroll-x` fade masks (`@property` + `scroll(self inline)` + RTL), `.ui-scroll-y` scroll-state sticky shadows, and `.ui-scroll-both` containers + dual-handle `UiRangeSlider`. |
| Vue & React Expansion (**397** exports) | Unified all 6 packages at `1.5.0`; Vue **87 -> 207** & React **70 -> 190** across 10 modular CSS domains while keeping `@radix-ui/react-slot` as `@ai-design-system/react`'s sole external runtime dependency. |
| Source, Pack & Browser Gates (`v1.5.0`) | `npm run build:styles` (8 CSS outputs), `npm run build:registry` (397 components), `npm run check` (`build:tokens`, `build:styles`, `typecheck`, **27 / 27** Node unit tests, catalog Vite build, `build:react`, `build:examples`, `build-styles --check`, `build-registry --check`), `npm run pack:all`, `npm run check:packages` (`verified`), and `npx playwright test` (**43 / 43**) all passed. |

## Release · 1.1.0 · 2026-12-02

Converged visual-language presentation (**6 core production + 7 archived compatible**), completed the Agent UI suite (`UiCodeBlock`, `UiSlashCommandMenu`, `UiAgentPlanBar`, `UiMessageFeedback`), added `tokens.getChartPalette()`, business productivity tools (`UiChartCard`, `UiKeyValueEditor`, `UiBulkActionBar`), 5-variant SVG illustrations on `UiEmptyState`, 6 more zero-dependency React core primitives (`UiAccordion`, `UiBreadcrumbs`, `UiCommand`, `UiTagsInput`, `UiFilePicker`, `UiAsyncState`), and automated tag release workflow (`.github/workflows/release.yml`). Totals: **87 Vue + 70 React = 157** production exports.

| Area | Change & Result |
| --- | --- |
| Token & Language convergence | Added `getChartPalette(options)` to `@ai-design-system/tokens` (tested across light/dark modes); split `compositionChoices.design` into `coreDesignChoices` (6) & `extendedDesignChoices` (7) with collapsible picker in `LanguagePicker.vue` and `geist` default for `ui brief --page ai`. |
| Vue & React components (**157** exports) | Unified all 6 packages at `1.1.0`; Vue **80 -> 87** & React **57 -> 70** (while keeping `@radix-ui/react-slot` as `@ai-design-system/react`'s sole external runtime dependency). |
| GitHub Release & Workshop | Added `.github/workflows/release.yml` for tag-triggered `check` -> `pack:all` -> `check:packages` -> skill ZIP + GitHub Release attachments; updated `AiExamples.vue`, `OverviewExamples.vue`, `registry/{usage.mjs,tasks.json}`, and `skills/ai-design-system/`. |
| Source & Node checks | `npm run build:styles` (8 outputs), `npm run build:registry` (157 components), `npm run check` (`build:tokens`, `build:styles`, `typecheck`, **27 / 27** Node unit tests, catalog Vite build + 8 font OFL notices, `build:react`, `build:examples`, `build-styles --check`, `build-registry --check`), and `npm run ui -- doctor` (`state: "ready"`, `components: 157`) passed. |
| Independent package & browser checks | `npm run pack:all` & `npm run check:packages` packed all 6 `1.1.0` tarballs (`"state": "verified"`, clean isolated Vue/React consumer builds); `npx playwright test` **43 / 43** passed (Chromium / Edge) including expanded archived language switching, reload persistence, and Agent plan/code/slash/feedback interactions. |

## Release · 1.0.0 · 2026-12-02 (pushed to origin/main)

Converged architecture and cross-framework parity for `v1.0.0` (`@ai-design-system/{tokens,styles,effects,stream,ui,react}`, **80 Vue + 57 React = 137** exports): modular style sources (`packages/styles/src/*` -> `core.css`, `ai.css`, and Tier-1 per-language `languages/*.css`), dual-framework 5-component Agent UI suite (`UiAgentShell`, `UiChatMessage`, `UiThinkingBlock`, `UiApprovalCard`, `UiCitationList`), React parity for 8 core primitives with zero new third-party runtime dependencies, business/mobile components (`UiStatCard`, `UiFilterBar`, `UiDateRangePicker`, 5-variant `UiBottomNav`), `UiSurface`/`UiBackdrop` contract parity, and `npm run ui -- sync`.

| Area | Change & Result |
| --- | --- |
| Style modularity & contracts | Split `packages/styles/src/{core-base,ai-base,business,agent}.css` built via `scripts/build-styles.mjs` into `core.css`, `ai.css`, and 6 Tier-1 `languages/*.css` (`base`, `geist`, `astryx`, `carbon`, `atelier`, `glass`); added `material`/`decoration`/`glassVariant` to React `UiSurface`, `retryKey` to Vue `UiBackdrop`, and `/src/ai/` scanning to `scripts/build-registry.mjs`. |
| Vue & React components (**137** exports) | Unified all 6 packages at `1.0.0`; Vue **71 -> 80** (`UiAgentShell`, `UiChatMessage`, `UiThinkingBlock`, `UiApprovalCard`, `UiCitationList`, `UiStatCard`, `UiFilterBar`, `UiDateRangePicker`, `UiBottomNav`) and React **40 -> 57** (8 zero-dep core primitives `UiToastProvider`/`useToast`/`UiAvatar`/`UiSeparator`/`UiCopyButton`/`UiSkeleton`/`UiProgress`/`UiDropdownMenu`/`UiCombobox`, 5 Agent UI components, and 4 business/mobile components). |
| CLI `ui sync`, workshop & portable Skill | Added `npm run ui -- sync --target <dir> [--mode tgz|css] [--framework <vue|react>] [--dry-run]`, updated `ui brief` (`ai` & `admin`), `registry/{usage.mjs,tasks.json}`, workshop demos (`AiExamples.vue`, `OverviewExamples.vue`), and `skills/ai-design-system/`. |
| Source & Node checks | `npm run build:styles` (8 CSS outputs), `npm run build:registry` (137 components), `npm run check` (`build:tokens`, `build:styles`, `typecheck`, **27 / 27** Node unit tests, catalog Vite build + 8 font OFL notices, `build:react`, `build:examples`, `build-styles --check`, `build-registry --check`), and `npm run ui -- doctor` (`state: "ready"`, `components: 137`) all passed. |
| Independent package & browser checks | `npm run pack:all` & `npm run check:packages` packed all 6 `1.0.0` tarballs to `dist/packs/` (`"state": "verified"`, isolated Vue/React consumer builds); `npx playwright test` passed **43 / 43** (`3.5m`, Chromium / Edge) including Agent shell mode switching and approval flow. |

## Release · 0.9.0 · 2026-12-02 (pushed to origin/main)

Integrated `refero-design` design-craft governance (reference lock, decision ledger, token role discipline, anti-AI-slop gates, balanced display typography, honest media slot placeholders) and structural learnings from Refero Styles, Scrolltide, Scroll Shaders, CTA Gallery, and Footer Design across `@ai-design-system/{tokens,styles,effects,stream,ui,react}`, CLI, workshop, and portable skill.

| Area | Change & Result |
| --- | --- |
| Original WebGL shaders (`@ai-design-system/effects`) | Added original `fluid` and `flutedGlass` (`fluted-glass`) GLSL fragment shaders with `progress` uniform transition, pointer focus, `prefers-reduced-motion` pause, and CSS static fallbacks in `packages/styles/effects.css`. |
| Vue & React components (**111** exports) | Unified all 6 packages at `0.9.0`; expanded Vue exports from 69 to **71** and React exports from 38 to **40** by adding cross-framework `UiCtaBand` (`split/centered/banner` × `plain/tinted/contrast`) and `UiSiteFooter` (`columns/minimal/wordmark` with safe external links), plus `text-wrap: balance`, `65ch` `.ui-text-pretty`, `.ui-overline`, `.ui-tabular-nums`, and `.ui-media-slot` in `packages/styles/core.css`. |
| CLI, registry & portable Skill | Added `npm run ui -- brief --framework <vue|react> --page <landing|admin|settings|ai|auth> [--design <name>] [--raw]` to output reference locks, component lists, decision ledgers, and anti-AI-slop checklists; reinforced `ui prompt` with 60/30/10 & token-role checks; updated `registry/usage.mjs`, `registry/tasks.json`, `AssetExamples.vue`, `OverviewExamples.vue`, and `skills/ai-design-system/`. |
| Source & Node checks | `npm run build:registry`, `npm run check` (`build:tokens`, `typecheck`, **27 / 27** Node unit tests, catalog Vite build + 8 font OFL notices, `build:react`, `build:examples`, `build-registry --check`), and `npm run ui -- doctor` (`state: "ready"`, `components: 111`) / `ui brief` passed. |
| Independent package & browser checks | `npm run pack:all` & `npm run check:packages` packed all 6 `0.9.0` tarballs to `dist/packs/` (`"state": "verified"`, clean isolated Vue/React consumer builds); `npx playwright test` passed **43 / 43** (Chromium / Edge) covering `React 40 个组件`, responsive layouts, reduced motion, and workshop interactions. |

## Release · 0.8.0 · 2026-12-01

Absorbed and code-converged all 23 user-shared Douyin UI/UX & AI-design references (22 unique entries + 1 duplicate short link `hv67X-x3hv8`), closing structural geometry, motion easing, cross-framework feedback parity, and host-adaptation rules across tokens, styles, Vue/React packages, registry, CLI, and docs.

| Area | Change & Result |
| --- | --- |
| Package & token geometry | Unified root and all 6 workspace packages (`tokens`, `styles`, `effects`, `stream`, `ui`, `react`) at `0.8.0`; added fixed icon container steps `16/24/32/40px` (`--ui-icon-sm/md/lg/xl`, `getNativeTokens().iconSizes`), completed `4/8px` spacing grid (`space-5: 20px`, `space-10: 40px`), added concentric radius derivation (`--ui-inner-radius`, `radii.inner`, `.ui-concentric`, `.ui-panel-inset`), first-line icon vertical alignment helpers (`.ui-media-list`, `.ui-media-row`), and 5 semantic motion easing curves (`ease-in`, `ease-out`, `ease-in-out`, `ease-spring`, `linear`). |
| Vue & React components (107 exports) | Expanded Vue exports from 68 to **69** and React exports from 32 to **38**: added cross-framework `UiPopconfirm` (completing `Tooltip -> Toast -> Alert -> Popconfirm -> Dialog/Drawer`); added `block` (multi-line height-adaptive wrapping) and cancellable `holdDuration` / `holdConfirm` progress bar to both Vue & React `UiButton` (plus React `loading` parity); added `UiMetadataList`, `UiNumberInput`, `UiSettingsSection`, `UiTooltip`, and `UiPopover` to `@ai-design-system/react`. |
| Registry, CLI, Skill & Docs | Expanded `registry/usage.mjs` search tags with 16 motion keywords and `popconfirm`; updated `scripts/ui.mjs prompt` with `tokens.css` + `layered.css` guidance and added `npm run ui -- install` to generate `pnpm.overrides` offline tarball configs; auto-cleaned prior tarballs in `pack:*`; updated `InstallGuide.vue`, `DesignComposer.vue`, `docs/integration.md`, `skills/ai-design-system/references/integration.md`, and `packages/tokens/README.md`; recorded all 23 references in `docs/design-absorption.md`. |
| Consumer hardening & CSS layering | Scoped root font-size via `.ui-theme:not(:root), :where(:root.ui-theme) body` so global `html.ui-theme` preserves host `1rem`; lowered `core.css` reset selectors to `:where(.ui-theme)` and colocated `data-tone="info"` rules; added `./tokens.css` and Tailwind CSS v4 `./layered.css` exports across `@ai-design-system/{styles,ui,react}`; unified Vue 7-portal (`portalThemeProps`) and React 4-portal (`useUiPortalThemeProps`) global `html.ui-theme` inheritance without reverting dark/palette mode; expanded React `UiThemeOptions`/`themeAttributes` (`material`, `glassVariant`, `transparency`, `decoration`, `buttonFeel`), defaulted React `UiButton` `type="button"`, added scroll/resize repositioning on `UiTooltip`/`UiPopover`/`UiPopconfirm`, and added `className` forwarding to React AI components. |
| Source & Node checks | `npm run build:registry`, `npm run check` (`build:tokens`, `typecheck`, **26 / 26** Node unit tests, catalog Vite build + 8 font OFL notices, `build:react`, `build:examples`, `build-registry --check`), and `npm run ui -- doctor` (`state: "ready"`, `components: 107`) / `ui install` all passed. |
| Browser regression | `npm run test:browser` passed **43 / 43** (Chromium / Edge), covering the new `UiPopconfirm` + `UiButton` hold-duration journey, updated `InstallGuide.vue`, and `tests/composition.spec.ts` CDP initialization (`prefers-reduced-transparency: no-preference`). |
| Independent package check | `npm run check:packages` packed all 6 `0.8.0` tarballs to `dist/packs/` (`"state": "verified"`), verified isolated `.consumer-check` installation, byte-for-byte source parity, and Vue/React consumer typechecks + production builds (0 `.tgz` files at repo root; prior `0.7.0` tarballs cleaned from `dist/packs/`). |

## Release · 0.7.0 · 2026-11-29 (pushed to origin/main)

Converged the repository into layered, consumer-ready packages and cleaned up legacy local clutter across `packages/*`, `apps/catalog`, `scripts/*`, and docs.

| Area | Change & Result |
| --- | --- |
| Package & CSS layering | Unified all 6 workspace packages (`tokens`, `styles`, `effects`, `stream`, `ui`, `react`) at `0.7.0`; consolidated 16 fragmented CSS files into 5 layers (`core.css`, `languages.css`, `effects.css`, `ai.css`, `studio.css`, plus `components.css` compatibility alias); added subpath exports (`./core`, `./ai`, `./effects`, `./studio`) and externalized internal `@ai-design-system/*` dependencies in `packages/ui/vite.config.ts`. |
| Showcase & font decoupling | Moved the 16 interactive design cases (`DesignCase.vue`, `design-cases.ts`, `design-cases.css`) out of `@ai-design-system/ui` / `styles` into `apps/catalog/src/cases/`; removed all 8 `@fontsource*` packages from `@ai-design-system/ui` `dependencies` into root `devDependencies` (workshop `apps/catalog/src/fonts.css` retains static font declarations while core packages carry zero font dependencies). |
| Vue & React exports | Organized `packages/ui/src/` into 11 domain folders (68 production Vue exports); expanded `@ai-design-system/react` from 18 to 32 components (`UiBadge`, `UiPanel`, `UiAlert`, `UiEmptyState`, `UiField`, `UiSelect`, `UiCheckbox`, `UiSwitch`, `UiRadioGroup`, `UiTabs`, `UiDialog`, `UiDrawer`, `UiPagination`, `UiDataTable`) with shared `.ui-*` CSS and portal theme propagation. |
| Source & Node checks | `npm run build:registry`, `npm run check` (`build:tokens`, `typecheck`, 16/16 Node tests including React SSR/subpath/table-model checks, `build` with 8 font OFL notices, `build:react`, `build:examples`, `build-registry --check`), and `npm run ui -- doctor / list --layer core / show` all passed. |
| Browser regression | `npm run test:browser` passed **42 / 42** in 5.1 minutes (Chromium / Edge) after fixing Vue 3.5 `useId()` async-boundary collisions (`CatalogNavigation.vue`, `UiRadioGroup.vue`, `UiPinInput.vue`), restoring shared workshop layout rules to `library.css`, and updating the dynamic React component count check. |
| Independent package check | `npm run check:packages` packed all 6 `0.7.0` tarballs to `dist/packs/` (0 `.tgz` files left at repo root), verified isolated installation in `.consumer-check`, byte-for-byte file match, and Vue/React consumer typechecks + production builds. |
| Legacy hygiene | Archived 42 local `.git/info/exclude` leftovers (legacy `catalog/`, `packs/`, old screenshots/acceptance docs, obsolete `server/catalog-*` & `design-stream*`, `tests/catalog.test.mjs`) to `lab/ops/design-assets-legacy-archive-20261129/` while preserving `server/task-demo.mjs` and local `codex/design-assets` history. |

## Navigation update · 2026-11-17

The workshop now uses overview/page-case entries, four collapsible asset categories and a separate installation footer. Desktop and mobile use the same component and route map; existing hash links remain valid. Packages, versions and release assets are unchanged.

- `npm run check` passed, including typecheck, 20 local Node checks, production/example builds and registry validation. Source fingerprints were rechecked after browser review.
- Seven affected catalog journeys passed, including keyboard collapse/current-group indication, history reopening, a 600px-high desktop, mobile drawer dismissal/focus return, enlarged type, reduced motion, color examples and retained case state. The narrow-screen test's selector needed correction to find links inside a collapsed group; its rerun passed.
- Eight additional component/motion journeys passed. Their navigation helper now waits for the rendered menu before deciding whether to expand a category, avoiding an initial-load race that could close the default group.
- Actual desktop and 390px mobile navigation were visually inspected. Selecting a mobile destination closes the drawer, and reopening expands its current category. No console errors were reported. The README case screenshot was refreshed from the running workshop.

Browser evidence is Chromium/Edge only. These navigation checks do not expand the platform or package-consumption guarantees below.

## Release · 0.6.0 · 2026-11-17

Added the original Astryx-inspired visual language, Vue number input and metadata list, and card/segmented variants of the existing radio group. Shared CSS/tokens also serve the existing React controls. Totals: 69 Vue / 18 React exports and 13 visual languages.

| Check | Result |
| --- | --- |
| Source | Registry generation, typecheck, 20 local Node checks (13 public), Vue/React and example production builds passed |
| Browser regression | 40 of 41 passed in the full run. The remaining test pinned the previous React tarball version; it now checks the current package version. All seven affected catalog/choice journeys passed on rerun |
| Controls | Quantity boundaries, clamped input, empty/error recovery, disabled/readonly, German decimal format, wheel stability, native required validity, radio keyboard selection, disabled choices, summary/preview agreement, Escape and focus return |
| Composition | Palette remains independent; nested local language overrides retain their geometry. Dark mode, 120% text, reduced motion, 320/390/768/1280px layouts and dialog bounds checked; missing metadata differs from zero |
| Visual review | Actual light controls and a 390px dark enlarged-type page inspected; summary stacks in narrow containers. Screenshot in the README comes from the running workshop |
| Distribution | Six tarballs independently installed and compared file by file, with Vue/React typecheck and production builds. The Vue consumer imports both new controls and card choices; the React consumer uses the shared Astryx language |
| Skill | Existing visual-language and interaction references updated; structure validator passed |

The new numeric/choice/metadata interfaces are Vue-only. They do not install Astryx, StyleX or its assets. Browser checks use Chromium/Edge; they do not establish Safari/Firefox or native/Next.js/Electron runtime support. Configuration prices are labeled demo estimates, with no payment or order creation.

## Catalog and Skill update · 2026-11-17

This update changes the workshop, reuse guidance and portable Skill. The six published component packages retain their 0.5.0-release versions and APIs; the latest Skill is in `skills/ai-design-system` on main, while the v0.5.0 release ZIP remains that release's snapshot.

| Check | Result |
| --- | --- |
| Source and production build | `npm run build:registry` and `npm run check` passed: typecheck, 20 local Node tests (13 public and seven private historical checks), Vue/React/example builds and registry fingerprints. `ui doctor` reports ready with 67 Vue / 18 React exports |
| Browser regression | 38 scenarios covered: 36 passed in the full run. Two old selectors assumed visible desktop navigation and a single portal; updated them for the mobile drawer and the named dialog, then both passed on targeted rerun |
| Case journey | Search by interaction/component, category filtering, direct detail URL, refresh and browser history; returning retains list position, filters and focus. No-results and missing-entry views have working recovery |
| Preview and reuse | Switching preview/code preserves iframe drafts and selected viewport. Clipboard rejection exposes retry; successful retry copies the actual Vue case code |
| Mobile and text growth | Drawer selection, Escape and focus return; installation page checked at 320/390/768/801/1280px without page overflow. Long German actions at 120% type retain full labels and click behavior at 390/768/1280px |
| Visual review | Actual 390px grouped navigation, dark React installation guide and enlarged long-label buttons inspected. README case image recaptured from the running workshop |
| Portable Skill | Structure validator and relative-link checks passed. Layout rules now cover translations, concise functional copy and asset browsing; integration guidance requires actual framework/API/dependency inspection |

The workshop's case compositions remain Vue-only, and case actions remain browser simulations. Package consumption evidence below is from the unchanged 0.5.0 packages; this catalog update does not claim new native, Next.js or Electron host validation.

## Release · 0.5.0

Verified locally on 2026-11-15. Tutorial videos supply interaction and layout lessons; they are not gallery entries. The separate case library contains 16 original page compositions informed by the pinned awesome-design-md revision.

| Check | Result |
| --- | --- |
| Current source and registry | `npm run build:registry`, `npm run check` passed after the final viewport input and gallery layout changes; 67 Vue and 18 React exports |
| Node checks | 20 passed locally, including seven private historical catalog checks; the public suite contains 13 |
| Existing browser regression | 33 passed initially; the form-save flow exposed a field-label collision introduced by the settings example. The example label was made specific and the affected regression passed on rerun |
| Settings interaction | Failure retains input, switching category retains drafts, retry saves, discard restores the saved values, and dependent reminder controls disclose when enabled |
| Cases | All 16 inspected at narrow widths; a mobile canvas object overflow was repaired. Build failure/retry, task move/undo, AI stop with retained input, and separate channel drafts exercised directly |
| Responsive frame | 1440 → 390 and custom 823 CSS-pixel iframe widths retain destination search and favorites; orientation swaps dimensions without resetting the example. The frame's body measured 823px with no horizontal overflow at that width |
| Six packages | Independently installed and compared file by file with the final tarballs; Vue/React consumer typechecks and builds passed. The installed Vue package's settings binding, readable text effect and case failure/retry were exercised in the browser with no console errors |
| Portable skill | Structure validator passed; layout/disclosure guidance is linked from the skill; tutorial lessons and complete cases have separate owners |

The responsive frame changes a real iframe layout viewport; presentation scaling is reported separately. It does not emulate device pixel ratio, native browser chrome or mobile hardware. All case content and asynchronous actions are local simulations. New cases, settings and motion components are Vue implementations; the React package shares updated styles, not those new Vue APIs. Package installation and publication evidence is recorded with the release.

## 0.4.1 baseline

Verified locally on 2026-11-14, Windows / Edge Chromium. This records the tested boundary, not a promise of compatibility with every host.

| Check | Result |
| --- | --- |
| TypeScript, Vue declarations, Vue/React/example production builds | Passed `npm run check` |
| Public Node tests | 13 passed: SSE framing/replay/cancel, files, tables, token mappings and contrast. The local run also included seven private historical catalog tests, excluded from this release. |
| Browser regression | 34 passed: forms and retry, clipboard failure, keyboard menus, draft protection, focus return, table selection, narrow screens, visual language geometry, real font loading, glass transparency/fallback, interruption and reduced motion |
| AI and task logs | Simulated stream interruption/resume, cancel/restart, retained drafts, suggestion recovery, distinct follow/connection/task states verified in Vue and React |
| Original studio | Workstation selection retains each member's note; 390px viewport has no page overflow |
| Six tarballs | Independently installed; every installed file matches packed source; Vue/React consumer typecheck and production build passed |
| AI registry | 62 Vue and 18 React components; `ui doctor` ready; export/declaration/source fingerprint validation passed |
| Portable skill | Skill structure validator passed; references contain no machine-specific paths |
| Pages build | Built with `BASE_PATH=/AI-Design-System/`; deployment status is visible in GitHub Actions |

README images were captured from the runnable workshop. The Pages workflow repeats the public source checks on Linux / Node 24 before deployment.

## 0.4.1 asset correction

The administrator reference is a centered dark form over a four-plane scanning tunnel. It is now separate from the split character login. The OHLAOO homepage uses its original ribbon/sphere/helix/rings/galaxy coordinates; `particle-field` is distinct from the 64-dot `particles` background. Console-form recipe CSS is distributed in the shared styles package.

On 2026-11-14, local type/Node/build/registry checks passed, followed by five affected browser regressions. Direct browser checks exercised all five shapes, rapid retargeting, pause and reduced-motion shape selection, WebGL loss/restoration, 16,000/5,000 initial point counts, retained form input when switching examples, and 390px layouts without page overflow. README screenshots show the running components. The final six tarballs were independently installed, compared file by file, and built as Vue/React consumers. Both installed consumers then passed layout/background switching, shape progress, retained draft, reduced-motion and narrow-screen browser checks. The existing Vite consumer needed a force restart to discard its old dependency prebundle after package replacement.

The 34-test total above describes the 0.4.0 baseline; 0.4.1 reran the five affected regressions and the new effect/consumer interactions, not that entire baseline suite. Motion screenshots are not frame-rate benchmarks. Production login and original business sites were not changed.

## Reproduce

```sh
npm ci
npm run build:registry
npm run check
npm run test:browser
npm run check:packages
```

Browser checks use installed Edge on Windows, or Playwright Chromium elsewhere. Install Chromium with `npx playwright install chromium` if needed, or set `UI_BROWSER_EXECUTABLE` to a compatible browser. Package checks install tarballs into the ignored `.consumer-check` directory; they do not use workspace source aliases.

## Limits

AI answers and task logs on the site are browser simulations: no model, backend job or shell command runs. The separate stream client is tested with a local network fixture. Production authentication, business cancellation and persistence remain the consumer's responsibility.

Next.js SSR/hydration, third-party Electron hosts, native Uni-app and React Native controls have not been run in this repository's CI (desktop WebView2 frameless drag and auto-hide scrollbars were exercised in the companion `ohlao-ops` host). Native support currently means token mappings. Safari/Firefox liquid refraction is not established by Chromium testing; fallback behavior and high-transparency contrast require target-page review. See [platforms.md](platforms.md).
