# Changelog

All notable changes to **Craft UI** (`@ai-design-system/*`, by OHLao) are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to Calendar Versioning (`YY.MDD.N`, strict SemVer 2.0.0 without leading month zero — e.g. `26.1230.4` → `27.101.1`, lockstep across all 6 `@ai-design-system/*` packages; migrated from `1.45.4`).

## [27.102.3] - 2027-01-02

### Fixed (Workspace Lockfile Alignment & Release Gate Escalation)

- **Lockfile Alignment Gate (`package.json`, `package-lock.json`)**: Aligned `package-lock.json` workspace entries with `27.102.3` via `scripts/bump-version.mjs --include-lockfile` and elevated `node scripts/bump-version.mjs --check --include-lockfile` into the root `npm run check` gate so version/lockfile drift is caught locally before tagging. Includes all `27.102.2` pure-delta theme slices (`languages/shared.css` + 12 pure-delta `languages/<design>.css`), adapter `./languages/*.css` proxies, lean `layered-core.css`, and `pickAppearanceBundles` / `resolveAllowedThemePack` helpers.

## [27.102.2] - 2027-01-02

### Added & Changed (Pure-Delta Theme Slices, Lean `layered-core.css`, Adapter `./languages/*.css` Re-exports & Theme Convergence Helpers)

- **Deduplicated Pure-Delta Theme Slices (`scripts/build-styles.mjs`, `packages/styles/languages/*`)**:
  - Extracted the ~20 KB shared visual-language/material/glass foundation into a single `@ai-design-system/styles/languages/shared.css`, turning all 12 `languages/<design>.css` slices into pure incremental deltas (**~0.5–11 KB** each instead of ~22–31 KB) with zero repeated base CSS across multi-theme or lazy-loaded hosts.
  - Auto-generated and `--check`-verified 1-line CSS re-export proxies under `packages/react/languages/*.css` and `packages/ui/src/languages/*.css` (`./languages/*.css` subpath export + `sideEffects: ["**/*.css"]`) so Vue and React hosts can import single theme deltas straight from their framework package.
- **Lean Tailwind v4 Entry (`layered-core.css`)**:
  - Added `@ai-design-system/{styles,react,ui}/layered-core.css` bundling only `tokens.css + core.css + languages/shared.css` + top-level `@property` rules (excluding `ai.css`, `kinetic.css`, `desktop-shell.css`, `effects.css`, `studio.css`, and all-12 `languages.css`), guarded by `scripts/check-css-layers.mjs` and `tests/architecture-layers.test.mjs`.
- **Per-Product Theme Convergence Helpers (`@ai-design-system/tokens/appearance-presets`, re-exported by `@ai-design-system/{react,ui}/primitives`)**:
  - Added `pickAppearanceBundles(ids)` to declaratively build an allowlisted `UiAppearancePicker` bundle set per product, and `resolveAllowedThemePack(idOrAlias, allowedIds, fallbackId)` to migrate legacy persisted `localStorage` themes cleanly onto the host's allowed palette/design subset.

## [27.102.1] - 2027-01-02

### Added & Changed (10th Iron Law: Micro-Data Hierarchy, Semantic Metric Encoding, Tag/Badge Discipline, Upgraded Dual-Framework `UiStatCard` & `unslop-dashboard` Mechanisms)

- **10th Interaction, Copy & Information-Architecture Standard (`DESIGN.md`, `skills/ai-design-system/*`, `scripts/lib/ui-engine.mjs`, `packages/cli`)**:
  - Upgraded Craft UI's 9 standards to **10 standards** (`interactionStandards` in `ui brief` / `design_brief`, `llms.txt`, and `design://contract`), locking in the 5 hard micro-data rules: mandatory 2–4 CJK eyebrow binding above every big KPI, 4-tier visual gravity (`L1` primary value / `L2` standalone sub-KPI slots / `L3` entity identity & single CTA / `L4` verb-bearing freshness timestamp, banning heterogeneous `·` middot soup), single-meaning single-language zero-echo, business-object-first hiding raw hashes/UUIDs/paths/skin IDs/teaching filler, and all-zero breakdown collapse with unified `$41,366.60` `tabular-nums` formatting.
  - Added 4 professional data guardrails (3-state numerical honesty `0` ≠ `—` uncollected ≠ `error`, exception-first breakout from collapsed sections, mandatory comparison baseline + polarity on deltas, unit/decimal subordination), the **7-Role Semantic Metric Encoding** table (bare text vs `UiStatCard` / `UiQuotaGauge` / `UiBulletBar` / `UiProportionBar` / `UiSparkAreaChart` / `UiBadge`), **Tag vs Badge discipline** (`<=2` colored pills/card, small-radius `4–6px` read-only badges, plain gray sidebar counts, silent normal states), and **6 mechanisms absorbed from `yasirnoori/unslop-dashboard` (MIT)** (Data-Preservation Inventory, 5-layer fix order `Space → Color → Icons → Type → Charts`, Squint Test, Searchable-ID rule, neutral strong hero ink, and no fake sparklines without real series).
- **3 Deterministic Static Audit Rules in `ui audit` / `design_audit` & `ui optimize` (`scripts/lib/ui-engine.mjs`, `tests/ui-cli.test.mjs`)**:
  - Added `middot-metadata-soup` (precision-targeted at heterogeneous metric + timestamp middot soup with 0 false positives on peer pairs like `中文 · 14px` or `CN-SH · JP-TYO · SG-01`), `bare-copy-filler` (catches `点击编辑配置` / `点击右侧刷新` filler & exposed internal skin IDs), and `decorative-english-status-in-zh` (catches decorative `ACTIVE` / `STANDBY` / `NATIVE CHANNEL` / `OFFICIAL OAUTH` in Chinese UIs while preserving `PRO` / `MCP` / `Responses` and TS types).
- **Dual-Framework `UiStatCard` Structural Upgrade (`packages/ui/src/data/UiStatCard.vue`, `packages/react/src/core/business.tsx`, `packages/styles/src/business.css`)**:
  - Added backward-compatible L1–L4 semantic props across Vue 3 and React 18/19: subordinated `prefix` (`$` / `¥`), `subMetrics` (L2 independent Key-Value chips), `baseline` (comparison period paired with `delta`), `syncedAt` (L4 verb-bearing freshness slot), `statusBadge`, 3-state numerical honesty (`status: "ready" | "uncollected" | "error"` rendering `—` + `尚未同步` for `null` instead of faking `0`), and zero-dependency SVG micro-chart variants **`sparkVariant: "area" | "dots" | "ticks"`** with `sparkFocusRange` focus highlighting and `sparkNote`.

## [27.101.3] - 2027-01-01

### Fixed (Single-Edge Toast/Menu Glass Corners, Donut-Scoped `liquid-glass.css`, Catalog Lazy Font Loading & 60/60 Ubuntu CI Playwright Parity)

- **Clean Single-Edge Toast & Dropdown Menu Corners (`packages/styles/src/primitives/feedback-and-data.css`, `packages/styles/src/liquid-glass.css`)**:
  - Replaced the corner-bending `border-left: 3px solid` tone stripe on `.ui-toast[data-tone]` with a pure-token inset vertical pill `::before` bar (`inset-block: var(--ui-space-2)`, `inset-inline-start: var(--ui-space-2)`, `width: var(--ui-radius-xs)`) and tightened compact toast/menu corner radius to `min(var(--ui-panel-radius), calc(var(--ui-radius-lg) + var(--ui-radius-sm)))` (`<= 14px`) with `corner-shape: round`.
  - Added `corner-shape: inherit` to `.ui-liquid-glass::after` and glass panel/dialog/popover specular rims so `::after` never paints a circular arc inside a squircle host, and removed the redundant `::after` mask overlay from `.ui-toast` and `.ui-menu` to eliminate double-edge and scrollable-menu rim artifacts.
- **Donut-Scoped Liquid Glass Isolation (`packages/styles/src/liquid-glass.css`)**:
  - Scoped liquid/glass theme rules inside `@scope (.ui-theme[data-ui-material="liquid"], .ui-theme[data-ui-design="glass"]:not([data-ui-material="solid"])) to (.ui-theme)` so nested `<UiTheme material="solid">` or alternate design overrides stay opaque and never inherit parent glass fills or specular borders.
- **Catalog & CI E2E Stability (`apps/catalog/src/DesignComposer.vue`, `apps/catalog/src/examples/NavigationExamples.vue`, `playwright.config.ts`, `tests/*.spec.ts`)**:
  - Wired `ensureCatalogFont` watcher in `DesignComposer.vue` so switching body/heading fonts inside the interactive composer loads dynamic webfont chunks on demand; removed the redundant `settings-demo-card` full-row span on the 8th card in `NavigationExamples.vue` to eliminate the orphan half-row grid hole on `/#navigation`.
  - Stabilized cross-OS Playwright assertions (`prefers-reduced-transparency: no-preference`, resizable drag viewport alignment, hash navigation wait, and single CI retry), achieving **60/60 green** on GitHub Actions Ubuntu Chromium `browser-e2e`.

## [27.101.2] - 2027-01-01

### Added & Changed (Route B Community Open-Source Architecture: Radix React Overlay Parity, Standalone `@ohlao/craft-ui` CLI/MCP Package, CI Playwright E2E Gate & Core-30-First Positioning)

- **Headless Overlay Parity Between Vue (`reka-ui`) and React (`@radix-ui/react-*`) (`packages/react/src/overlay/overlays.tsx`, `packages/react/src/navigation/navigation.tsx`, `packages/styles/src/primitives/overlays-and-tables.css`)**:
  - Migrated React's 5 core floating/modal primitives (`UiDialog`/`UiDrawer`, `UiPopover`, `UiPopconfirm`, `UiDropdownMenu`, `UiTooltip`) from hand-rolled overlay stack / scroll lock / positioning boilerplate (`-376` net LOC) to official `@radix-ui/react-{dialog,popover,dropdown-menu,tooltip}`, bringing WAI-ARIA focus trapping, background inerting, layered `Escape` dismissal, and collision-aware viewport positioning to full parity with Vue's `reka-ui` layer while preserving 100% prop, class, and `UiTheme` portal compatibility.
- **Publishable Public Packages & Standalone Zero-Dependency CLI/MCP (`packages/cli` → `@ohlao/craft-ui`, `packages/*/package.json`, `.github/workflows/release.yml`)**:
  - Added zero-dependency workspace package **`@ohlao/craft-ui`** (`packages/cli`, exposing short `craft-ui` and `craft-ui-mcp` binaries; unscoped `craft-ui` is occupied on npm since 2023) bundled with prebuilt `registry/manifest.json`, `llms.txt`, `DESIGN.md`, and W3C DTCG tokens so `npx @ohlao/craft-ui brief/find/show/audit/optimize/mcp` executes standalone outside the monorepo (verified in isolated `check:packages` sandbox).
  - Removed `"private": true` and added `"publishConfig": { "access": "public" }` across all 7 workspace packages (`@ai-design-system/{tokens,styles,effects,stream,ui,react}` + `@ohlao/craft-ui`), and added an OIDC Trusted Publishing (`--provenance --access public`) job in `.github/workflows/release.yml` gated on `vars.ENABLE_NPM_PUBLISH == 'true'`.
- **CI Browser E2E Gate & Deterministic Doc/Count Guardrails (`.github/workflows/ci.yml`, `tests/docs-version.test.mjs`, `tests/react-overlays.spec.ts`)**:
  - Wired `npm run test:browser` (Playwright Chromium) into `.github/workflows/ci.yml` as a required `browser-e2e` job; expanded `tests/react-overlays.spec.ts` to assert Radix `Dialog` Tab/Shift+Tab focus trapping + nested `UiPopconfirm` Escape restoration; fixed `tests/react-interactive.spec.ts` surface-decoration disclosure assertion.
  - Synced stale `602` counts in `docs/components.md`, `docs/mcp.md`, and GitHub repo description to `610` (`310 Vue + 300 React`), and locked manifest count alignment, CLI bin presence, and CI Playwright coverage in `tests/docs-version.test.mjs`.
- **Core-30-First Public Positioning & Honest Tiered Verification (`apps/catalog/src/HomeLanding.vue`, `README.md`, `README.en.md`)**:
  - Refocused homepage hero metrics (`30 Core Primitives / 4 Main Styles / 9 AI & MCP Tools`), defaulted the gallery tab to **Core 30**, isolated Tier 3 experimental widgets under **Labs / 动效**, and added an explicit 3-tier verification scope table across both READMEs.

## [27.101.1] - 2027-01-01

### Fixed & Added (Toast Portal Z-Order, Flush Glass/iOS Drawers, Mixed-Metric `UiStepper` Alignment, `.ui-stagger-in`, 4 Deterministic Downstream P0 Guardrails & Control/Modal Skill Rules)

- **Overlay Stacking, Flush Drawers & Mixed-Metric `UiStepper` (`packages/styles/src/*`)**:
  - Raised `.ui-portal:has(.ui-toast-viewport)` to `var(--ui-z-toast, 2400)` in `primitives/overlays-and-tables.css` so Toast notifications and undo bars never render behind later `UiDialog` / `UiDrawer` portals.
  - Preserved flush right/bottom `UiDrawer` border-radius and edge borders inside `@scope ios` and `glass` themes, and excluded `.ui-col-picker` / `.ui-ws-customizer-panel` from translucent glass popover overrides so column and workspace pickers stay crisp and legible.
  - Fixed `UiStepper[data-variant="dots"]` mixed-metric alignment in `workbench.css`: unified `.ui-stepper-metric` height (`--ui-space-35`), centered the `::before` connector line geometrically on the `20px` marker dot, and auto-compensated top spacing for steps without metrics whenever any sibling step displays a metric—eliminating staircase dot/line jogs across Vue 3 and React 18/19.
  - Added `.ui-stagger-in` L1 panel entrance utility (`primitives/tokens-and-surface.css`) with `--ui-enter` / `--ui-stagger-step` tokens and automatic `prefers-reduced-motion` / `motion="none"` opt-out.
- **4 Deterministic Downstream P0 Audit Guardrails (`scripts/lib/ui-engine.mjs`, `tests/ui-cli.test.mjs`)**:
  - Added a linear-time CSS block scanner and 4 deterministic guardrails to `ui audit --downstream` / `ui optimize` (escalated directly from cross-repo downstream audits):
    1. `undefined-ui-warn-token`: catches nonexistent `--ui-warn` / `--ui-warn-*` variables and directs consumers to canonical `--ui-warning*`.
    2. `dialog-overflow-hidden-clip`: catches ghost `.ui-dialog > .ui-dialog-body` selectors and unpaired `.ui-dialog` / `.dialog-content` `overflow: hidden` rules lacking an inner scroll container.
    3. `toast-below-overlay-z`: catches Toast hosts with hardcoded `z-index < 2200` (below `--ui-overlay-z`) and directs to `var(--ui-z-toast, 2400)`.
    4. `hover-button-vertical-shift`: catches `:hover` vertical `translateY(-px)` / scale-up shifts on button selectors (excluding inner icon micro-motion and `-50%` centering).
- **Portable `$ai-design-system` Skill Upgrades (`skills/ai-design-system/references/*`)**:
  - Codified the Overlay Placement Matrix (top-anchored `clamp(48px, 13vh, 112px)` for command/search/dynamic pickers, true-centered sticky flex-column `UiDialog` for short decisions, right `UiDrawer` for long details/forms), Single Primary CTA + `>= 28×28px` desktop icon hit-target + uniform footer button order, runtime `--ui-*` Canvas/SVG token reading, and Dashboard 6-motion / 6-layout routing.

## [26.1231.2] - 2026-12-31

### Added & Improved (Optical Button Padding, Conversion Funnel, Admin Table/Drawer/Filter 5-Pattern Suite, Workspace Customizer, In-Place Expandable Card & 5×7 Dot-Matrix Numerals)

- **L1 Optical Alignment & Concentric Media Geometry (`packages/styles/src/primitives/*`, `packages/styles/src/business.css`)**:
  - Added `--ui-btn-opt-shift` (scaling smoothly with `--ui-radius-control-capped`) and `:has(> svg)` asymmetric horizontal padding rules on `.ui-button` so leading/trailing icon buttons tighten on the concentric icon edge and compensate on the text edge without shifting total width or requiring per-button overrides.
  - Added concentric thumbnail helper `.ui-media-thumb` (`--ui-radius-media`), first-line icon anchoring on multi-line `.ui-toast`, and zeroed browser default `<figure>` horizontal margins on `.ui-bullet`, `.ui-proportion`, `.ui-mbar`, and `.ui-trend`.
- **Charts, Milestones & Telemetry Primitives (`@ai-design-system/{effects,ui,react}`, `602 → 610` verified exports: `310 Vue + 300 React`)**:
  - Added **`UiFunnelChart`** (Vue 3 + React 18/19, `./charts`) backed by `computeFunnelLayout`: responsive narrowing trapezoids, single-hue `colorMode="monochrome"` tonal ramp by default (optional `semantic`), direct value + step/overall conversion rate callouts, and hover/click/keyboard selection.
  - Extended **`UiStepper`** with compact `variant="dots"` milestone dot rail & per-stage `metric` ratios (e.g., `31/47`, mobile-safe `44px` minimum step width for 5-node 390px cards) and extended **`UiMetricBarChart`** with `sort="desc" | "asc"` and `colorMode="monochrome"`.
  - Added **`UiDotMatrixNumber`** (Vue 3 + React 18/19, `./domain`) backed by `computeDotMatrixLayout` (`5×7` pure-SVG vector dot-matrix numerals with ghost grid & semantic tones).
- **Admin List 5-Pattern Suite, In-Place Expansion & Workspace Customizer (`@ai-design-system/{ui,react}`)**:
  - Upgraded **`UiDataTable`** with `UiPopover`-portaled `columnConfigurable` (visibility toggle, drag & keyboard ↑/↓ reorder, reset), centered pill `floatingSelection` bar, `rowClickable` / `activeRowId`, and `.ui-cell-composite` identity cell helpers.
  - Upgraded **`UiFilterBar`** with `#tabs`/`tabs` status grouping and live `matchedCount` / `totalCount` readout; upgraded **`UiDrawer`** with `pager` (`↑ 上一条` / `current / total` / `下一条 ↓` + `[` / `]` / `Alt+↑↓` shortcuts).
  - Added **`UiWorkspaceCustomizer`** (`UiPopover`-portaled section visibility, drag/keyboard reorder, `comfortable`/`compact` density switcher, non-destructive reset) and **`UiExpandableCard`** (`overlay` / `inline` in-place expansion with `Esc` focus return), plus optional `tilt` (`<=4°`, reduced-motion safe) on **`UiSpotlight`**.
- **Catalog Showcase & Portable Skill Guidance (`apps/catalog/*`, `skills/ai-design-system/*`)**:
  - Updated `#data` live demos and component gallery previews for all 4 new components and upgraded admin table/drawer workflows; documented the admin list 5-pattern, admin home 6-step, optical button/media geometry, and chart restraint ("动完要停住", monochrome ramps, direct labeling) rules in `skills/ai-design-system/references/`.

## [26.1231.1] - 2026-12-31

### Added & Improved (`UiSplitArcChart`, `UiCalendarMonth` Schedule Mode & Impeccable 63-Rule Audit Pass)

- **Split Dual/Multi-Arc Circular Gauge (`UiSplitArcChart`, Vue 3 + React 18/19, `@ai-design-system/{ui,react}/charts`, `600 → 602` verified exports)**:
  - Added pure shared SVG geometry engine `computeSplitArcLayout` in `@ai-design-system/effects` (`packages/effects/chart-primitives.js`): symmetric 2-arc split rings separated by crisp 9/3 o'clock gaps (top arc sweeps L→R clockwise, bottom arc sweeps L→R counter-clockwise; generalizes to 3+ arcs), `stroke-linecap="round"`, zero-fill guard, optional `tone: "auto"` semantic thresholds (`remaining` / `usage`), subtle tinted inner hub ring + `#center`/`center` slot, and borderless recessed tabular readout tray with synchronized hover/focus cross-highlighting.
- **Compact Schedule & Reset Calendar Mode (`UiCalendarMonth`, Vue 3 + React 18/19, `@ai-design-system/{ui,react}/domain`)**:
  - Added shared calendar grid helpers `computeCalendarMonthGrid`, `formatCalendarMonthTitle`, and `getCalendarWeekdays` in `@ai-design-system/effects`.
  - Extended `UiCalendarMonth` (100% backward-compatible with `variant="grid"`) with `variant="schedule"`, compact 5-row layout, centered rounded-square day pills, `today` highlight + indicator dot, multi-tone semantic event dot markers (promoting marked outside-month reset dates to full contrast), localized `zh`/`en` headers & `subtitle`, and interactive bottom `legend` strip supporting series cross-highlighting with `UiSplitArcChart`.
- **Impeccable 63-Rule Technical & Accessibility Audit Fixes (`packages/styles/src/*`, `apps/catalog/src/*`, `DESIGN.md`)**:
  - Raised `.ui-table th` in `base.css` and `geist.css` from `.82em` / `.8em` (`10.66px`) to `var(--ui-font-caption)` (`12px`) and catalog brand version text from `10.5px` to `11px`, eliminating all `undersized-ui-text` warnings (`< 11px`).
  - Replaced `opacity: 0.42` on `UiCalendarMonth` outside-month cells with WCAG AA semantic `var(--ui-muted)` (fixing `2.6:1`/`3.7:1` contrast), ensured `>= 26px` WCAG 2.5.8 target heights on `UiSplitArcChart` readout rows and calendar legend items, softened the homepage `liquid` preview chip backdrop to pass `>= 4.5:1` AA contrast, and documented CraftUI's official CJK serif/calligraphy/mono font stacks in `DESIGN.md`.

## [26.1230.5] - 2026-12-30

### Improved & Fixed (Mobile-First Responsive Audit, Touch Craft & Multi-Viewport Polish)

- **Mobile Overlays, Touch Controls & Responsive Primitives (`packages/styles/src/*`, `packages/ui/src/*`, `packages/react/src/*`)**:
  - Upgraded `UiAppearancePicker` (Vue 3 & React 18/19) on mobile viewports (`<= 640px`) from a left-offset popover to a full-width centered bottom sheet with backdrop overlay, close button, `86dvh` scroll container, and auto-wrapping 4-column grid for `>= 5`-option segmented rows (e.g. 8 surface decorations).
  - Top-docked `UiCommand` / command palette dialogs near the top safe area on mobile (`<= 640px`) so on-screen soft keyboards never occlude search results; tightened `UiDialog` padding and `100dvh` bounds on narrow and short landscape viewports.
  - Hardened `UiDataTable` / `UiTable` horizontal touch scrolling with pure-CSS scroll edge shadows and mobile `nowrap` cells (preventing CJK single-character column wrap), fixed `UiSegmentedControl` / `UiTabs[data-variant="segment"]` `block` right-edge clipping, centered `UiNumberInput` value+unit pairs symmetrically, and enhanced `UiSwitch` disabled/off contrast.
  - Added `ResizeObserver`-driven responsive `viewBox` width and sparse X-axis ticks to Vue & React `UiLiveSpreadChart` so mobile axis labels stay crisp 1:1 instead of shrinking to illegible micro-text.
  - Fixed `UiToast` mobile full-width safe-area anchoring, hid desktop `kbd` shortcuts on coarse/mobile screens to eliminate orphan wraps, and boosted Liquid Glass / Frost toast surface legibility; enlarged `ink` (`geist`) slider thumbs on coarse pointers and thinned crowded narrow-screen slider ticks.
  - Converted `UiTextScramble` to CSS `inline-grid` stacking (preventing wrapped scramble frames from overlapping adjacent buttons), fixed `.ui-auth-console-card` missing `--ui-panel-fill` white-on-white contrast bug in light mode, expanded `UiPaginationDots` touch targets, made `UiViewportFrame` default to `390×844` phone preview on narrow screens, and tightened `UiAgentShell` mobile header/sidebar layout.
- **Workshop Mobile Navigation, Viewport Safe Areas & Permanent Guardrails (`apps/catalog/*`, `examples/*`, `tests/mobile-responsive.spec.ts`)**:
  - Added `viewport-fit=cover` across catalog and example HTML entrypoints; raised persistent sidebar breakpoint to `>= 1024px && height > 520px` (eliminating `844×390` landscape sidebar islands and merging dual 168px mobile headers into a single 53px sticky bar with single-line breadcrumbs).
  - Stabilized homepage live-stage header across theme switches (`0px` CLS), converted design-case 13-style strip and composer language picker to smooth horizontal scroll rails on mobile, unified 2-row `DemoCard` mobile headers, auto-scrolled active hub pills into view, fixed `switchViewFast` stale ViewTransition race, and added `tests/mobile-responsive.spec.ts` covering `375×667`, `390×844`, `768×1024`, and `844×390` viewports.

## [26.1230.4] - 2026-12-30

### Improved (1.36× Crystal Clear Liquid Glass Lensing, Refraction-First Filter Pipeline & Single Fresnel Rim)

- **Full-Scale `1.36×` Convex Optical Lensing (`packages/ui/src/motion/UiLens.vue`, `packages/react/src/primitives/primitives.tsx`)**:
  - Calibrated Vue `UiLens` and React `ReactLiquidLens` defaults to `depth: 0.44`, `bend: 1.08`, `zoom: 1.36`, `dispersion: 0`, raised displacement map `maxResolution: 256 → 384` to eliminate diagonal rim stair-stepping, and corrected SVG `<feDisplacementMap>` scale from `reach` to exact `reach * 2` (matching SVG's `[-0.5, +0.5]` channel range for true `1.30×–1.36×` real-world convex magnification).
- **Refraction-Before-Blur Crystal Pipeline & Single Specular Rim (`packages/styles/src/liquid-glass.css`, `packages/styles/src/languages/00-shared.css`)**:
  - Reordered `.ui-lens` `backdrop-filter` to run `var(--ui-refraction, blur(0))` **before** `blur(var(--ui-glass-blur, 0px))` so optical magnification and curved rim refraction sample sharp underlying backdrop detail instead of pre-blurred haze.
  - Tuned `[data-ui-glass="clear"]` to a razor-clear low-frost curve (`--ui-glass-blur: calc(var(--ui-glass-frost, 0.14) * 7px)`, `--ui-glass-saturation: 1.32`, `--ui-glass-brightness: 1.04`) and unified `.ui-lens[data-rim="true"]::after` (`opacity: 0.44`) with a single soft caustic glow (`inset 0 0 14px rgba(255, 255, 255, 0.05)`) to eliminate double white borders.

## [26.1230.3] - 2026-12-30

### Fixed & Calibrated (Apple HIG Materials Liquid Glass, Isotropic Convex Optical Lens & Corner Seam Elimination)

- **Isotropic Pixel-Space Convex Optical Lens (`packages/effects/optical.js`, `packages/ui/src/motion/UiLens.vue`, `packages/react/src/primitives/primitives.tsx`)**:
  - Upgraded `buildLiquidLensMaps` interior `zoom` refraction from normalized aspect-coupled offsets to isotropic pixel-space convex magnification with `Math.tanh` clamping, eliminating horizontal/vertical distortion on wide headers and tall sidebars while preserving smooth rim refraction (`reach` invariants intact).
  - Updated `UiLens` (Vue 3) and `ReactLiquidLens` (React 18/19) defaults to `depth: 0.5`, `bend: 1.05`, `dispersion: 0`, `zoom: 1.12` — rendering a clean single-pass color-faithful `<feDisplacementMap>` by default (eliminating 3-channel premultiplied-alpha RGB blowup while preserving optional `dispersion > 0.01` chromatic fringe support).
- **Apple HIG Materials Color Fidelity, Dark Dimming & Zero-Seam Lens Corners (`packages/styles/src/liquid-glass.css`, `packages/styles/src/languages/00-shared.css`, `packages/styles/src/languages/ios.css`)**:
  - Replaced aggressive `saturate(1.88–1.902)` and cyan-tinted `#e6f3ff` backdrop mixes with color-faithful neutral optics (`--ui-lg-saturate: 1.28`, `--ui-lg-brightness: 1.03`, `--_gb: #ffffff`) so glass surfaces stay optically faithful to vivid/photographic wallpapers without neon-cyan color splits.
  - Raised dark-mode liquid glass dimming tint toward Apple HIG Materials guidance (`--ui-lg-tint: 35%`, `--_gd: clamp(22%, calc(30% + ...))`) for crisp icon and label legibility over bright or high-contrast imagery.
  - Removed experimental `corner-shape: squircle` from SVG-filtered `.ui-lens[data-refraction="true"]` and `.ui-surface[data-material="liquid"]` and added tokenized `--ui-lg-lens-bleed: -1px` (`inset: var(--ui-lg-lens-bleed, -1px); overflow: hidden;`), fixing Chromium's circular `backdrop-filter: url(#...)` clip mismatch that caused square dark corner overhang.

## [26.1230.2] - 2026-12-30

### Performance & Stress-Tested Fixes (GPU Layer Hygiene, `<= 16px` Blur Budget, Passive Scroll/RAF Coalescing & Lean Catalog Boot)

- **GPU Compositor & Blur Budget Optimization (`packages/styles/src/{app-shell,kinetic,micro-interactions,effects,liquid-glass,charts,shell-marketing}.css`, `packages/styles/src/primitives/{navigation-and-menus,platform-and-grammar}.css`, `packages/styles/src/languages/00-shared.css`)**:
  - Removed permanent `will-change: transform` from `.ui-app-shell-main` / `.ui-app-shell-sidebar` (eliminating full-page VRAM promotion and `position: fixed` containing-block regressions) and `.ui-ambient-veil` (ending one-shot sweep at `visibility: hidden` so compositor textures release immediately).
  - Removed permanent `will-change` from `.ui-waffle-cell` (saving 100 permanent GPU layers per waffle chart) and idle `.ui-flip-item` / `.ui-surface[data-interactive]` / `.ui-motion-surface-inner` / `.ui-magnetic-field-inner`, scoping `will-change` strictly to active hover/transition phases; switched `.ui-tabs[data-variant="folder"]` flank/active layers to `contain: layout style`.
  - Enforced the `<= 16px` GPU blur budget across nebula backdrops (`30px → 16px`), frosted sticky headers (`24px → 14px`), and default liquid-glass/glass filters (`20–22px → 16px`).
  - Fixed invalid CSS Selectors Level 4 pseudo-elements inside `:is()`/`:where()` (`platform-and-grammar.css`, `effects.css`, `languages/00-shared.css`) so `[data-ui-scrolling="true"]` pauses 100% of ambient animations (`aurora`, `nebula`, `marquee`, `orbit`, `pulse-ring`, `presence-dot`, `empty-illustration`, `ambient-veil`) and `[data-ui-motion="none"]` suppresses pseudo-element transitions/animations too.
- **Passive Scroll & `requestAnimationFrame` Coalescing (`packages/ui/src/{motion/UiCoachMark.vue,motion/UiContextMenu.vue,core/table-columns.ts,shell/UiPaneResizer.vue}`, `packages/react/src/{motion/gaps.tsx,shell/desktop-shell.tsx}`, `packages/effects/optical.js`)**:
  - Converted all remaining capture-phase `scroll` and `pointermove` listeners to `{ passive: true }`, coalesced `UiCoachMark` viewport tracking and table/pane drag resizers into `requestAnimationFrame` (cutting 240Hz pointermove commits by 87% with `< 0.5px` no-op bailout).
- **Lean Workshop Boot & Permanent Performance Gates (`apps/catalog/src/{font-loader.ts,fonts.css,main.ts,App.vue,CasePage.vue,SettingsExamples.vue,home.css,*Examples.vue}`, `vite.config.ts`, `tests/repo-hygiene.test.mjs`)**:
  - Replaced eager 9-family Fontsource CSS (`211.3 KB`) and monolithic `style.css` (`762.2 KB`) with on-demand `ensureCatalogFont` + route-scoped specialty CSS slices (`fonts.css` `211.3 KB → 1.9 KB`, `index.css` `762.2 KB → 618.2 KB`, total boot CSS `-36.3%`, cold-start transfer `-844 KB`), unified `App.vue` scroll state onto a single timer, added `content-visibility: auto` to below-the-fold `.home-band` sections, and locked all GPU/blur/passive-scroll/`:is(::before)` invariants in `tests/repo-hygiene.test.mjs`.

## [26.1230.1] - 2026-12-30

### Added (`UiTabs variant="folder"`, Desktop Sidebar Morphologies & Ambient Sweep)

- **Folder Tab Bar (`UiTabs variant="folder"`) (`packages/effects/index.js`, `packages/styles/src/primitives/navigation-and-menus.css`, `packages/styles/src/languages/{brutal,carbon,geist,glass,ios}.css`, `packages/ui/src/navigation/UiTabs.vue`, `packages/react/src/overlay/overlays.tsx`)**:
  - Added `trackFolderTabsIndicator(host, { leadMs = 240, trailMs = 420 })` measuring sub-pixel flank widths (`--ui-folder-left-w` / `--ui-folder-right-w`) and swapping asymmetric directional transition durations (`420ms / 240ms` rightward, `240ms / 420ms` leftward) with zero first-frame flash, flush edge collapse (`<= 0.5px`), clean inline-var teardown, and `prefers-reduced-motion` / `data-ui-motion="none"|"reduced"` guards.
  - Shipped 3-layer seamless outer concave fillet styling across light, warm paper, dark Frost-Gold, and Liquid Glass themes with Vue 3 / React 18/19 parity and interactive catalog demos.
- **5 Desktop Sidebar Morphologies & Zero-Blur Ambient Compositor Sweep (`packages/tokens/appearance-presets.js`, `packages/tokens/i18n.js`, `packages/styles/src/app-shell.css`, `packages/ui/src/shell/*`, `packages/react/src/shell/*`)**:
  - Added `sidebarVariant` (`classic` / `floating-islands` / `frameless` / `magnetic-rail` / `spatial-capsule` / `fluid-ribbon`) and `ambient` (`off` / `soft`) across `UiAppShell`, `UiSidebarNav`, `UiAppearancePicker` (`showSidebarControls` / `showAmbientControl`), `applyAppearanceToRoot`, and all 4 locales (`zh-CN` / `en-US` / `ja-JP` / `ar-SA`).
  - Wired full `:root[data-ui-sidebar]` / `:root[data-ui-ambient]` propagation and responsive auto-column `.ui-ap-sidebar-seg` controls in `app-shell.css` (`domain.css` / `core.css`).

### Cleaned & Hardened (Historical Leftover Removal, Token Single-Source & Repo Hygiene Gates)

- **Single-Source Token Hygiene (`packages/styles/src/theme-foundation.css`, `packages/styles/src/app-shell.css`, `packages/styles/src/effects.css`, `packages/styles/src/liquid-glass.css`, `packages/styles/tailwind-bridge.css`, `packages/styles/layered.css`)**:
  - Removed duplicate, drifted `[data-ui-font]` / `[data-ui-heading-font]` and `--ui-fast`/`--ui-normal`/`--ui-enter` overrides from `theme-foundation.css` so `@ai-design-system/tokens/tokens.css` is the sole canonical owner (`-2.1 KB` in `primitives.css` & `core.css`).
  - Deleted 4 dead historical design blocks (`spectrum`, `industrial`, `brutalist`, `kinetic`) in `effects.css`, replaced bare `#fff` with `var(--ui-on-accent)`, unified dark-mode overlay aliases in `liquid-glass.css`, hoisted remaining `@property` rules to top-level in `layered.css`, and replaced raw `9999px` in `tailwind-bridge.css` with `var(--ui-radius-pill, 9999px)`.
- **Symmetry, Ghost-Attr & Leftover Cleanup (`packages/tokens/appearance-presets.js`, `packages/tokens/desktop-shell.js`, `packages/*/README.md`, `scripts/*`, `registry/usage.mjs`, `apps/catalog/src/*`, `tests/repo-hygiene.test.mjs`)**:
  - Removed zero-reader ghost attribute `data-ui-glass-variant`, fixed `UiAppearancePicker` `handleReset()` to reset decoration/sidebar/ambient state, unified duplicated `SidebarNavVariant` unions onto `SidebarVariant`, removed dead `.ui-ambient-veil--2` DOM, fixed `audit-colors.mjs` HTML-entity regex false positives (`&#123;`), stripped internal repo slugs from public keywords/comments, replaced remaining cold-slate `rgba(15, 23, 42, ...)` in `desktop-shell.js` and catalog stylesheets, refreshed all 6 outdated package READMEs, and locked every invariant in `tests/repo-hygiene.test.mjs`.

## [26.1229.2] - 2026-12-29

### Changed & Hardened (Repo Modularization, Hardcode Blind-Spot Zeroing, Org/Brand Unification & Docs Archival)

- **Org, Release Manifest & Brand Unification (`packages/*/package.json`, `scripts/release-manifest.mjs`, `scripts/lib/ui-engine.mjs`, `apps/catalog/src/*`, `DESIGN.md`, `docs/*`)**:
  - Migrated all remaining `margetrp-hub/CraftUI` URLs (including all 6 workspace `package.json` `repository.url` fields and `scripts/release-manifest.mjs` default `--repo`) to `ohlao/CraftUI`, cleaned legacy `design-assets` / `OHLao Craft UI` references across active code and docs, and added a permanent `tests/repo-hygiene.test.mjs` regression gate.
- **Modular Styles Source Architecture (`packages/styles/src/{primitives,languages}/`, `scripts/build-styles.mjs`, `scripts/check-css-layers.mjs`)**:
  - Split the 4,086-line `core-base.css` monolith into 8 cohesive modules under `packages/styles/src/primitives/*.css`, separated miniature theme swatches (`appearance-picker-swatches.css`) from the `UiAppearancePicker` component shell (`appearance-picker.css`), de-minified `languages.css` into 15 readable `src/languages/*.css` files, and unified `effects.css` and `studio.css` into `packages/styles/src/` compiled by `build-styles.mjs` and covered by recursive `check-css-layers.mjs`.
- **Zero Usage-Layer Spacing Hardcodes & Theme-Adaptive Shadows (`packages/styles/src/*`, `scripts/audit-hardcoded.mjs`, `scripts/audit-colors.mjs`)**:
  - Replaced cold blue-slate `rgba(15, 23, 42, ...)` shadows/hairlines and hardcoded status-dot hexes across `tokens-and-surface.css`, `desktop-shell.css`, `liquid-glass.css`, `appearance-picker.css`, and `effects.css` with semantic `color-mix()` / `--ui-*` tokens; tokenized the entire `appearance-picker.css` shell (removed from `DEFINITION_FILES`); fixed 3 drifted info-blue hexes in `effects.css` & `languages/{glass,ios}.css`; tightened `audit-hardcoded.mjs` usage-layer `spacing` ratchet budget from `37 → 0`.
- **Catalog Cleanup & Docs Consolidation (`apps/catalog/src/*`, `docs/archive/*`, `skills/ai-design-system/*`)**:
  - Tokenized remaining UI chrome hardcodes in `GlassExamples.vue`, `cases/design-cases.css`, and `library.css`; archived 5 historical `v1.26`–`v1.33` audit notes into `docs/archive/`; cross-linked architecture & micro-interaction guides; aligned `docs/release-and-consumption.md`, `.github/workflows/release.yml`, and `skills/ai-design-system/` to CalVer `vYY.MMDD.N`.

## [26.1229.1] - 2026-12-29

### Changed (CalVer `YY.MMDD.N` Versioning & Full Catalog Tokenization)

- **Calendar Versioning (`YY.MMDD.N`)**:
  - Migrated all 6 lockstep `@ai-design-system/*` workspace packages, CLI/MCP metadata, and portable Skill to **`26.1229.1`** (`v26.1229.1`, strictly SemVer-compatible `YY.MMDD.N` aligned with `ohlao/ohlao-ops`).
- **Catalog Homepage Liquid Glass Tokenization (`apps/catalog/src/home.css`)**:
  - Tokenized all 87 literal hex/`rgba(...)` colors in the Liquid Glass homepage CSS into semantic `color-mix()` derivations over `--ui-surface`, `--ui-raised`, `--ui-canvas`, `--ui-text`, `--ui-accent`, `--ui-info`, and `--ui-btn-*` (`0` literal color hardcodes remaining).

## [1.45.4] - 2026-12-29

### Refined (Plan A Ceramic Keycap Buttons, Bare-Track Floating Segmented Controls & Zero-Gray-Slab Surfaces)

- **Ceramic Keycap Secondary Buttons (`packages/styles/src/core-base.css`, `packages/styles/languages.css`)**:
  - Replaced muddy 52% gray lower-gradient fills, heavy 16% dark-mixed borders, double inset border rings, 12px diffuse blur shadows, and noisy hover sweep sheen on `--ui-btn-*` with clean luminous porcelain surfaces, razor-fine ~10.5% hairline borders, tight architectural bottom-lip micro-shadows, and balanced `500` typography across light, warm paper, liquid glass, and dark themes.
- **Bare-Track Floating Ceramic Segmented Controls (`core-base.css`, `advanced-inputs.css`, `languages.css`, `apps/catalog/src/home.css`)**:
  - Removed opaque gray pill tracks from `UiSegmentedControl` and `UiTabs[variant="segment"]` across `base`, `ios`, `glass`, and `astryx`; the active item floats cleanly with a 1px ceramic hairline border + bottom-lip contact shadow while unselected options sit bare in refined muted ink.
- **Zero-Gray-Slab Table Headers & Crisp `<kbd>` Micro-Keycaps (`core-base.css`, `advanced-inputs.css`, `languages.css`)**:
  - Replaced opaque `--ui-soft` gray table header bars with transparent / whisper-tinted headers (`ios`/`glass`/`astryx` transparent; neutral `2.2%` ink tint) and upgraded `.ui-kbd` to crisp porcelain keycaps.

## [1.45.3] - 2026-12-28

### Fixed & Polished (Theme-Adaptive Porcelain Tokens, Circular Kinetic `UiBackToTop`, Brand & Homepage Craft)

- **Eliminated Hardcoded Cold Blue-White Button & Quiet Badge Tokens (`packages/styles/src/core-base.css`, `packages/styles/tailwind-bridge.css`)**:
  - Replaced literal `#ffffffef`/`#f4f7fce0`/`#f8fbff`/`#f7fafed1`/`#f1f5f9cc` and `#0f172a*` hexes on `--ui-btn-*`, `--ui-badge-quiet-*`, `--ui-neutral-*`, `--ui-badge-shadow`, `--ui-accent-fill`, and `--ui-glaze-sheen` (light & dark) with semantic `color-mix()` derivations from `--ui-surface`, `--ui-soft`, `--ui-border`, and `--ui-text`, so warm themes (`paper` / `vermilion`, `black-gold`, `bento`) render cohesive warm porcelain buttons while `liquid` keeps crisp cool glass porcelain.
  - Guarded `.ui-back-to-top`, `.pearl-back-to-top`, and `.ops-back-to-top` against `[data-ui-unified-controls="true"]` rounded-square override.
- **Circular Progress-Ring & Choreographed Motion for `UiBackToTop` (`packages/ui/src/motion/UiBackToTop.vue`, `packages/react/src/motion/micro.tsx`, `packages/styles/src/micro-interactions.css`)**:
  - Added `data-ui-shape="circle"` + `.ui-circle`, concentric rAF SVG scroll-progress ring (`showProgress` default `true`), spring blur-scale reveal/exit, hover levitation + specular sheen + twin-arrow elevator relay, tactile `:active` recoil, and click rocket-launch + expanding completion halo with full `prefers-reduced-motion` safeguards.
- **Brand Simplification & Homepage Liquid Glass Craft (`apps/catalog/**`, `docs/**`, `scripts/**`, `package.json`)**:
  - Unified product display name to **`Craft UI`** (`CU` monogram) while keeping **`OHLao`** strictly in author/attribution fields (`author: "OHLao"`, `by OHLao`).
  - Upgraded the Liquid Glass homepage (`HomeLanding.vue` + `home.css`) with an optical legibility veil and sculpted cobalt ink gradient on the hero subtitle, frosted glass CLI/eyebrow pills, recessed stage theme rail, concentric inset frosted glass bento cells, and cohesive porcelain bevels across `UiNumberInput`, `UiPinInput`, `UiSegmentedControl`, and `UiLiveSpreadChart`.
  - Pinned `.topbar-progress` to viewport top under `ios` floating-island topbar mode.

## [1.45.2] - 2026-12-28

### Fixed & Added (Orbiting `UiGlowBorder`, Zero-CLS Dense `UiTrendChart` & Adaptive Shell Chrome)

- **`UiGlowBorder` Orbital Animation Fix (`packages/styles/effects.css`)**:
  - Moved `conic-gradient(from var(--ui-glow-angle), ...)` from the parent `.ui-glow-border` custom property directly onto `.ui-glow-border:before` (and `[data-dual="true"]:before`) so `@keyframes ui-glow-turn` animates `--ui-glow-angle` on the pseudo-element rather than inheriting a frozen `0deg` parent resolution.
- **Zero-CLS Multi-Series `UiTrendChart` (`packages/ui/src/data/UiTrendChart.vue`, `packages/react/src/core/precision-charts.tsx`, `packages/styles/src/business.css`)**:
  - Added `grid-template-columns: minmax(0, 1fr)` on `.ui-trend`, fixed-width tabular metric slots (`min-width: 5.5ch`), and automatic `data-dense-legend="true"` fixed-column truncated grid + hover zero-dimming for `>4` series charts so hovering timestamps never changes line count or card dimensions.
- **Adaptive Single-Row Topbar, Page Command Bar & Responsive Segmented Bar (`packages/styles/src/{app-shell.css,core-base.css,advanced-inputs.css}`, `UiTopbar`, `UiTabs`, `UiSegmentedControl` Vue + React)**:
  - Enforced strict single-row `.ui-topbar` with container-query `@container ui-shell-body` search icon collapse (`<=860px`), `.ui-topbar-secondary` / `.ui-topbar-overflow` progressive collapse (`<=640px`), and non-sticky `.ui-page-command-bar` contract.
  - Extended `block?: boolean | "responsive"` on `UiSegmentedControl` / `UiTabs[variant="segment"]` (Vue & React) so page-level segmented bars stay natural width on desktop and automatically stretch full-width evenly on `<=640px` narrow viewports.

## [1.45.1] - 2026-12-28

### Added & Fixed (Unified Layout Skeleton System & Downstream Skeleton Drift Gate)

- **Unified Vue 3 & React 19 Layout `UiSkeleton` (`packages/ui/src/data/UiSkeleton.vue`, `packages/react/src/primitives/feedback.tsx`, `packages/styles/src/{core-base.css,liquid-glass.css}`)**:
  - Extended `UiSkeleton` across both frameworks with `variant="lines" | "block" | "card" | "table" | "page"`, plus `cards`, `panels`, `rows`, `columns`, `width`, `height`, and accessible `label` props (`lines` remains the zero-breaking default).
  - Framed `card`, `table`, and `page` skeletons in real panel surfaces that automatically switch to translucent frosted Liquid Glass (`.ui-skel-card` + translucent shimmer `.ui-skeleton`) under `ios` / `liquid` / `glass` themes — eliminating opaque gray brick placeholders across downstream dashboards.
- **Downstream Skeleton Drift Audit Rule (`scripts/lib/ui-engine.mjs`)**:
  - Added `downstream-duplicate-skeleton` rule to `ui audit --downstream` to detect bare `animate-pulse` gray placeholder blocks and guide consumers to canonical `UiSkeleton`.

## [1.45.0] - 2026-12-28

### Added & Fixed (React 19 Full Parity Wave, Liquid Glass `UiCraftCard` Bleed Fix & Compound Badge Emphasis)

- **React 19 Feature & Export Parity (`packages/react/src/**`, `290 -> 295` React exports, `600` total verified exports)**:
  - **P0-1**: Added `UiSpotlight` (rAF-throttled `--ui-spot-x`/`--ui-spot-y` pointer aura, touch & reduced-motion aware) to `@ai-design-system/react/effects`, and exported `SidebarIconMotion` alias alongside `SidebarNavIconMotion` in `@ai-design-system/react/primitives`.
  - **P0-2**: Upgraded `UiCombobox` (`renderOption`, `renderValue`, `searchable={false}` select-button mode, `emptyText`, `align`, `side`, IME `Enter` composition guard) and `UiSelect` (optional glass `portal`, `renderOption`, `renderValue`, `align`, full keyboard navigation while keeping native `<select>` default).
  - **P0-3**: Upgraded `UiDateRangePicker` with themed Portal calendar popover (`mode="popover" | "native"`, month navigation, two-click range picking with hover preview, `min`/`max` clamping, inline ISO inputs, today/clear actions, `Escape` focus restoration).
  - **P0-4**: Fixed `UiCommand` Chinese IME `isComposing` Enter guard; added `align="start" | "center" | "end"` and right-anchored digit keying to both React & Vue `UiRollingNumber`; added `scrim` progressive edge backdrop support (`.ui-bottom-nav-scrim`) to both React & Vue `UiBottomNav`.
  - **P0-5**: Added real-browser React 19 interactive DOM parity Playwright test suite (`examples/react/InteractiveLab.tsx`, `tests/react-interactive.spec.ts`) covering portals, IME composition, calendar range selection, keyboard resizing, focus return, and global undo hotkeys.
  - **P1-1 / P1-2 / P1-3 / P1-5**:
    - Added `size`, `block`, `hidePanels`, and `badge` parity to React `UiTabs`.
    - Added React `UiLayout`, `UiResizable` (pointer + keyboard splitter with `reset` ref handle), `UiTransition` (inert + `returnFocus` exit hygiene), and `UiMotionSurface` (`tilt` / `magnetic` / `reveal`).
    - Added `"aurora"` (`极光流彩`) to `DEFAULT_DECORATIONS` (`8` options), wired `decoration` / `decorations` / `onDecorationChange` & explicit `forceGlass` parity across React & Vue `UiAppearancePicker` and React `UiTheme`.
    - Added automatic platform-aware `⌘Z` / `Ctrl+Z` shortcut badge to `resolveToastAction` in React & Vue `UiToastProvider`.
- **Liquid Glass `UiCraftCard` Frame Bleed Fix & Compound Badge Emphasis (`packages/styles/src/{kinetic.css,core-base.css}`, `packages/{ui,react}`)**:
  - Replaced opaque outer `--ui-kc-frame` box fill under `ios` / `glass` translucent themes with `--ui-kc-pad: 0px; --ui-kc-frame: transparent; border: 1px solid var(--ui-kc-border)` while preserving 1px cursor-tracked rim glow (`padding: max(1px, var(--ui-kc-pad, 1px))`), eliminating gray-blue bleed-through on translucent porcelain cards.
  - Added `emphasis="prefix" | "body"` (`26px` unified height) to both Vue & React `UiBadge` (`variant="compound"`) so ID + semantic status pills (`#6 | ● 分组缺失`) share one canonical design-system primitive.

## [1.44.3] - 2026-12-28

### Changed & Fixed (Continuous Liquid Glass Curve, Deeper Cobalt Accent & Clean Primary Button Shadow)

- **Eliminated Liquid Glass 33% & 68% Step Cliffs (`packages/styles/{languages.css,src/liquid-glass.css,src/appearance-picker.css}`, `packages/tokens/appearance-presets.js`, `packages/react/src/{primitives/primitives.tsx,shell/appearance-picker.tsx}`, `packages/ui/src/{core/theme.ts,shell/UiAppearancePicker.vue}`)**:
  - Propagated unitless `--ui-glass-frost` (`0`–`1`) alongside `--ui-glass-tint` (`0%`–`100%`) across all React/Vue/root theme setters and live slider drag updates.
  - Replaced discontinuous `[data-ui-glass="clear"|"regular"|"tinted"]` blur, saturation, brightness, opacity, and `#e6f3ff` glacier tint jumps with one monotonic continuous optical curve from `0%` to `100%`.
  - Synced segmented tier buttons (`清透 / 柔霜 / 冰川`) live during slider drag via DOM ref and fixed Vue slider `%` single-text-node rendering.
- **Refined Deeper Cobalt `ios` Accent & Fixed Primary Button Inner-Ring Leak (`packages/tokens/tokens.json`, `packages/tokens/appearance-presets.js`)**:
  - Deepened `ios` light accent from `#0066d6` to `#0a4ec2` (`accent-soft: #dceaff`, WCAG AAA 7.64:1 with white text).
  - Changed `designs.ios.button-shadow` / `designsDark.ios.button-shadow` from `var(--ui-btn-shadow)` to `none` so the white 1px porcelain bevel ring stays strictly on secondary/outline buttons (`--ui-secondary-shadow`) and never leaks onto solid primary buttons.

## [1.44.2] - 2026-12-28

### Changed & Fixed (Obsidian `UiGlowBorder`, Rim-Only `UiCraftCard`, Full-Chain Liquid Glass & Formal Release Pipeline)

- **Restored `UiGlowBorder` to Pure Rim-Only Obsidian Cold-Blue Beam (`packages/styles/effects.css`, `tests/effects.test.mjs`)**:
  - Removed the blurred outer `:after` fog halo completely so `UiGlowBorder` renders the original razor-sharp cold-blue + specular white (`#ffffffe6`) laser beam gliding directly along the dark obsidian rim with zero outer smog.
- **Prevented `UiCraftCard` Center Glare Bleed in Translucent/Dark Glass (`packages/styles/src/kinetic.css`)**:
  - Added 1px rim `mask-composite: exclude` / `-webkit-mask-composite: xor` to `.ui-craft-card[data-surface="porcelain"]::before` so hover glow stays strictly along the bevel edge even over crystal-clear Liquid Glass cards.
- **Full-Chain Liquid Glass `0%–100%` & LightningCSS `backdrop-filter` Ordering (`packages/styles/src/{appearance-picker,liquid-glass,core-base,visual-weight,micro-interactions,app-shell,charts,desktop-shell}.css`, `packages/styles/languages.css`, `packages/react/src/shell/appearance-picker.tsx`, `packages/react/src/primitives/primitives.tsx`, `apps/catalog/src/**`)**:
  - Swapped all inverted `backdrop-filter` / `-webkit-backdrop-filter` pairs (and added missing `-webkit-` prefixes) so Vite 8 / LightningCSS never strips standard `backdrop-filter`.
  - Lowered `ios` / `.ui-ap-panel` glass tint floor to `0%`, made `.ui-ap-panel` interior cards/bars translucent under Liquid Glass, excluded `.ui-popover:has(> .ui-ap-panel)` from 98.6% overlay fill, restored dark `ios` `--ui-content-filter`, fixed React slider `{`${activeFrost}%`}` text-node freeze after dragging, and refined light `warning` tokens (`#a14908` / `#fffbeb`) to crisp warm amber porcelain glaze.
  - Fixed unitless `max(0, ...)` concentric radii in `core-base.css`, preserved C2 glaze on `.ui-badge[data-ui-color]`, and removed opaque `.case-library-thumbnail::after` band.
- **Integrated PR #16 & PR #17 (`docs/`, `scripts/{release-manifest,check-consumer-pin}.mjs`, `.github/workflows/release.yml`, `tests/docs-version.test.mjs`, `packages/react/src/**`)**:
  - Added React parity for `UiTagsInput` (`delimiter` / `addOnBlur`), `UiNumberInput` (`Home`/`End`/`PageUp`/`PageDown` + `aria-valuetext`), and `UiSlider` (track click thumb focus), plus synced baseline docs and doc-version gate.
  - Hardened GitHub Release workflow with `SHA256SUMS`, `release-manifest.json`, consumer pin gate, and build provenance attestations.

## [1.44.1] - 2026-12-26

### Fixed (Live Liquid Glass Frost Slider, Reduced-Transparency Portal Guard & Catalog Cases/Shell Glass)

- **Restored Live `0%–100%` Liquid Glass Controls on Windows (`prefers-reduced-transparency: reduce`) (`packages/styles/src/{appearance-picker,liquid-glass}.css`, `packages/tokens/appearance-presets.js`, `packages/ui/src/{core/theme.ts,shell/UiAppearancePicker.vue}`, `packages/react/src/shell/appearance-picker.tsx`)**:
  - Guarded `@media (prefers-reduced-transparency: reduce)` fallbacks on `.ui-ap-panel`, `.ui-liquid-glass`, and `.ui-topbar-capsule` with `:not([data-ui-force-glass="true"]):not([data-ui-force-glass="true"] *)` so explicit Liquid Glass previews and frost slider adjustments stay transparent instead of snapping to solid white.
  - Propagated `data-ui-force-glass="true"` in `portalThemeProps`, `applyAppearanceToRoot`, and Vue/React `applyGlassFrostFast` whenever Liquid Glass (`ios`/`glass`/`liquid`) or frost controls are explicitly active, and lowered light `.ui-ap-panel` glass floor to `8%` with a glacier-tinted `tinted` state.
- **Catalog Shell, Cases & Cards Live Glass Wiring (`apps/catalog/src/{App.vue,studio.css,cases.css,library.css}`)**:
  - Wired `.studio-shell[data-ui-design="ios"]` sidebar & topbar to live `var(--ui-panel-fill)` and `var(--ui-glass-blur/saturation/brightness)` instead of hardcoded `58%` opaque fills, and unified `.studio-topbar` capsules to Route-1 concentric `var(--ui-radius-inset, 14px)`.
  - Replaced hardcoded opaque `var(--ui-surface)` on `.case-library-grid > article`, `.case-library-thumbnail::after`, `.category-card`, and `.demo-card-heading` with live `var(--ui-panel-fill)` + `backdrop-filter: var(--ui-content-filter)` so sliding `清透 / 柔霜 / 冰川` and `雾度 0%–100%` immediately transforms every card and popover across all catalog routes.

## [1.44.0] - 2026-12-26

### Changed (C2 Vision Glaze Badges, B2 Porcelain Sheen Buttons & Route-1 Concentric Radii)

- **Redesigned `UiBadge` (`C2` Dual-Layer Vision Glaze + `A+` Quiet Porcelain Jewel) & Decoupled Luminous Dots (`packages/tokens/tokens.json`, `packages/styles/src/{core-base,data-platform,ops}.css`)**:
  - Replaced muddy dark-ink-mixed `--ui-*-fill` tints and heavy 36% borders with clean luminous `--ui-*-dot`-derived fills layered under `--ui-glaze-sheen`, refined `24px` optical height, and 3D cabochon jewel indicators via `::before` (with a precision hollow calibration ring for `neutral`).
  - Upgraded `variant="quiet"` to elevated neutral porcelain/obsidian capsules (`A+`) paired with 3D semantic jewel dots for high-density tables, and updated `UiHeartbeatMatrix` / `UiHeartbeatDot` status dots to use luminous `--ui-*-dot` tokens.
- **Redesigned `UiButton` (`B2` Dual-Rim Porcelain + Hover Specular Sheen) (`packages/styles/src/{core-base,liquid-glass}.css`, `packages/styles/languages.css`)**:
  - Replaced the flat grey (`var(--ui-soft)`) + dark grey border hover fallback with sculpted dual-rim porcelain/obsidian glass surfaces (`--ui-btn-bg/border/shadow`), a subtle diagonal hover specular sheen sweep (`--ui-btn-sheen`), and gentle trailing icon glide.
- **Route-1 Full Concentric Soft Radii (`20 / 14 / 10 / 8 / 7px`) (`packages/tokens/tokens.json`, `packages/styles/src/{core-base,media,liquid-glass}.css`, `packages/styles/languages.css`, `apps/catalog/src/library.css`)**:
  - Updated `ios` (Liquid Glass) from `999px` stadium controls / `24px` panels to strict concentric geometry (`--ui-panel-radius: 20px`, `--ui-radius-inset: 14px`, `--ui-radius: 10px`, `--ui-radius-inset-inner: 8px`, `--ui-badge-radius: 7px`), eliminating pill-vs-rounded-rect collisions across `UiAlert` + embedded buttons (`14 - 6 = 8px`), `UiHeartbeatMatrix` rows, `UiNotificationCenter` rows, `UiTagInput`, and `.ui-topbar-capsule`.

## [1.43.2] - 2026-12-26

### Fixed (Real Page-by-Page Edge Chromium Visual Audit Across Catalog, `ohlao-ops`, and `ohlao-sub2api`)

- **Eliminate Chromium `corner-shape: squircle` pill-button squaring (`packages/styles/src/core-base.css`)**:
  - Removed `.ui-button` from `@supports (corner-shape: squircle)` (keeping superellipse corners for panels, dialogs, popovers, menus, toasts, and stat cards) so pill buttons (`border-radius: 999px` in `ios` / `glass` / `material`) render as true stadium capsules matching sibling inputs, selects, and badges on Chromium 139+ / Edge.
- **Scoped `tailwind-bridge.css` & badge geometry (`packages/styles/tailwind-bridge.css`)**:
  - Switched unified control rule from `:is(...)` (`0,2,1`) to `:where(...)` (`0,2,0`) so it still beats Tailwind utilities (`0,1,0`) while never clobbering later scoped component styles, excluded underline tabs (`[role="tab"]`, `[data-ui-shape="underline"]`, `.rounded-none`, `.driver-popover-close-btn`), and bound `[data-slot="badge"]` / `.ui-badge-radius` to `--ui-badge-radius`.
- **Feedback, Workbench & Dark-Mode Visual Craft (`packages/styles/src/{core-base,visual-weight,media,maas,business}.css`, `packages/styles/{languages,effects}.css`, `packages/ui/src/shell/UiNotificationCenter.vue`)**:
  - Added `.ui-stat-card` to `ios` & `glass` glass-panel surface lists, toned down `ios` dark-mode primary button top inset (`--ip: #ffffff26`) and `UiGlowBorder` light/dark vivid crest (`color-mix` instead of raw `#ffffffeb` blowout), fixed `UiDataTable` numeric cell `.ui-number` font-size blowup, fixed `UiNotificationCenter` curved `border-left` horns & zero-gap stacking via `::before` accent bar + `gap`, upgraded `UiUptimeCard` slice bars to vibrant semantic category tokens, boosted dark-mode `UiSkeleton` & disabled radio card contrast, tightened `UiAvatar` dense padding/sizing, clamped `UiSlider` edge tick labels, and tuned `UiSwitch` `show-state` inset spacing.
- **Catalog Polish (`apps/catalog/src/{library,cases,home}.css`, `InstallGuide.vue`, `FeedbackExamples.vue`, `FormsExamples.vue`, `NavigationExamples.vue`, `ControlsPremiumExamples.vue`)**:
  - Fixed `.catalog-result-card` giant capsule radius (`--ui-panel-radius`), aligned `.topbar-cmd-trigger`, `.topbar-fw-switch`, `.catalog-hub-bar`, `DemoCard` `AI MD` / `独立页` baseline, and `CaseExamples` filter radii/dark borders; upgraded `FeedbackExamples` slider (`UiSlider`), avatar fallbacks, and button surfaces; fixed `FormsExamples` `zh-CN` decimal locale, `NavigationExamples` localized tab copy, and `home.css` light-glass contrast.

## [1.43.1] - 2026-12-26

### Fixed (`@layer languages` vs `@layer base` L0 Token Cascade Clobber)

- **Prevent `languages.css` (`@layer languages`) from clobbering `tokens.css` (`@layer base`) in Tailwind v4 / layered consumers (`packages/tokens/tokens.json`, `packages/styles/languages.css`, `tests/tactile-controls.test.mjs`)**:
  - Moved base defaults (`--ui-stroke`, `--ui-frame`, `--ui-heading-weight`, `--ui-heading-tracking`, `--ui-font-heading`, `--ui-button-shadow`, `--ui-button-travel`, `--ui-badge-radius`) into `tokens.json` `base` and removed them from `languages.css`'s root `.ui-theme` block (as well as removing dark-clobbering `--ui-frame` on `obsidian` and `--ui-shadow` on `nexus`).
  - Fixes a long-standing cascade bug discovered via real headless Chromium verification where `@layer languages` silently overwrote `designs` / `designsDark` `--ui-frame`, `--ui-button-shadow`, `--ui-heading-weight`, and `[data-ui-heading-font]` tokens in `@layer`-based hosts like `ohlao-ops`.

## [1.43.0] - 2026-12-26

### Added & Consolidated (True Upstream-Drives-Downstream Architecture)

- **Complete 12-Design Light/Dark L0 Token Coverage (`packages/tokens/tokens.json`, `scripts/build-tokens.mjs`)**:
  - Completed `designsDark` coverage across `ios`, `glass`, `material`, `geist`, `carbon`, `atelier`, `astryx`, `bento`, `brutal`, `nexus`, and `obsidian`, emitted for `:is([data-ui-mode='dark'],[data-theme='dark'],.dark)` so Tailwind `.dark`, `data-theme`, and `data-ui-mode` consumers share one identical dark anti-plastic border/shadow contract.
  - Added per-design `badge-radius` and `heading-tracking`, enriched `fonts` with native CJK fallback stacks so downstream repos no longer duplicate 18 `[data-ui-font]` overrides, and compacted `tokens.css` emission with >5 KB budget headroom.
- **Official Tailwind v3/v4 & Unified-Control Bridge (`packages/styles/tailwind-bridge.css`, `@ai-design-system/styles/tailwind-bridge.css`)**:
  - Exported a zero-`!important` bridge mapping `--radius-xs/sm/md/lg/xl/2xl` to `--ui-radius-control-capped` / `--ui-panel-radius` and elevating `.ui-theme[data-ui-unified-controls="true"]` control geometry above Tailwind utility classes (`0,2,1 > 0,1,0`) while preserving switches, checkboxes, radios, cards, and explicit circular controls (`[data-ui-shape="circle"]` / `.ui-circle`).
- **Upstream Optical Surface Variants (`packages/styles/effects.css`)**:
  - Added `--ui-spot-radius` / `--ui-spot-rim-radius` customization, `[data-ui-spotlight="soft"]` (ambient glow without colliding on custom `::before` status stripes), and `.ui-optical-nav` / `[data-ui-spotlight="nav"]` compact nav-item spotlight so downstream apps can delete duplicated `--ops-mx` / `--spot-x` radial-gradient CSS entirely.
- **Downstream Anti-Drift Audit Gate (`scripts/lib/ui-engine.mjs`, `scripts/ui.mjs`)**:
  - Added `ui audit --downstream` (auto-enabled when auditing external consumer repos) flagging local `[data-ui-design]`/`[data-ui-font]` `--ui-*` overrides, backwards `--ui-radius*: var(--...)` bindings, duplicated `--ops-mx`/`--spot-x` radial-gradient spotlights, and bright opaque dark-mode borders.

## [1.42.2] - 2026-12-26

### Added & Fixed (Cross-Project Upstream Absorption from `ohlao-ops v2.7.1` + Dark/Glow/Radius Root Fixes)

- **L0/L1 Dark-Mode Anti-Plastic Borders & Specular Rims (`packages/tokens/tokens.json`, `scripts/build-tokens.mjs`, `packages/tokens/runtime.js`, `packages/styles/src/{core-base,liquid-glass}.css`, `packages/styles/languages.css`)**:
  - Added `designsDark` L0 tokens (`ios`, `glass`, `astryx`, `bento`, `brutal`) emitted at `.ui-theme[data-ui-design='<d>']:is([data-ui-mode='dark'],[data-theme='dark'])` so light-mode `rgba(255,255,255,0.72/0.9)` frames and inset bevels never leak into dark mode across any consumer app.
  - Fixed the `:where(.ui-theme[data-ui-mode="dark"])` (`0,0,0`) specificity bug in `core-base.css` so dark `--ui-rim-top` and dark `--ui-float-shadow` actually beat `.ui-theme` (`0,1,0`).
  - Replaced hardcoded pure-white `#ffff` / `#fffe` / `#fffd` specular rim shadows in `languages.css` (`design="ios"`, regenerated into `languages/ios.css`) with dark-aware custom properties (`--ih`, `--ir`, `--ui-secondary-shadow`) so dark-mode `UiSegmentedControl`, inputs, outline buttons, and headers render clean anodized obsidian highlights.
- **Single-Source Unified Control Radius Ladder (`packages/styles/src/core-base.css`)**:
  - Added `--ui-radius-control-capped` (`min(var(--ui-radius-control), 18px)` — keeps 28–36px controls pill-shaped in `ios` without distorting tall wrappers into ovals), `--ui-radius-control-inner`, `--ui-radius-track`, `.ui-control` / `[data-ui-control]`, and `[data-ui-unified-controls="true"]` so every theme enforces one coherent geometry across all controls automatically.
- **Damped Optical Pointer-Glow Engine & Circular Dual-Layer Rim CSS (`packages/effects/high-craft.js`, `packages/styles/effects.css`)**:
  - Absorbed `mountOpticalPointerGlow(options?)` from `ohlao-ops v2.7.1` into `@ai-design-system/effects` (frame-rate independent exponential damping, first-entry/idle snap with zero teleport jump, 0.1px precision, scroll-pause awareness, zero idle CPU) alongside circular multi-stop glow + `1px` masked specular rim (`[data-ui-spotlight]` / `.ui-optical-surface` / `.ui-spotlight`) with asymmetric fast-in / slow-out easing (`220ms` / `420ms`).
- **Container-Responsive `UiPageHeader` Toolbar Contract (`packages/styles/src/shell-marketing.css`, `UiPageHeader.vue`, `packages/react/src/shell/shell.tsx`)**:
  - Absorbed `@container ui-page-header` responsive rules (`40rem–60rem` split, `<40rem` stacked full-width controls + single-refresh preservation, `<30rem` 4-button `2×2` grid) and optional `filters` / `status` slots & props in both Vue 3 and React 19.
- **`UiGlowBorder` Translucent Glass Zero-Bleed Outer Halo (`packages/styles/effects.css`)**:
  - Updated `.ui-glow-border:after` to clip and originate the conic beam to `content-box` and punch out the interior via `mask-composite: exclude` (`-webkit-mask-composite: xor`), verified `0` interior pixel bleed in headless Chromium over translucent Liquid Glass cards.
- **Mechanical Regression Guards (`tests/{tactile-controls,effects}.test.mjs`)**:
  - Added automated assertions covering `designsDark`, dark-mode specificity, `languages/ios.css` segmented rim, unified radius tokens, `@container ui-page-header`, `UiGlowBorder` interior mask, and `mountOpticalPointerGlow` runtime behavior.

## [1.42.1] - 2026-12-26

### Fixed & Polished

- **Dark-Mode `UiBottomNav` (`frosted-lens` + Kinetic Dock Shadows) & Progressive Bottom Blur Scrim (`packages/styles/src/kinetic.css`)**:
  - Replaced light-mode 68%–86% pure-white specular strokes and inverted `--ui-text` drop shadows on `.ui-bottom-nav[data-variant="frosted-lens"]` / `.ui-bn-lens` in dark mode with anodized obsidian hairlines (`10%` outer rim, `13%` lens rim, `15%` 1px top micro-specular, `0.5px` dark outer bevel) and true dark depth shadows across `--ui-bn-dock-sh`, `--ui-bn-lens-sh`, `--ui-bn-pocket-sh`, and `--ui-bn-island-sh`.
  - Removed dark-mode `brightness(1.08)` wash-out on `.ui-bn-lens` and raised dark `frosted-lens` dock tint floor (`clamp(68%, ..., 92%)`) so icons and labels stay legible over dense scrolling lists.
  - Added reusable `.ui-bottom-nav-scrim` progressive edge blur + canvas gradient fade curtain (`mask-image` + `backdrop-filter: blur(12px)`) for floating mobile docks so scrolling content feathers smoothly in and out behind the bar without a hard seam.
- **Portable `ai-design-system` Skill, `DESIGN.md` & MCP/CLI Layered Architecture Sync (`skills/ai-design-system/`, `DESIGN.md`, `scripts/{build-registry,mcp-server,lib/ui-engine}.mjs`)**:
  - Updated `SKILL.md` (`14.3 KB -> 11.8 KB`), `DESIGN.md`, `references/integration.md`, `references/interaction.md`, `references/stitch-and-design-md.md`, and all 12 single-theme contracts (`references/themes/*.md`) to the `v1.42.1` 5-layer `L0–L4` contract (`./primitives`, `./domain`, `./charts`, `./kinetic`, `primitives.css` / `domain.css` / `micro.css` / `kinetic.css`, `glassVariant` liquid glass controls, 6 tactile craft controls, 10 kinetic `UiBottomNav` modes, and zero-shift hover/counter rules).
  - Updated `build-registry.mjs` (`styleLayers` + `llms.txt`), `ui-engine.mjs` (`ui sync --mode css` + `ui brief`), and `mcp-server.mjs` to surface layered CSS slices and JS subpaths.
  - Added mechanical skill portability, size (`<=12.5 KB`), layer-reference, and lockstep version/count guard in `tests/architecture-layers.test.mjs` (covering `SKILL.md`, `DESIGN.md`, `integration.md`, `README.md`, and `README.en.md`).
- **Core Package, Script & Catalog Hardcoding Elimination**:
  - Consolidated `UiTaskLog` terminal colors (`ai-base.css`, 35 literals → 0), `[data-ui-base="warm|cool|ambient"]` colorways (`liquid-glass.css`, 16 → 0), and minimal dark `UiBottomNav` baseline (`business.css`, 5 → 0) into canonical L0 tokens (`packages/tokens/tokens.json`), switched `scrollbars.css` root fallbacks to `currentColor` / `Canvas` (10 → 0), and switched `desktop-shell.css` & `effects/craft.js` alpha masks from `#000` to `black`.
  - Exported `BACKDROP_DEFAULT_COLOR` and `DITHER_DEFAULT_COLOR` from `@ai-design-system/effects` so Vue and React adapters share one source of truth (ratcheting `audit-hardcoded.mjs` budgets down to `color: 50`, `spacing: 37`).
  - Synced `README.md` / `README.en.md` (`v1.34.0` → `v1.42.1`), eliminated stale `"1.24.0"` fallbacks in `build-registry.mjs` / `mcp-server.mjs`, and replaced hardcoded component/theme counts and old version strings in workshop previews (`ModernCraftPreviews.vue`, `CatalogComponentPreview.vue`, `EnterpriseDomainPreviews.vue`, `CasePage.vue`).

## [1.42.0] - 2026-12-26

### Architecture & Layered Decoupling (100% Backward Compatible)

- **Disjoint Modular CSS Layers (`@ai-design-system/{styles,ui,react}`)**:
  - Partitioned monolithic `core.css` into 3 zero-overlap CSS slices with independent `ui doctor` budgets: `./primitives.css` (everyday controls, theme foundation, scrollbars & `UiAppearancePicker`), `./domain.css` (business/workbench/MaaS/governance/billing/ops/media/charts/app-shell), and `./micro.css` (micro-interactions & liquid glass optics).
  - Preserved `./core.css` as the exact cascade-identical compatibility bundle.
- **Layered JS Subpath Entrypoints (`@ai-design-system/{ui,react}`)**:
  - Split monolithic `./core` into four clean, code-split subpaths across both Vue 3 and React 19: `./primitives`, `./domain`, `./charts`, and `./kinetic` (cutting Vue primitives chunk from `546 kB` down to `190 kB` raw / `49 kB` gzip).
  - Kept `./core` and root `.` as 100% backward-compatible facades re-exporting all 595 components with zero breaking changes.
- **Mechanical Architecture Guardrails (`npm run check:layers`, `tests/architecture-layers.test.mjs`, `docs/ARCHITECTURE-LAYERS.md`)**:
  - Added automated dependency-direction checks blocking upward package imports, preventing `./primitives` from pulling vertical domain modules, verifying disjoint CSS slice partitioning, and locking React/Vue subpath parity.

## [1.41.0] - 2026-12-25

### Added

- **10 Kinetic Bottom Navigation Modes (`UiBottomNav` Vue 3 & React 19, `@ai-design-system/effects`, `kinetic.css`, Catalog `#motion`)**:
  - Upgraded `UiBottomNav` from 5 classic modes to **15 full variants**, adding 10 tactile physical motion variants with dual-framework parity and automatic `UiIcon` inference:
    - `expand-pill` (`01 · 伸缩标签`), `notch-island` (`02 · 浮岛让位` — GPU-translated Bezier U-notch cradle + floating orb), `elastic-line` (`03 · 弹线落点` — directional span-aware stretch bar), `frosted-lens` (`04 · 磨砂透镜` — sliding convex refractive glass lens tied to `--ui-glass-blur`/`--ui-glass-tint`), `flip-tile` (`05 · 翻面选中` — true 3D `rotateY(180deg)` perspective card flip), `orbit-center` (`06 · 环轨居中` — cyclic orbital carousel centering + pagination dots), `drawer-bookmark` (`07 · 抽屉书签` — tokenized pastel bookmark pocket pop-up), `spotlight` (`08 · 聚光追踪` — volumetric top-down cone spotlight beam), `split-island` (`09 · 双岛开合` — dynamic dual-island split & merge with detached active circle), and `ink-metaball` (`10 · 墨滴相连` — dual-velocity SVG gooey metaball ink bridge with `prefers-reduced-motion` and scroll-pause safety).
  - Exported shared `BOTTOM_NAV_KINETIC_VARIANTS`, `isKineticBottomNavVariant`, `inferBottomNavIconName`, and `computeBottomNavOrbitSlot` from `@ai-design-system/effects`, re-exported from `@ai-design-system/ui/core` and `@ai-design-system/react/core`.
  - Added live 10-variant showcase gallery in Catalog `#motion` (`MotionExamples.vue`) and upgraded `UiBottomNav` component preview (`CoreShellPreviews.vue`) & workbench switcher (`WorkbenchExamples.vue`).

## [1.40.2] - 2026-12-25

### Fixed & Improved

- **Unified Liquid-to-Glacier 0%–100% Frost Spectrum & Zero-ReRender 120fps Drag (`UiAppearancePicker`, `tokens`, `styles`, `home.css`)**:
  - Realigned the Liquid Glass adjustment strip onto one intuitive left-to-right axis: **`0%` (far left · 清透 / Clear)** reproduces homepage crystal liquid refraction (`blur(1.5px)`, `~8–14%` tint), **`48%` (柔霜 / Frosted)** delivers balanced Apple frosted glass (`blur(16px)`), and **`84%–100%` (far right · 冰川 / Glacier)** shifts continuously into cool icy glacier frost (`blur(20px)`, icy glacier tint).
  - Synced the 3 preset buttons (`清透` / `柔霜` / `冰川`) bidirectionally with the `0%–100%` slider and updated `THEME_PACKS.liquid` default `transparency` to `86` (`14%` frost) for instant crystal-clear liquid glass out of the box.
  - Eliminated drag stutter completely: pointer dragging performs zero Vue/React component re-renders (updating only range fill, numeric label, and cached `.ui-theme` / `:root` `--ui-glass-tint` inside `rAF`, pausing `UiLens` SVG `feDisplacementMap` via `data-ui-glass-dragging="true"`, and committing reactive state once on pointer release).
  - Removed hardcoded glass blur/opacity overrides in `apps/catalog/src/home.css` so the homepage hero stage, navbar, style cards, and gallery cards all morph smoothly from crystal liquid to glacier frost.

## [1.40.1] - 2026-12-25

### Fixed & Improved

- **120fps Liquid Glass Slider & Crystal-Clear Optical Parity (`UiAppearancePicker`, `appearance-picker.css`, `liquid-glass.css`, `kinetic.css`, `languages.css`)**:
  - Added pointer-drag `requestAnimationFrame` fast path in Vue & React `UiAppearancePicker`: dragging the transparency slider writes only `--ui-glass-tint` (with `data-ui-glass-dragging="true"` pausing competing CSS transitions) and commits state/persistence once on pointer release — eliminating per-pixel store/localStorage/DOM thrash while preserving immediate emission for keyboard & programmatic events.
  - Replaced hardcoded `90%`/`92%` opaque `.ui-ap-panel` backgrounds in Liquid Glass mode with live crystal-clear optics tied to `--ui-glass-tint`, `--ui-glass-blur`, `--ui-glass-saturation`, `--ui-glass-brightness`, diagonal sheen, and specular rim highlights.
  - Tuned `[data-ui-glass="clear"]` tint scaling (`0.56×` multiplier, `2px` crisp blur, `2.0×` saturation, `1.07` brightness) and connected `liquid-glass.css` & `kinetic.css` (`UiCraftCard`) live to the transparency slider for true homepage-grade Apple Liquid Glass translucency in light & dark modes.

## [1.40.0] - 2026-12-25

### Added & Improved

- **Zero-Badge-Soup `UiBadge` Craft System (`dot` + `compound` + `quiet` on Vue 3 & React 19, `packages/styles/src/core-base.css`, `packages/ui/src/primitives/UiBadge.vue`, `packages/react/src/primitives/primitives.tsx`)**:
  - Added **`variant="dot"`** (Scheme A · Linear precision status dot with subtle halo + zero boxy borders) for everyday status labels.
  - Added **`variant="compound"`** with **`prefix`** prop / `#prefix` slot (Scheme B · Stripe hardware split nameplate welding `[Status Level | Diagnosis]` into one crisp divided badge — auto-enabled whenever `prefix` is passed).
  - Added **`variant="quiet"`** + **`mono`** prop for low-noise, borderless inline metadata chips (API paths, UA strings, target accounts) so metadata never competes with primary status badges.

## [1.39.0] - 2026-12-25

### Added & Improved

- **Upgraded Dual-Layer Luminous `UiGlowBorder` & Dark `UiCraftCard` Hierarchy (`packages/styles/effects.css`, `packages/styles/src/kinetic.css`, `packages/ui/src/effects/UiGlowBorder.vue`, `packages/react/src/effects/effects.tsx`)**:
  - Upgraded `UiGlowBorder` with an elongated comet beam (`1.5px` light / `2px` dark rim) paired with a matched-phase soft outer bloom halo (`blur(10px–20px)`), new `intensity="subtle|standard|vivid"`, `trigger="always|hover|focus"` (zero idle cost until hovered/focused for safe dashboard-wide promotion), `frame="tray|flush"` (tight card-hugging edge without extra tray padding), `dual` symmetric opposing beams, and automatic `[data-ui-scrolling="true"]` pause.
  - Boosted dark-mode `UiCraftCard[data-surface="porcelain"]` magnetic pointer border spotlight (`360px` radius, richer accent + specular mix).
- **Merged Glacier Glass into Unified Liquid Glass (12 Balanced 4×3 Themes) + Progressive Liquid Glass Adjustment Bar (`packages/tokens/appearance-presets.js`, `packages/tokens/i18n.js`, `packages/ui/src/shell/UiAppearancePicker.vue`, `packages/react/src/shell/appearance-picker.tsx`, `packages/styles/languages.css`, `packages/styles/src/liquid-glass.css`, `packages/styles/src/appearance-picker.css`)**:
  - Consolidated redundant `frost` (`冰川琉璃`) into `liquid` (`液态玻璃`) — achieving a balanced 12-theme (4×3) grid while keeping `frost-gold` (`黑金奢曜`) and `design="glass"` intact and redirecting legacy `frost`/`glacier` aliases seamlessly to `liquid`.
  - Added `"tinted"` high-contrast glass finish (`DEFAULT_GLASS_VARIANTS`: `清透` / `柔霜` / `高对比`) and live `--ui-glass-tint` coupling across `ios` light & dark panels.
  - Built a progressive **Liquid Glass Adjustment Strip** directly into both Vue & React `UiAppearancePicker` (auto-expands only when Liquid Glass is active, stays cleanly hidden on all other 11 themes, works controlled or uncontrolled out of the box).

## [1.38.2] - 2026-12-25

### Added, Fixed & Optimized

- **Single-Pass RG `UiLens` Chromatic Refraction & Zero-Lag Liquid Glass (`packages/effects/optical.js`, `packages/ui/src/motion/UiLens.vue`, `packages/react/src/primitives/primitives.tsx`, `packages/styles/languages.css`, `apps/catalog/src/{App.vue,home.css,studio.css}`)**:
  - Added packed single-image RG displacement map `xyUrl` in `buildLiquidLensMaps` (preserving `acrossUrl` / `downUrl` backward compatibility) and cut both Vue & React `UiLens` SVG filter graphs in half (16 → 8 primitives, `maxResolution: 256`, plus 1-pass fast path when `dispersion <= 0.01`).
  - Restored authentic SVG `var(--ui-refraction)` optical refraction in `packages/styles/src/liquid-glass.css` and eliminated `background-attachment: fixed`, fixed full-viewport wallpaper invalidation, and nested double-pass `backdrop-filter` stacking across `ios` / `glass` panels & controls (`styles/languages.css` -103 bytes; Chromium scroll benchmark: 114.6–143.5 FPS across homepage, `#catalog`, and `#templates`, `0` frames > 50ms).
- **System-Wide Parent-Child Control Inheritance Fixes (`packages/styles/src/core-base.css`, `packages/styles/languages.css`)**:
  - Unified `UiSwitch` geometry onto `.ui-switch-track` (`--ui-switch-travel` + `--ui-switch-scale` padding), removed hardcoded `translateX(...)` overrides across 9 themes, eliminated cyan rim bleed on green `ios` tracks, and aligned dark checked thumbs to `var(--ui-on-accent)` (`ios` retains crisp `#fff` 24×24 circle).
  - Scoped `.ui-input:not(.ui-pin-digit)` across `ios`/`base`/`carbon`, synced `--ui-seg-inner: 999px` and `base` segmented tokens, and restored `UiSlider` thumb elevation in `base`.
- **Standalone Full-Bleed Brand Homepage (`apps/catalog/src/{HomeLanding.vue,home.css,App.vue}`)**:
  - Added zero-sidebar full-bleed landing page at `/` & `#home` with floating pill navbar `<UiLens>`, live interactive craft stage, 100% `--ui-*` tokenization, and concentric squircle radii (`--home-radius-tile` / `--home-radius-inner`).

## [1.38.1] - 2026-12-25

### Changed & Cleaned

- **Catalog Dead CSS & Dependency Hygiene (`apps/catalog/src/*.css`, `package.json`)**:
  - Pruned 782 lines of unreferenced legacy catalog CSS across `library.css` (-550), `studio.css` (-224), `assets.css` (-5), and `cases.css` (-3) via PostCSS AST while preserving live `:is()`/`:where()` selector branches.
  - Removed unused `prettier` devDependency from root `package.json` / `package-lock.json` and refreshed `registry/manifest.json` & `llms.txt`.
  - Ships full `v1.38.0` Cool Obsidian dark craft, multi-spectral aurora breathing tokens, and scroll-safe primitives cleanly across all 6 workspace packages.

## [1.38.0] - 2026-12-25

### Added & Improved

- **Cool Obsidian Dark Craft, Multi-Spectral Aurora Backdrop & Scroll-Safe Primitives** (backported from `ohlao-ops` `v2.5.13`–`v2.5.14`):
  - **Unified Cool Obsidian Dark Surface Ladder (`packages/tokens/tokens.json` → `tokens.css` / `definitions.js` / `dtcg.tokens.json`)**: Aligned default `dark` (`#0c1018` canvas → `#131924` surface → `#1b2333` raised → `#161d2b` soft, `#252f42` hairline border) and `palettes.ios.dark` (`#0a0e16` → `#121824` → `#1a2233`) into a cohesive cool slate-obsidian tonal ladder with Apple/Linear dual-bevel elevation (`8.5%` top rim + `1px` dark outer bevel + deep diffuse shadow), eliminating warm-card vs cool-sidebar tone splits.
  - **Anti-Plastic Dark Wireframes & Matte Controls (`packages/styles/src/core-base.css`, `liquid-glass.css`, `kinetic.css`, `packages/styles/languages.css`)**: Replaced chalk-white dark borders (`#ffffff26`, `#ffffff2e`, `#7dd3fc47`) across `ios`, `glass`, `liquid-glass`, and `UiCraftCard` with crisp `7.5%` hairlines + `8.5%` top rim highlights; removed heavy `backdrop-filter` from scrolling `ios` dark panels while preserving frosted floating chrome; refined dark switch/slider thumbs to a matte cool off-white without glossy white rim halos.
  - **Token-Driven Multi-Spectral Aurora & Inset Tile (`packages/tokens`, `packages/styles/src/liquid-glass.css`, `visual-weight.css`)**: Added `--ui-aurora-1..4`, `--ui-dur-aurora`, `--ui-inset-bg`, `--ui-inset-border`, `.ui-inset-tile`, and scroll-safe `[data-ui-decoration="aurora"]` / `[data-ui-mode="dark"][data-ui-base="ambient"]` / `.ui-aurora-backdrop` (pure GPU `opacity` breathing, `contain: strict`, auto-paused on `[data-ui-scrolling="true"]` and `prefers-reduced-motion: reduce`).
  - **Scroll-Safe Effects (`packages/effects/ux-primitives.js`, `packages/react/src/core/kinetic-cards.tsx`)**: Added `persistDebounceMs`, `flush()`, and `destroy()` to `createScrollRestoration`; added `observeScrollPause()` helper to drive `data-ui-scrolling="true"`; updated `UiCraftCard` to skip pointer-glow layout reads while scrolling.

## [1.37.1] - 2026-12-25

### Fixed & Hardened

- **Zero-Shadow / Zero-Inline-Style / Catalog Tokenization Sweep**:
  - Added `--ui-shadow-inset-sm` and `--ui-shadow-success` to `@ai-design-system/tokens` (`tokens.json` → `tokens.css` / `dtcg.tokens.json`).
  - Eliminated all remaining usage-layer `box-shadow` (`26 → 0`), raw transparent hex/rgba colors in `ai-base.css` and `desktop-shell.css`, and raw multi-step spacing literals in `app-shell.css`, `micro-interactions.css`, and `core-base.css`.
  - Replaced all 40+ hardcoded camelCase React inline style literals (`fontSize`, `gap`, `padding*`, `margin*`, `borderRadius`, `zIndex`) across 20 component files (including `kinetic-cards.tsx`, `kinetic-charts.tsx`, `billing.tsx`, `governance.tsx`, `micro.tsx`) with canonical `--ui-*` CSS variables.
  - Tokenized catalog showcase stylesheets (`apps/catalog/src/{studio,library,assets,cases,cases/design-cases}.css`) for `backdrop-filter: blur(...)`, `z-index`, `cubic-bezier`, `box-shadow`, and shell surfaces (`ios` / `glass` / `carbon` / `brutal` / `nexus`).
  - Upgraded `scripts/audit-hardcoded.mjs` to 11 CI-guarded categories with 9 strict-zero gates (`radius: 0`, `shadow: 0`, `fontSize: 0`, `duration: 0`, `zIndex: 0`, `fontWeight800: 0`, `cubicBezier: 0`, `blur: 0`, `jsInlineStyle: 0`) and lowered remaining ratchets (`color: 57`, `spacing: 39`).

## [1.37.0] - 2026-12-25

### Added & Changed

- **Six Premium Hardware-Craft Controls (PR #15 merged cleanly atop `v1.36.1`, Vue 3 + React 19, verified exports 595 = 305 Vue + 290 React)**:
  - **`UiSwitch` (Toggle)**: Pure-white thumb with top inner highlight, press-stretch, inset track, deep accent gradient when on (zero glow), `size` / `showState` / `onLabel` / `offLabel` / `hideLabel`, ≥40px touch target, single-source `--ui-switch-*` geometry preserving per-design anatomy across all design languages (`ios` pill / `geist` crisp / `brutal` hard edge).
  - **Segmented (`UiSegmentedControl` / `UiTabs variant="segment"` / `UiViewSwitcher`)**: Borderless with no grey backing in neutral themes, floating white selection, concentric radii (`--ui-seg-outer` capped at `18px`), elastic/FLIP sliding indicator, arrow-key navigation, badge counts, horizontal overflow scroll, and `size`/`block`.
  - **`UiSlider` & `UiRangeSlider` (now symmetric on Vue 3 & React 19)**: Single/dual/multi-handle slider with precision ticks, tick labels & scale, live value bubble, deep-gradient active fill, white thumb with press enlarge, and keyboard stepping (**React adds `UiSlider`**, `UiRangeSlider` becomes a clean dual-thumb wrapper).
  - **`UiNumberInput` (Numeric Stepper)**: Distinct from flow `UiStepper`, adds press feedback, long-press auto-repeat, digit roll, min/max disabled states, `unit`, keyboard arrows, and `size`.
  - **`UiTagsInput`**: Tag enter/exit motion, backspace-deletes-last, paste splitting, duplicate & max-limit hints with counter, focus ring, and delete hover.
  - **`UiPinInput` (OTP, Vue 3 + React 19)**: Auto-advance/retreat, whole-string paste, completion callback, error shake, `mask`, `separator`, `inputmode="numeric"`, and `autocomplete="one-time-code"`.
  - **Catalog `#controls` Showcase & Single-Source Motion Tokens**: Added `--ui-ease-premium`, `--ui-motion-premium`, `ControlsPremiumExamples.vue`, and `tests/controls-premium.test.mjs` while keeping `UiCarousel` (Vue + React) and `v1.36.1` CI hardcoded-value ratchet gates 100% intact.

## [1.36.1] - 2026-12-24

### Fixed

- Moved `--ui-presence-ring-*`, `--ui-drop-line-*`, and `--ui-tour-backdrop-ring` custom properties out of `@keyframes ui-empty-float` into `:where(.ui-theme)` in `packages/styles/src/micro-interactions.css`, eliminating CSS minifier warnings and restoring presence/drop-line/tour ring token resolution.

## [1.36.0] - 2026-12-24

### Added & Changed

- **Wave A + Wave B Hardcoded Tokenization & Expanded CI Ratchet Gates (`packages/tokens`, `packages/styles`, `packages/ui`, `packages/react`, `scripts/audit-hardcoded.mjs`)**:
  - Expanded `@ai-design-system/tokens` (`tokens.json` → `tokens.css` / `dtcg.tokens.json`) with complete semantic scales for **blur** (`--ui-blur-xs/sm/md/lg/xl`), **z-index stacking** (`--ui-z-base/raised/header/drawer/popover/modal/floating`), **motion durations & curves** (`--ui-dur-base/medium/deliberate/pulse/ambient`, `--ui-ease-out-soft/spring-soft`, all zeroed under `prefers-reduced-motion`), **typography** (`--ui-font-xs/lg/xl/2xl`), **spacing** (`--ui-space-7/12`), and **shadows** (`--ui-shadow-sm/md/lg/focus/danger/accent-inset/accent-glow`), plus unified **`THEME_EDITOR_DEFAULTS`** & **`THEME_EDITOR_PRESETS`** exported from `@ai-design-system/tokens` (eliminating 64 duplicated preset hex literals across Vue & React `UiThemeTokenEditor`).
  - Tokenized all 16 usage-layer CSS stylesheets (`micro-interactions.css`, `agent.css`, `business.css`, `app-shell.css`, `native-controls.css`, `data-platform.css`, `liquid-glass.css`, `shell-marketing.css`, `advanced-inputs.css`, `workbench.css`, `charts.css`, `maas.css`, `media.css`, `billing.css`, `governance.css`, `scrollbars.css`) **and** all 4 core component CSS files (`core-base.css`, `ai-base.css`, `kinetic.css`, `desktop-shell.css`), removing those 4 files from `DEFINITION_FILES` exemption so they are permanently guarded by CI.
  - Upgraded `scripts/audit-hardcoded.mjs` with HTML-entity (`&#123;`) and multi-`var()` shadow false-positive fixes, tightened all ratchet budgets (`radius: 0`, `fontSize: 0`, `duration: 5`, `spacing: 51`, `color: 64`, `shadow: 50` across all 20 stylesheets), and added 3 new zero-tolerance gates: **`zIndex: 0`**, **`fontWeight800: 0`**, and **`cubicBezier: 0`**.
  - Added safe line-compaction to `scripts/build-styles.mjs` keeping generated `core.css` (~320 KB raw / ~49 KB gzip) and all 11 bundle budgets green.

## [1.35.0] - 2026-12-24

### Added & Changed

- **Zero-Dependency Symmetric `UiCarousel` & Clean Zero-Prose Catalog Redesign**: Added native CSS `scroll-snap` `UiCarousel` on Vue 3 + React 19, streamlined `#overview` into clean functional category tabs, and achieved 100% live interactive preview coverage across all single-component `#component/<Name>` pages.

## [1.34.0] - 2026-12-24

### Added & Changed

- **Visual weight system** (`docs/visual-weight.md`): surface ladder (`--ui-surface-sunken/canvas/panel/raised/inverse/inverse-raised`), emphasis text ladder (`--ui-text-strong/default/muted/faint` + weight tokens), number weight (`--ui-number-weight/-strong`, sizes, tracking), and status ink/fill/border triples — all `color-mix` derivations of each theme's own tokens in `tokens.json` base/dark, so all 13/14 theme packs follow in light and dark with no per-theme literals. `UiPanel` gains `emphasis="raised|inverse"` (inverse = dark anchor card), `UiStatCard` gains `emphasis="inverse"` and tokenized number weight, sidebar/topbar default rail sinks one rung (`--ui-surface-sunken`), `UiBadge`/delta pills use status ink on fill with border, and `UiButton` primary/secondary/outline/ghost form an explicit weight ladder. `tests/visual-weight.test.mjs` gates token derivation and contrast (status ink/fill ≥ 4.5:1 in every skin × palette × mode).
- **CSS cascade-layer audit & `!important` gate** (`docs/css-layer-audit.md`, `scripts/check-css-layers.mjs`, `tests/css-layers.test.mjs`): aligned `packages/styles/layered.css` with full Tailwind CSS v4 layer order (`@layer reset, theme, base, components, languages, effects, utilities;`), added missing `studio.css` layered import, removed 2 redundant outline `!important` overrides (`31 → 29`, preserving PR #12's `--ui-radius-*` ladder intact), and enforced cross-platform `fileURLToPath` CI gate.
- **Catalog Workshop Homepage Gallery & Dedicated Single-Component Pages (`apps/catalog/`)**:
  - Redesigned `#overview` into a visual-first component gallery with 3-column framed miniature preview cards (`ComponentThumbnail.vue`), category tabs (`精选推荐`, `8 大图表`, `Core 30`, `灵动卡片`, `AI & Agent`, `桌面与工作台`, `动效交互`, `全部组件`), and zero card hover scale/translate jump.
  - Added dedicated per-component routes (`#component/<ComponentName>`) via `ComponentDetailPage.vue` with live interactive preview (`自适应` / `390px`), synced `Vue 3` / `React 19` code & layered CSS snippets, Props/Events reference table, AI Markdown copy, prev/next & related component cards, plus direct component browsing in the left sidebar (`CatalogNavigation.vue`) and `⌘K` palette.
  - Added `ModernCraftPreviews.vue` covering all 56 remaining v1.25–v1.33 components (8 charts, 4 editorial charts, 10 kinetic cards/charts, desktop islands, AI & motion primitives), achieving **304/304 (100%)** exact live interactive preview coverage gated by `tests/catalog-detail.test.mjs`.

## [1.33.0] - 2026-12-24

### Added

- **Roadmap P1+P2 gaps closed** (`docs/shell-and-gaps.md`): 7 symmetric Vue/React components — `UiSharedElement` (+ `startSharedTransition`), `UiPullToRefresh`, `UiSwipeAction`, `UiBottomSheet`, `UiDeltaBadge`, `UiSearchField`, `UiCoachMark` — verified exports **591 (`304 Vue + 287 React`)**.
- **Self-hosted font subset package**: `@ai-design-system/styles/fonts.css` (also via ui/react `./fonts.css`) — Manrope variable latin, Noto Sans SC unicode-range subsets, IBM Plex Mono latin 400/500/600, `font-display: swap`, zero external requests, OFL licenses included.
- **Utilities**: `haptic`/`useHaptics` graded vibration tokens, `useTableColumns` column drag-reorder + resize + localStorage memory (keyboard paths included).
- **UiIcon expanded 20 → 60** semantic part-animated icons on both frameworks.
- **Eight chart components (Vue+React)**: `UiSankeyChart`, `UiHeatmapCalendar`, `UiBeeswarmChart`, `UiSlopeChart`, `UiBulletChart`, `UiTreemapChart`, `UiRiverChart`, `UiRoseChart` — unified category-token palette, glass follow tooltip, draw-in entrance, cross-chart highlight linking (`highlightKey`), click lock/drill-down, crosshair, legend isolation. See `docs/charts.md`.
- **Hardcoded-color cleanup**: literal colors 674→492, usage layer 313→139 (rest documented exceptions), status-color variants 26→0; `scripts/audit-colors.mjs --check` gate + `docs/hardcoded-colors-audit.md`.
- **a11y CI job**: Playwright a11y audit (shell/menus/keyboard paths) runs on every PR.

## [1.32.0] - 2026-12-24

### Added & Changed

- **Daily Micro-interactions Layer (`packages/styles/src/micro-interactions.css`, merged into `core.css`)**: nav icon four states with per-icon hover motions (`swing/rise/twinkle/bounce/wiggle/spin/draw`) and collapsed tooltip, FLIP list enter/leave/move, drag-sort states, success-check stroke draw, error shake, theme sun/moon morph, context menu, badge pop, skeleton-to-content crossfade, toast stacking, command highlight slide, switch/checkbox/radio physics, scroll reveal/back-to-top/progress, empty-state float and presence breath. All ride motion tokens and collapse under `prefers-reduced-motion` / `data-ui-motion="none"`.
- **9 symmetric Vue 3 & React components** in core entry: `UiSuccessCheck`, `UiFlipGroup`, `UiSortableList`, `UiThemeToggle`, `UiContextMenu`, `UiBackToTop`, `UiReveal`, `UiScrollProgress` — verified exports **561 (`289 Vue + 272 React`)**.
- **Upgraded existing components (backward compatible)**: `UiSidebarNav` gains `icon`/`iconMotion`/`collapsed`; `UiButton` gains `success` state; `UiBadge` gains `value`/`pop`; `UiInput` shakes once on error; `UiSkeleton` crossfades into content.
- Docs export counts corrected from stale 497 to 561; see `docs/micro-interactions.md`. Added `tests/micro-interactions.test.mjs`.

## [1.31.0] - 2026-12-24

### Added & Changed

- **Collapsible & Draggable Dual-Pane Workbench & Side Panel Overview (`packages/ui`, `packages/react`, `packages/styles`)**:
  - Upgraded **`UiDesktopShell`** (Vue & React) with `leftCollapsed` / `rightCollapsed` independent folding and `resizable` pointer/keyboard drag sizing (`leftWidth` / `rightWidth`, `min/max` clamps, double-click default reset).
  - Added symmetric Vue 3 & React 18/19 **`UiPaneResizer`**, **`UiAutonomySwitch`** (inline compact `审批 / 自动 / 专注` pill for composer footers), **`UiSidePanelOverview`** (compact top-right overview popover with diff deltas, live stat counts & half-filled `Ctrl+Shift+B` side-panel toggle), **`UiDirectionTabs`** (clean-room Cult-UI-inspired direction-aware spring tabs), **`UiFamilyDrawer`** (clean-room Cult-UI-inspired multi-view adaptive mobile bottom drawer), and AI **`UiChoicePoll`** (clean-room Cult-UI-inspired inline single/multi-select decision poll with keyboard navigation and proportional result bars) — bringing verified production exports to **535 (`276 Vue + 259 React`)**.
  - Added full `--ui-desk-*` / `--ui-*` styles for all 6 primitives in `packages/styles/src/desktop-shell.css` and `packages/styles/src/agent.css` with zero hover jump/scale and strict `prefers-reduced-motion` support.

## [1.30.0] - 2026-12-24

### Added & Changed

- **Desktop Islands Workbench Master & Native Craft Tokens (`packages/tokens`, `packages/styles`)**:
  - Added `@ai-design-system/tokens/desktop-shell` (also re-exported from root `@ai-design-system/tokens`): 4-step neutral surface ladders (`cool-neutral` & `warm-paper`, light & dark with >=10:1 surface-to-text contrast), `DESKTOP_LAYOUT_MODES` (`islands | classic | inverted`), `DESKTOP_MOTION_MODES` (`system | full | reduced`), `DESKTOP_AUTONOMY_MODES` (`approve | auto | solo`), `DESKTOP_DENSITY_SPEC` (`13px` chrome, `34px` rows, `10px` radius, `6px` gutter), `resolveDesktopHostBackground()` (for Wails/Electron/Tauri native window background & DWM border color sync), `toDesktopShellCssVars()`, `applyDesktopShellPreferences()`, and `installDesktopNativeGuards()` (cleanly suppresses browser context menu, `F5`/`Ctrl+R`, and `Ctrl+wheel` zoom outside editable inputs).
  - Added modular `@ai-design-system/styles/desktop-shell.css` (re-exported by `@ai-design-system/react/desktop-shell.css` & `@ai-design-system/ui/desktop-shell.css`, plus `style.css` / `layered.css`): zero-shadow Islands layout with `classic` & `inverted` modes, `2px` vertical left focus bar, inverted monochrome primary CTA, zero-blur compact command palette (`440px`, `11vh` top, split `<kbd>` keycaps, bottom scroll-fade mask), 3-state `[data-ui-motion="reduced"]` instant zero-motion rule, equal-width `210px` 3-segment settings spine, sidebar runtime telemetry pill, and amber human-in-the-loop approval intercept bar.
- **Dual-Framework Desktop Workbench & AI Runtime Components (`packages/ui`, `packages/react`, `registry/`)**:
  - Added symmetric Vue 3 & React 18/19 **`UiDesktopShell`** and **`UiRuntimeStatusPill`** (bringing verified production exports to **523: `270 Vue + 253 React`**).
  - Enhanced **`UiCommand`** (Vue & React) with optional `variant="desktop"` rendering split `<kbd>` keycaps and bottom scroll-fade list styling.
  - Added `tests/desktop-shell.test.mjs` and updated `ui doctor` bundle budgets (`styles/desktop-shell.css`).

## [1.29.0] - 2026-12-21

### Added & Changed

- **Quiet Luxury 10-Palette Token Suite & Ribbed Refraction (`packages/tokens`, `packages/styles`)**:
  - Added `@ai-design-system/tokens` **`quiet-luxury.js`** (`./quiet-luxury` subpath + root re-exports): **`QUIET_LUXURY_PALETTES`** (10 curated 4-stop low-saturation Quiet Luxury palettes: `cashmere-sand`, `velvet-bordeaux`, `nordic-fjord`, `smoked-iris`, `amber-dusk`, `champagne-slate`, `venetian-clay`, `silver-noir`, `obsidian-pine`, `kyoto-matcha`), `QUIET_LUXURY_PALETTE_MAP`, `getQuietLuxuryPalette()`, `buildQuietLuxuryGradient()`, and `toQuietLuxuryCssVars()`.
  - Added **`.ui-ribbed-refraction`** (vertical curved ribbed glass sheen overlay with `prefers-reduced-motion` guard) and **`.ui-quiet-luxury-card`** to `@ai-design-system/styles/effects.css`.
- **Release Pipeline Micro-Interaction Card (`packages/ui`, `packages/react`, `packages/styles`, `registry/`)**:
  - Added symmetric Vue 3 & React 18/19 **`UiReleasePipelineCard`** (bringing verified production exports to **519: `268 Vue + 251 React`**): horizontal multi-step progress rail with per-step `tabular-nums` timing (`completed` / `running` / `failed` / `pending`), morphing status pill (`Step X/N` → `Released`), smooth `grid-template-rows` height-morphing detail panel (live running stage → 2-column summary metrics with safe URL guard), environment segmented switcher (`Staging` / `Production`), optional alert badge trigger, morphing primary button (`Cancel` → `Reset` / `Deploy`), and optional `quietLuxury` palette tint.
- **External Benchmark Ledger (`docs/design-absorption.md`)**:
  - Added **CSS Design Awards (`cssdesignawards.com`)** (`WOTD`/`WOTM`/`WOTY`/`Special Kudos` & 3-axis `UI/UX/Innovation` judging benchmark) alongside `Godly`, plus `@guanmo_ai` / `Akash` absorption entries.

## [1.28.0] – [1.28.2] - 2026-12-20 ~ 2026-12-21

### Added & Changed

- **Kinetic Card Material & Non-Bar Data-Viz Family (`packages/effects`, `packages/styles`, `packages/ui`, `packages/react`)**:
  - Introduced `kinetic.css` + 10 dual-framework components (`UiRollingNumber`, `UiCraftCard`, `UiMetricBentoCard`, `UiStackedDeckCard`, `UiActionTriageCard`, `UiLiveSpreadChart`, `UiTactileDumbbell`, `UiKineticRing`, `UiMagneticWaffle`, `UiWaterfallBridge`), bringing exports to **517 (`267 Vue + 250 React`)**.
  - Enforced **zero card `:hover` resize/jump contract** (no `:hover` `scale()` or `translateY()` on cards), upgraded interactive pointer tracking to `pointerenter`-cached `DOMRect` + single-frame `rAF` coalescing, and added per-theme `--ui-kc-*` kinetic material signatures across all 12 design languages (`astryx`, `ios`, `glass` + `black-gold`, `geist`, `carbon`, `material`, `atelier`, `brutal`, `nexus`, `bento`, `obsidian`, `base`).

## [1.27.0] - 2026-12-20

### Added & Changed

- **Editorial Precision Data Visualization Suite (`packages/effects`, `packages/tokens`, `packages/styles`, `packages/ui`, `packages/react`)**:
  - Eliminated "AI plastic chart" gaps (thick rainbow donuts, vertical transparent-gradient bars, mushy cubic-spline noodles, and markerless progress bars) by introducing zero-dependency SVG + `--ui-*` matte chart primitives shared across Vue 3 and React 18/19 (bringing verified production exports to **497: `257 Vue + 240 React`**):
    - **`UiBulletBar`**: Stephen Few precision bullet bar with sharp vertical target benchmark markers, optional qualitative bands, `invert` support for lower-is-better KPIs, and `tabular-nums` delta pills.
    - **`UiProportionBar`**: Segmented horizontal proportion rail + hairline breakdown list with hover/focus cross-highlighting to replace low-density chunky donuts.
    - **`UiMetricBarChart`**: Matte-solid horizontal grouped comparison & vertical distribution bar chart with direct value readouts, hairline grid, and zero vertical transparent gradients.
    - **`UiTrendChart`**: Editorial multi-series trend chart with crisp/monotone-zero-overshoot/step curves, optional dual Y-axes, benchmark reference lines, unified single header legend, and interactive pointer/keyboard crosshair scrub.
  - Added `@ai-design-system/effects` **`chart-primitives.js`** (`computeNiceAxisTicks`, `computeBulletLayout`, `computeProportionLayout`, `computeBarChartLayout`, `computeTrendChartLayout`, `formatCompactMetric`, `resolveChartToneColor`).
  - Upgraded `getChartPalette()` in `@ai-design-system/tokens` to default to `preset: "editorial"` (ink-first + single restrained accent + neutral slate ramp, eliminating default rainbow violet; supports `"editorial" | "monochrome" | "semantic" | "classic"`).
  - Added `plastic-gradient-bar` and `plastic-thick-donut` anti-plastic chart rules to `scripts/lib/ui-engine.mjs` (`ui optimize`).

## [1.26.0] - 2026-12-20

### Added & Changed

- **Own-Project Studio & Workshop Asset Absorption (`packages/effects`, `packages/styles`, `packages/ui`, `packages/react`, `registry/`, `scripts/lib/ui-engine.mjs`)**:
  - Added zero-dependency CJK + Latin token-level LCS diff utility **`computeWordDiff()`** (`@ai-design-system/effects`, `packages/effects/ux-primitives.js`, bounded at 40,000 DP cells with safe block fallback) absorbed from `image-sub2api-studio` (`image-agent-studio`).
  - Added 3 symmetric Vue 3 & React 18/19 `/ai` components (bringing verified production exports to **489: `253 Vue + 236 React`**, all 9/9 `ui doctor` bundle budgets `withinBudget: true`):
    - **`UiCritiqueCard`** (absorbed from `image-sub2api-studio` `AutoTuneCritiqueCard`): AI review & auto-tune critique card with `critiquing` / `passed` / `needs-tune` / `error` states, round score history trail, issues & suggestions lists, inline `<ins>`/`<del>` prompt diff via `computeWordDiff`, and apply/rerun actions.
    - **`UiPreviewBanner`** (absorbed from `craft-workshop` `.tryon-bar`): sticky/inline live try-on & sandbox preview confirmation bar with `accent` / `surface` / `warning` tones, primary/secondary action buttons, and automatic `Escape` exit handling.
    - **`UiThemeTokenEditor`** (absorbed from `craft-workshop` `.tweak-box`): TweakCN-style visual `--ui-*` token composer with 5 curated presets, 6 semantic native color pickers + hex readouts, auto-contrast live mini-card preview sandbox, and reset/export/try-on callbacks.
  - Added `image-sub2api-studio`, `image-agent-studio`, `craft-workshop`, `ohlao-workshop`, `auto-tune`, `critique`, `tryon`, and `tweakcn` lookup aliases to `scripts/lib/ui-engine.mjs` and updated absorption ledgers (`docs/project-absorption-ledger.md`, `docs/design-absorption.md`).
- **CLI Workspace Sync Glob Fix (`scripts/lib/ui-engine.mjs`, `tests/ui-cli.test.mjs`)**:
  - Fixed `ui sync --mode workspace` to expand glob patterns (`*.css`, `*.js`, `*.d.ts`) from `package.json#files` before verifying and copying workspace package artifacts, with live temp-directory test coverage.

## [1.25.0] - 2026-12-20

### Added & Changed

- **Wave 2 High-Craft Primitives, Streaming Generative UI & Hardware Optical Polish (`packages/effects`, `packages/stream`, `packages/styles`, `packages/ui`, `packages/react`, `apps/catalog`)**:
  - Added symmetric Vue & React **`UiMorphText`** (LCS-keyed smooth character/token morphing via `computeMorphTextTokens`) and **`UiGenerativeView`** (allowlisted Generative UI renderer), bringing verified production exports to **483 (`250 Vue + 233 React`)**.
  - Added `@ai-design-system/effects` **`high-craft.js`** (`createTactileSoundController` zero-asset Web Audio micro-sounds, `observeFluidHeight` smooth drawer height transitions, `HAPTIC_PATTERNS` / `triggerHaptic`) and **`studio-3d.js`** (`STUDIO_3D_LIGHTING_PRESETS`, `BLENDER_EXPORT_PROFILES`, `STUDIO_3D_QA_GATES`, `detectWebGpuSupport`, `resolveStudio3DSceneConfig`, `validateStudio3DMetrics`).
  - Added `@ai-design-system/stream` **`markdown.js`** (`repairStreamingMarkdown`, `splitStreamingMarkdownBlocks`) and **`generative-ui.js`** (`validateGenerativeUiSpec` XSS-safe allowlist validator & partial JSON recovery).
  - Enhanced `packages/styles` and core primitives with progressive `@supports (corner-shape: squircle)`, 4-level optical elevation shadows (`--ui-shadow-optical-*` / `--ui-rim-top`), `UiStatCard` hairline strip & `sparkline`, `UiSparkAreaChart` dashed micro-grid/halo, `UiSlotCounter` `Intl.NumberFormat` formatting, spring `UiToastProvider` entry, and workshop 9-standard showcase refinements (`workshop-context.ts`, command palette, search panel, and interactive examples).
- **Tightened Anti-AI-Slop Gates, 3D Closed-Loop QA & License Ledger (`scripts/`, `DESIGN.md`, `README*.md`, `docs/*`, `skills/ai-design-system`, `llms.txt`)**:
  - Tightened `scripts/lib/ui-engine.mjs`: expanded `black-font-weight` to catch `800/900` and `font-extrabold`/`font-black` with `ui optimize --fix` converging to restrained **`600 / font-semibold`**; expanded `hardcoded-indigo-violet` to cover Tailwind default violet/indigo utility classes (`from/via/to/bg-{indigo,violet,purple}-{400..600}`); added low-priority `decorative-ui-glyphs` rule in `ui optimize` (`•`, trailing `→`, decorative UI emojis) and cleaned remaining catalog trailing arrows (`apps/catalog/src` `clean` with `0` suggestions).
  - Recorded external license boundaries for `Gelatin UI` (Free `MIT + Commons Clause v1.0` / Pro non-redistribution & no-AI-training), `Godly`, `Fontshare` (`SIL OFL` vs `ITF FFL`), and `Realtime Colors` in `docs/design-absorption.md`; synchronized `DESIGN.md`, `README.md`, `README.en.md`, `docs/*.md`, `skills/ai-design-system/SKILL.md`, `registry/manifest.json`, and `/llms.txt` to **`v1.25.0`**.

## [1.24.0] - 2026-12-20

### Added & Changed

- **Workshop Information Architecture, Hero Showcase & Single Global Appearance Entry (`apps/catalog`, `tests/*.spec.ts`)**:
  - Removed the redundant `#overview` `.theme-toolbar` (12-language horizontal bar + 16-color drawer), establishing top-bar `UiAppearancePicker` (`DEFAULT_BUNDLES` 4 primary styles + `show-more-bundles` + 3-stop `pickerFont` mapping) as the single global appearance entry while keeping deep 12-theme / 14-skeleton exploration in `#compose`.
  - Consolidated the 20 scattered sidebar channels into a clean 3-tier, 9-entry hierarchy (*开始与定制*, *日常主力控件*, and collapsible *专项扩展与实验室* + footer *安装与接入*) with `.catalog-hub-bar` sub-channel pills, preserving 100% backward compatibility with all 20 `#hash` routes and `?demo=<ComponentName>` deep links.
  - Rebuilt `#overview` with a hero showcase, live interactive 4-primary-theme specimen cards (`paper`, `liquid`, `frost-gold`, `ink`), and a searchable **Core 30 Everyday Primitives** directory; aligned all 46 Playwright E2E checks (`11` spec files).
- **6-Benchmark First-Principles Motion Craft & GPU/Runtime Silkiness (`packages/tokens`, `packages/styles`, `packages/effects`, `packages/ui`, `packages/react`)**:
  - Distilled physical micro-interaction mechanics from `Animate UI`, `React Bits`, `Motion Primitives`, `Cult UI`, `Aceternity UI`, and `Libraries.dev` into existing core/effects primitives (`0` new toy exports, 100% original MIT code respecting upstream Commons Clause boundaries): added 2D dual-spring sliding capsule indicator (`--ui-tab-indicator-x/y/w/h`) to `UiTabs` (`variant="segment"`), spring stroke-draw & pop feedback on `UiCopyButton` / SVG `UiAccordion` chevron / `UiAppearancePicker` mode & check icons, orthogonal CSS `translate: var(--ui-mag-x) var(--ui-mag-y) 0` on `UiMagneticField`, 1px `mask-composite: exclude` specular border ring + `pointerenter` cached `DOMRect` on `UiSpotlight`, and spring morph/reveal curves on `UiMorphPopover` / `UiDynamicIsland`.
  - Calibrated 4-level light/dark surface contrast (`canvas -> surface -> raised -> overlay`), unified `.ui-button` / `.ui-input` / `.ui-select` heights across all 12 visual languages, refactored `UiAppearancePicker` CSS variables (`0` `!important` rules) with collapsible `showMoreBundles` (`zh-CN` / `en-US` / `ja-JP` / `ar-SA`), converted remaining `width`/`height` progress transitions to GPU `transform: scaleX()/scaleY()`, coalesced geometry & pointer handlers via `requestAnimationFrame`, added `WEBGL_lose_context` teardown, and optimized `buildLiquidLensMaps` with zero-GC `Uint32Array` fast paths (`9/9` bundle budgets `withinBudget: true`).
- **3-Tier AI Toolchain, Multi-Client Native MCP & Unified Documentation (`scripts/`, `skills/ai-design-system`, `DESIGN.md`, `README*.md`, `docs/*`, `llms.txt`)**:
  - Upgraded `scripts/lib/ui-engine.mjs`, `scripts/mcp-server.mjs`, and portable `skills/ai-design-system/**` with explicit **3-Tier Theme & Component Priority** (`CURATED_MAIN_THEMES` + `TIER1_CORE_COMPONENTS` 30 everyday primitives -> `TIER2_WORKBENCH_COMPONENTS` -> `TIER3` vertical & optical lab) plus `EXTERNAL_MOTION_ALIASES` / `EXTERNAL_MOTION_GUIDANCE` mapping external motion keywords directly onto native `Ui*` exports.
  - Unified naming and scope boundaries (`OHLao Craft UI` / `@ai-design-system/*` vs `craft.ohlao.cfd` online skin workshop), documented the two-layer theme model (`4` curated primary styles + `12` `THEME_PACKS` ↔ `12` `languages/<design>.css` mapping table), 3-tier component guide, 12 workshop page templates (`design-cases.ts`), and 6-benchmark license/component mapping ledger across `DESIGN.md`, `README.md`, `README.en.md`, `docs/*.md`, and `llms.txt`.

## [1.23.0] - 2026-12-17

### Added & Changed

- **Bespoke Structural Miniature Previews & Obsidian-Gold Dark Lock (`packages/tokens`, `packages/styles`, `packages/ui`, `packages/react`)**:
  - Added `previewDarkLock: true` to `frost-gold` (`黑金奢曜`) so `resolveAppearanceBundlePreview()` always renders deep obsidian `#0b0a08` + 24K brushed gold `#e2be68` even when `adaptivePreview` is enabled in light mode; renamed `ink` badge to `极简工程` (`Minimal Grid`) and enriched `liquid` swatches/decoration.
  - Upgraded Vue `UiAppearancePicker.vue` and React `appearance-picker.tsx` miniature previews (`data-pack`, `data-design`, `data-dark-lock`) with distinct structural artwork per theme (`paper` rice-paper weave + seal, `liquid` aurora mesh + frosted squircle glass, `frost-gold` obsidian diagonal brushed sheen + 24K gold pill, `ink` coordinate grid + sharp `1–3px` zero-shadow wireframe) plus localized craft sub-tags (`宣纸衬线` / `磨砂悬浮` / `曜石鎏金` / `锐角网格`).
  - Relabeled the 6 accent swatches section from `主题配色` / `Color palette` to `点缀色` / `Accent` (with `ja-JP` and `ar-SA` parity) to clearly separate accent overrides from the 4 structural themes.

## [1.22.0] - 2026-12-17

### Added & Changed

- **Zero-Tab Single-Screen `UiAppearancePicker` & Curated Defaults (`packages/tokens`, `packages/styles`, `packages/ui`, `packages/react`)**:
  - Slimmed default picker surface to a single zero-tab screen: **4 curated structural themes** (`CURATED_THEME_PACK_IDS = ['paper', 'liquid', 'frost-gold', 'ink']`), **6 accent dots**, **3 font families** (`现代` / `衬线` / `等宽`), **4 font size stops** (`小` / `标准` / `大` / `特大`), and **2 densities** (`舒适` / `紧凑`), while keeping full `ALL_BUNDLES` (12), `ALL_PALETTES` (22), `ALL_FONTS` (9), and `THEME_PACKS` (12) exports backward-compatible.

## [1.21.0] - 2026-12-16

### Added & Changed

- **Unified 12 `THEME_PACKS`, Curated Palettes/Fonts & Consumer Absorptions (`packages/tokens`, `packages/ui`, `packages/react`, `packages/styles`)**:
  - Promoted `frost` (`霜降 · 冰川`) and `frost-gold` (`霜降 · 黑金`) into canonical `THEME_PACKS` (**12 packs** = perfect `4×3` grid matching all 12 Tier-1 visual languages), derived `DEFAULT_BUNDLES` directly from `THEME_PACK_LIST` with full pack dimensions, and exported `LEGACY_THEME_PACK_ALIASES`, `resolveThemePack()`, `ALL_PALETTES` (22), curated `DEFAULT_PALETTES` (18, `6×3`), `ALL_FONTS` (9), curated `DEFAULT_FONTS` (8, `4×2`), `DEFAULT_DECORATIONS` (7), `applyAppearanceToRoot()` (with optional `meta[name="theme-color"]` sync), and zero-dependency `withThemeTransition()`.
  - Upgraded Vue & React `UiAppearancePicker` to default to canonical `DEFAULT_BUNDLES` (`design="ios"`, `palette="ios"`), smart active-bundle matching across Light/Dark toggles, `showReset` parity, optional 3-state `allowSystemMode` (`light` / `dark` / `system`), `modeLocked` / `modeLockedHint`, optional `decorations` slot in the Style tab, adaptive light/dark bundle previews, and built-in 4-locale i18n (`zh-CN` / `en-US` / `ja-JP` / `ar-SA`) via `@ai-design-system/tokens/i18n`.
  - Expanded `packages/styles/src/appearance-picker.css` frosted panel rules (`ios`/`glass`/`obsidian`/`data-ui-material`) and miniature `[data-ap-style]` previews for all 12 canonical languages; added `bento` and `obsidian` to `coreDesignIds` and `options.palette` in `packages/ui/src/core/composition.ts`.
- **CLI, Native MCP, Workshop & Docs Parity (`scripts/`, `apps/catalog`, `skills/`, `docs/`, `tests/`)**:
  - Expanded `VALID_DESIGNS` to all 12 languages across `scripts/lib/ui-engine.mjs`, `scripts/ui.mjs`, and `scripts/mcp-server.mjs`; derived MCP `TOKEN_PALETTES` / `TOKEN_FONTS` / `TOKEN_MOTIONS` dynamically from `definitions.js`.
  - Added `ui sync --mode workspace` (unpacked monorepo package sync) and included `appearance-presets.js` in `ui sync --mode css`.
  - Replaced hardcoded Catalog bundles (`App.vue`, `AppearanceExamples.vue`) with `DEFAULT_BUNDLES`, added `bento.md` & `obsidian.md` skill theme contracts, synchronized docs/README/SKILL to `1.21.0` (`479` exports: `248 Vue + 231 React`), and made CLI/MCP test version assertions read `package.json` dynamically.

## [1.20.0] - 2026-12-16

### Added & Changed

- **Unified 10 `THEME_PACKS` & 2 New Visual Languages (`packages/tokens`, `packages/styles`, `packages/ui`, `packages/react`, `apps/catalog`)**:
  - Consolidated 10 canonical `THEME_PACKS` (`liquid`, `ink`, `wasteland`, `tonal`, `paper`, `atelier`, `pop`, `nexus`, `bento`, `obsidian`) in `@ai-design-system/tokens/appearance-presets`, driving both Vue and React `THEME_PRESETS` from a single source of truth while retaining legacy preset aliases (`clarity`, `frost`, `frost-gold`, `grid`).
  - Added `bento` and `obsidian` Tier-1 visual languages (`packages/styles/languages/bento.css`, `packages/styles/languages/obsidian.css`) plus 6 palettes (`liquid-glass`, `wasteland-industrial`, `workspace`, `warm`, `bento`, `obsidian`).
  - Unified `UiLayout.vue` and all 12 language slices on `data-ui-design` (replacing legacy `data-language`) and expanded `packages/styles/layered.css` cascade layers (`@layer base, components, languages, effects`).
- **React Domain Modularization & Parity Fixes (`packages/react`, `packages/ui`, `packages/styles`)**:
  - Reorganized `packages/react/src/` into domain subdirectories (`primitives/`, `core/`, `forms/`, `navigation/`, `overlay/`, `data/`, `workbench/`, `maas/`, `ops/`, `platform/`, `governance/`, `billing/`, `media/`, `shell/`, `advanced/`, `ai/`, `effects/`).
  - Aligned React `UiButton` default `variant` to `"secondary"` (matching Vue), forwarded `holdDuration` handlers and merged ref on `<Slot>` (`asChild`), replaced stale `--ui-ink` references with `--ui-text`, and hoisted `mountedThemeCount` to module scope in `UiTheme.vue`.

## [1.15.0] - 2026-12-07

### Added & Enhanced

- **Google Material 3 (`material`) Visual Language & `google` Palette (`packages/tokens`, `packages/styles`, `packages/ui`, `scripts/build-styles.mjs`)**:
  - Added WCAG AA verified `google` palette across `tokens.json` and `dtcg.tokens.json` (`#0b57d0` Workspace light / `#a8c7fa` Gemini dark), `designs.material` tokens (`14px` control / `24px` panel radius, borderless tonal surfaces, soft Material elevation), and standalone Tier-1 stylesheet slice `packages/styles/languages/material.css`.
  - Styled complete Material 3 Expressive grammar across `@scope (.ui-theme[data-ui-design="material"])` and `.ui-layout[data-language="material"]`: borderless tonal surface hierarchy, pill Filled/Tonal buttons (`999px`), tonal active indicator pills for navigation and segmented tabs, filled inputs, and `8px` chip badges.
- **High-Refraction iOS 26 Liquid Glass Overhaul & Live Lens Workbench (`packages/effects`, `packages/ui`, `packages/react`, `packages/styles`, `apps/catalog`)**:
  - Upgraded `computeLiquidBevelProfile` (`bend = 0.9`) and `buildLiquidLensDataUrl` in `@ai-design-system/effects` with thicker convex bevel rims (`up to 28px`) and subtle interior dome magnification curvature (`0.12 * bend`).
  - Tuned Chromium-accelerated single-pass `<feDisplacementMap scale="56">` in Vue `UiLens` and React `ReactLiquidLens`, paired with CSS cyan/rose optical prism micro-dispersion inner edge highlights on `.ui-lens`, vibrant day/night backdrop gradients, `[data-ui-force-glass="true"]` preview bypass under Windows reduced-transparency accessibility mode, and pill elastic buttons while keeping `material="solid"` local overrides untouched.
  - Upgraded `apps/catalog/src/GlassExamples.vue` into a live interactive refraction & draggable water-drop workbench triggered directly on the catalog overview when switching to `glass` / `material="liquid"`, and added `iOS 26 液态玻璃` + `Google M3` presets across `appearance-presets.js`, `App.vue`, CLI, and MCP schemas.

## [1.14.0] - 2026-12-07

### Added & Enhanced

- **Morandi `mineral` Palette, Day/Night System Pairing, i18n/RTL & 6 Cross-Framework Components (`packages/tokens`, `packages/ui`, `packages/react`, `packages/styles`)**:
  - Added WCAG AA verified Morandi `mineral` palette across `tokens.json` and `dtcg.tokens.json`, `resolveSystemThemePair()` for independent light/dark preset pairing, progressive `text-autospace: normal` (with `no-autospace` exemptions), and zero-dependency `@ai-design-system/tokens/i18n` (`zh-CN`, `en-US`, `ja-JP`, `ar-SA` RTL + `useUiLocale()`).
  - Added 6 symmetric Vue + React components bringing verified exports to **445** (**231 Vue + 214 React**): `UiLocaleSwitcher`, `UiPresenceOrb`, `UiVoicePicker`, `UiVoiceCallBar`, `UiCanvasToolbar`, and 8-state `UiTaskLifecycleBadge` (`unknown` / `manual` / `interrupted`).
- **Glisse-Inspired Liquid Refraction Physics & Dual-Spec Optics (`packages/effects`, `packages/ui`, `packages/react`, `packages/styles`)**:
  - Implemented `computeLiquidBevelProfile`, 24-entry LRU `buildLiquidLensDataUrl`, three-regime closed-form damped spring (`stepAnalyticSpring`, `createAnalyticSpring`), and pointer/touch differentiated `attachLiquidPress` in `@ai-design-system/effects`.
  - Updated Vue `UiLens`/`UiSurface` and React `UiSurface` (adding SSR-safe `ReactLiquidLens` and `interactive` press physics), enhanced dual-corner specular highlights on `.ui-lens::after`, and added `.ui-scroll-fade-bar` top/bottom scroll fading.
- **Pixel-Level Visual Grammar & Full-Spectrum Responsive Adaptation (`packages/tokens`, `packages/styles`, `scripts/lib/ui-engine.mjs`, `scripts/mcp-server.mjs`)**:
  - Added fluid layout tokens (`container-max`, `fluid-gutter`, `fluid-gap`), 6 `breakpoints` (`xs` 360px–`2xl` 1536px), and 5 `containers` (`compact`–`max-prose`) with DTCG exports plus `BREAKPOINTS`, `CONTAINERS`, and 5-tier `resolveViewportProfile(width)`.
  - Added pixel-grammar utility classes (`.ui-surface-block`, `.ui-display-metric`, `.ui-breath-stack`, `.ui-breath-pad`, `.ui-optical-play`, `.ui-optical-icon`, `.ui-lock-inline`), `@container ui-adaptive` primitives (`.ui-adaptive-container`, `.ui-adaptive-grid`, `.ui-adaptive-split`, `.ui-adaptive-bar`), and narrow-screen hardening for `UiVoicePicker`, `UiVoiceCallBar`, and `UiCanvasToolbar`.
  - Extended `ui audit` / `ui optimize` (`theme-token-override-risk`, `hardcoded-ui-token-override`, `container-opacity-dimming`, and deterministic `--fix` for `linear-ui-transition`), embedded formal system-sense + 2–3 word visual grammar recipes into `ui brief` / 4-layer review prompts, and added `viewportWidth` support to MCP `design_tokens`.

## [1.13.0] - 2026-12-06

### Added & Refactored

- **Shared Core Compaction & Single-Source Deduplication (`packages/tokens`, `packages/effects`, `packages/ui`, `packages/react`)**:
  - Added `@ai-design-system/tokens/table-model` (with module-level `Intl.Collator` cache, unifying `paginationState`, `filterRows`, `sortRows`, `toggleSelection`, and `computeVirtualWindow`) and `@ai-design-system/tokens/appearance-presets` (frozen `DEFAULT_BUNDLES`, `DEFAULT_FONT_STOPS`, `DEFAULT_FONT_SIZE_STOPS`, `DEFAULT_DENSITIES`, `DEFAULT_DESIGNS`, `DEFAULT_PALETTES`, and `DEFAULT_FONTS` registries exported via `packages/tokens/package.json`).
  - Converted Vue (`packages/ui/src/core/table-model.ts`, `UiAppearancePicker.vue`) and React (`packages/react/src/table-model.ts`, `appearance-picker.tsx`) consumers into thin re-export/binding layers over the single source of truth.
  - Consolidated `clampNumber` across `packages/effects/{index,optical,craft}.js` alongside `DIAL_TICKS`, `DIAL_ARC_*`, `pointerDeltaToDialValue`, `formatDialReadout`, and `computeElasticStretch`; updated `UiTaglineReveal.vue` to share the ref-counted `useReducedMotion()` singleton; removed unused imports in `packages/react/src/primitives.tsx`.
- **UI Token System Optimization (`packages/tokens`, `scripts/build-tokens.mjs`)**:
  - Added semantic `base` tokens in `tokens.json` for focus rings (`focus-ring-width: 2px`, `focus-ring-offset: 2px`), layered stacking (`z-sticky: 10`, `z-dropdown: 1000`, `z-overlay: 2200`, `z-toast: 2400`, while retaining `overlay-z` for compatibility), and typography line heights (`line-height-tight: 1.25`, `line-height-base: 1.6`).
  - Converted `designs.glass` inner edge highlight to theme-adaptive `color-mix(in srgb,var(--ui-glass-edge,#ffffff80) 85%,transparent)`.
  - Precomputed frozen `categoryTokens.{light,dark}` and native color keys at module load in `packages/tokens/runtime.js`, exported zero-dependency `getContrastRatio(hexA, hexB)` and `toCssVars(options)` helpers, and emitted `zIndex` + `typography.lineHeight` groups in `dtcg.tokens.json`.
- **Style Compaction & Documentation Sync (`packages/styles`, `docs/mcp.md`, `skills/ai-design-system`)**:
  - Compacted shared stylesheet rules across `packages/styles/src/{agent,ai-base,appearance-picker,business,core-base,data-platform,governance,maas,media,workbench}.css` with zero visual regression (`core.css` `160,402 B`, `ai.css` `33,221 B`).
  - Added sanitized native MCP server guide (`docs/mcp.md`) and synced `README.md`, `README.en.md`, `skills/ai-design-system/SKILL.md`, and `skills/ai-design-system/references/integration.md`.
- **AI Proactive Optimization & Native Zero-Dependency MCP Server (`scripts/lib/ui-engine.mjs`, `scripts/ui.mjs`, `scripts/mcp-server.mjs`)**:
  - Extracted pure design-system engine logic into `scripts/lib/ui-engine.mjs`, keeping `scripts/ui.mjs` CLI behavior and exit codes compatible while adding `npm run ui -- optimize [targetPath] [--fix] [--raw]`.
  - Added zero-dependency stdio JSON-RPC 2.0 MCP server (`npm run ui:mcp` / `scripts/mcp-server.mjs`) supporting dual NDJSON and `Content-Length` framing, 9 tools (`design_doctor`, `design_find`, `design_show`, `design_list`, `design_brief`, `design_prompt`, `design_audit`, `design_optimize`, `design_tokens`), 3 resources (`design://manifest`, `design://tokens/dtcg`, `design://contract`), and 2 prompts (`design_build_page`, `design_review_page`), covered by `tests/mcp-server.test.mjs` and `tests/ui-cli.test.mjs`.

## [1.12.1] - 2026-12-06

### Fixed

- **Single-Line `base-select` Overflow & Workshop Toolbar Slider Geometry (`packages/styles/src/native-controls.css`, `apps/catalog/src/library.css`)**:
  - Enforced `white-space: nowrap; overflow: hidden; text-overflow: ellipsis;` on native/base-select controls (and `white-space: nowrap;` on `option` items) in `native-controls.css` so long labels no longer wrap into two lines and bloat trigger heights in Chromium `appearance: base-select`.
  - Refined `.theme-toolbar` controls in `apps/catalog/src/library.css`: aligned `select` and `.ui-button` heights to `30px`, widened `select` `max-width` to `176px` for single-line labels (`100% (16px)`, `Geist + Noto 中文`, `清透 · 背景细节`), and converted the glass transparency slider row to a compact single-line inline control (`200px–280px` width on desktop, `100%` stacked on `< 800px`).

## [1.12.0] - 2026-12-06

### Added & Enhanced

- **Orthogonal Textures, Stamp Press Feel, `vermilion` Palette & CJK Serif Tracking (`packages/tokens`, `packages/styles`, `packages/ui`, `packages/react`)**:
  - Added three zero-repaint static surface textures (`decoration`: `paper`, `brushed`, `halftone`) with `contain: paint;` boundary isolation across `languages.css` and all 6 Tier-1 language slices (`base`, `geist`, `astryx`, `carbon`, `atelier`, `glass`).
  - Added `buttonFeel="stamp"` solid-offset press feedback and refactored dark-mode `tactile` top highlight to theme-aware `color-mix`.
  - Added WCAG AA verified `vermilion` (和纸朱印) palette in `tokens.json` / `dtcg.tokens.json` and calibrated `--ui-heading-tracking: 0.03em` when `noto-serif` or `wenkai` is paired with tight Latin languages.
  - Upgraded flagship showcase cases in `apps/catalog/src/cases/design-cases.ts`: `claude` uses `vermilion` + `paper`, and `astryx` uses `brushed`.
- **React Overlay Stack Isolation & RSC Boundary Guard (`packages/react`, `tests/react-overlays.spec.ts`)**:
  - Added module-level `overlayStack` and ref-counted `lockBodyScroll` across `UiDialog` (`UiDrawer`), `UiPopover`, and `UiPopconfirm` so nested Escape/Tab interactions only act on the topmost active overlay and restore trigger focus accurately.
  - Added build-output `"use client";` verification across `packages/react/dist/**/*.js` and an end-to-end nested `UiDialog` + `UiPopconfirm` test in `tests/react-overlays.spec.ts`.
- **Virtual Pinned `UiDataTable` & Streaming `UiAgentShell` Auto-Follow (`packages/ui`, `packages/react`, `packages/styles`)**:
  - Added `stickyHeader`, `maxHeight`, `virtual` (`computeVirtualWindow`), `rowHeight`, `overscan`, and column `pinned?: "left" | "right"` / `width` / `minWidth` symmetrically to both Vue and React `UiDataTable` & `UiTable`.
  - Added `autoFollow` scrolling lock (throttled via `requestAnimationFrame` + `MutationObserver`) and a floating "回到底部 ↓" jump button to both Vue and React `UiAgentShell`, plus `tabular-nums` on `.ui-pagination-summary` and compact table cell spacing under `data-ui-density="compact"`.
- **Downstream `ui audit` Compliance Guardrails & Portable Skill Sync (`scripts/ui.mjs`, `skills/ai-design-system`)**:
  - Extended `ui audit` with actionable `suggestion` guidance per finding and added three consumer rules (`inline-hardcoded-color`, `important-ui-override`, `excessive-backdrop-blur`).
  - Synced `skills/ai-design-system/SKILL.md` and `references/visual-language.md` with all v1.12.0 tokens, table/agent primitives, and audit rules.

## [1.11.3] - 2026-12-05

### Performance & Consumer Resource Optimization

- **Consumer Tree-Shaking & Pure Annotations (`scripts/annotate-react-pure.mjs`, `package.json`)**:
  - Added `scripts/annotate-react-pure.mjs` as a post-`tsc` step in `build:react` to automatically inject `/*#__PURE__*/` before unannotated `forwardRef(` and `createContext(` calls in `packages/react/dist/**/*.js` (8 calls across 4 dist modules), enabling clean single-component tree-shaking while preserving the `UiButton` `asChild` (`@radix-ui/react-slot`) API.
  - Verified via Vite 8 isolated consumer bundles: React `{ UiBadge }` `0.29 KB` min (`0.22 KB` gzip), `{ UiInput }` `0.94 KB` min (`0.53 KB` gzip), `{ UiButton }` `3.74 KB` min (`1.60 KB` gzip), `{ UiWaveLoader }` `3.12 KB` min (`1.39 KB` gzip); Vue `{ UiButton }` `1.84 KB` min (`0.87 KB` gzip), `{ UiWaveLoader }` `3.29 KB` min (`1.47 KB` gzip); Effects `{ enableAutoHideScrollbars }` `0.79 KB` min (`0.41 KB` gzip).
- **Shared Global Observers & Media Query Singleton (`packages/effects`, `packages/ui`)**:
  - Updated `observeActivity` in `packages/effects/index.js` with `sharedActivityHub` (keyed by `IntersectionObserver` + `document` when `IntersectionObserver.prototype.unobserve` is available) so any number of mounted instances share a single `IntersectionObserver`, a single `visibilitychange` listener, and a single `matchMedia` listener, disconnecting everything on last `stop()` while preserving legacy mock compatibility.
  - Guarded `trackDualSpringIndicator`'s `MutationObserver` to re-collect targets only when records are absent or include `childList` mutations.
  - Refactored `useReducedMotion` in `packages/ui/src/core/motion-preference.ts` into a ref-counted module singleton and reused it in `UiWordSwitch.vue` to eliminate duplicate `matchMedia` listeners.
- **Compositor Transitions, Paint Containment & Offscreen Wave Pause (`packages/styles`, `packages/ui`, `packages/react`)**:
  - Converted `.ui-progress-fill` and `.ui-tabs-indicator` to GPU compositor `transform: scaleX(...)` transitions (with RTL support and preserved `--ui-tab-indicator-x`/`--ui-tab-indicator-w` CSS vars), removing `.ui-tabs-indicator`'s permanent `will-change: transform, width;` layer promotion.
  - Added `contain: strict` to `.ui-progress-track` and `.ui-skeleton`, `contain: paint` to `.ui-aurora-bg` and `.ui-glow-border:before`, `contain: layout paint` to `.ui-wave-loader-stage`, and removed 4 hover `box-shadow` transitions in `appearance-picker.css`.
  - Connected Vue & React `UiWaveLoader` to `observeActivity` (keeping React's initial `inView = true` for SSR parity) so offscreen/background wave loaders set `data-paused="true"` automatically without altering the explicit toggle label.
- **Ticker, Hold Progress & Optical Lens CPU/VDOM Reduction (`packages/ui`, `packages/react`)**:
  - `UiNumberTicker.vue`: Cached `Intl.NumberFormat` instances via `computed` and updated `visualEl.value.textContent` directly during 650ms animation frames, syncing reactive `display` only on completion or cancellation.
  - `UiButton` (Vue & React): Drove `holdDuration` fill progress directly via `--ui-hold-progress` CSS custom property, eliminating per-frame VDOM/React state re-renders while preserving external function/object `ref` forwarding and `asChild`.
  - `UiLens.vue`: Added a module-scoped 24-entry LRU `lensCache` (`<script lang="ts">`) and per-instance dimension deduplication to skip redundant pixel-displacement canvas generation.

## [1.11.2] - 2026-12-05

### Changed

- **Effects Engine Reflow & Offscreen Draw Elimination (`packages/effects`)**:
  - `optical.js`: Cached bounding-rect measurements behind `needsMeasure` (only recomputing on `ResizeObserver` / zero size) and guarded `host.dataset.paused` writes and paused offscreen `renderNow(0)` calls with `hasRendered`, eliminating per-frame forced reflows and scroll-boundary GPU redraws.
  - `craft.js` & `index.js`: Guarded `mountDitherCanvas`, `observeActivity`, and `mountBackdrop` against redundant attribute writes and paused offscreen redraws; guarded `enableAutoHideScrollbars()` `data-ui-scrolling` writes so repeated scroll ticks do not invalidate styles unnecessarily.
- **Root `:has()` Selector Removal (`packages/styles/src/scrollbars.css`, `packages/ui`, `packages/react`)**:
  - Replaced all root-level `:root:has(.ui-theme)` / `html:has(.ui-theme)` selectors in `scrollbars.css` with explicit `:root[data-ui-theme="true"]` / `html[data-ui-theme="true"]` maintained via ref-counted mount hooks in `UiTheme` (Vue & React).
- **Pointer rAF Coalescing & Zero-VDOM Text Scramble (`packages/ui`)**:
  - Coalesced `pointermove` CSS variable updates via `requestAnimationFrame` + direct `style.setProperty` on `UiMotionSurface`, `UiSpotlight`, and `UiSurface`, and mutated `.ui-text-scramble-visual` `textContent` directly in `UiTextScramble` without per-frame Vue re-renders.
- **Route Switch, Cases Preview & Glass Composite Optimization (`apps/catalog`)**:
  - Removed full-document `startSafeViewTransition` screenshot blocking during sidebar/hash route switches while preserving safe `#main-content` focus handoff (`main:focus:not(:focus-visible) { outline: none; }`).
  - Pruned below-the-fold sections and dialogs (`v-if="!preview"`) across `#cases` gallery thumbnails (`1511` -> `1060` DOM nodes), added `.case-library-grid > article { contain: layout style; }` and `.case-library-thumbnail { contain: strict; }`, and disabled preview backdrop-filter/animations (`#cases` scroll average `30.4ms` -> `8.8ms`, layout time `80.5ms` -> `0.8ms`).
  - Replaced default sticky `.catalog-subtabs` blur and full-height glass sidebar `backdrop-filter` with lightweight containment (`contain: layout style;`) and lighter topbar blur (`8px`), cutting glass switching from `287ms` to `181ms` (and direct attribute switch to `22ms`).
- **Wide-Screen Header, Subtabs & Card Heading Compaction (`apps/catalog`, `packages/styles/src/core-base.css`)**:
  - Collapsed `.ui-tab-content:empty` (`display: none; padding-top: 0;`), switched `.catalog-subtabs` to `width: fit-content`, compacted `.theme-toolbar` + `.language-picker` inline layout, placed `.demo-card-heading` title/tags on a compact single baseline row, and added footer right padding to prevent overlap with the floating back-to-top button.

## [1.11.1] - 2026-12-05

### Changed

- **Eliminated Top Header & Toolbar Whitespace Across Remaining Views (`apps/catalog`)**:
  - `#cases`: Compressed `.case-gallery-heading` to `18px` inline baseline title matching `.page-heading`, merged search input, 5 category buttons, result count, and clear action onto a single compact `.case-library-toolbar` row (`width: auto` categories), and tightened grid gap from `28px` to `16px`.
  - `#compose`: Wrapped preset selector, `LanguagePicker`, and preview actions inside a compact `.composer-top-bar` surface with inline preset controls, and flattened `.composer-scenario` into a single horizontal strip.
  - `#studio` / `#logs` / `#assets`: Replaced oversized `.studio-intro` (`54px`) and `.task-demo-intro` (`38px`) hero headers and split `.asset-scene-picker` / `.asset-toolbar` controls with compact single-row `.catalog-subbar` strips, and tightened `.asset-stack` gap from `24px` to `14px`.

## [1.11.0] - 2026-12-05

### Changed

- **Long Page Splitting & Section Sub-Bar Flattening (`apps/catalog`)**:
  - Split three overloaded multi-concept catalog views into focused single-purpose routes: `#ai` (In-Context AI Assistant) + `#agent` (Tri-Mode `UiAgentShell` Workbench & Multi-Agent Telemetry), `#motion` (Transitions & Motion Primitives) + `#craft` (Shaders & KitesMotion Micro-Interactions), and `#assets` (Backdrops & Login Scenes) + `#optical` (WebGL2 Optical Glass).
  - Replaced oversized `32px` in-page secondary headers (`.ai-demo-heading`, `.craft-primitives-header`, `.optical-header`) with single-row compact `.catalog-subbar` toolbars while keeping `H1 -> H2` accessibility hierarchy.
- **API Table Drawer, Page Sub-Tabs & RAF-Throttled Back-to-Top (`apps/catalog`)**:
  - Moved the per-group exported API table from bottom-of-page flow into an on-demand right `UiDrawer` (`导出接口 (N)` button in `.page-heading-actions`), reducing component page heights by up to ~785px.
  - Added sticky `.catalog-subtabs` segment filters to `#forms`, `#data`, `#blocks` (defaulting to `分组设置`), and `#themes` (defaulting to `外观与语义色`), plus an `rAF`-throttled floating `回到顶部` button when scrolled past `560px`.

## [1.10.0] - 2026-12-05

### Added

- **Unified Native Browser Controls & Pseudo-Elements Layer (`packages/styles/src/native-controls.css`)**:
  - **P0 (`color-scheme`, `autofill`, `<select>`, `search`)**: Declared `color-scheme: light` / `color-scheme: dark` directly on `.ui-theme`; took over `:-webkit-autofill` background and text fill with `--ui-surface` / `--ui-text` (plus `--task-bg` inside `.ui-task-log`); hid Chromium's default blue `::-webkit-search-cancel-button` across all search inputs; added cross-browser `<select>` styling with dark/light theme-aware chevron fallback (`appearance: none`) and progressive Chromium `appearance: base-select` (`::picker-icon`, `::picker(select)`, `::checkmark`, and option states).
  - **P1 (`range`, `date`/`time`, `number`, `textarea` resizer, `<details>`)**: Unified native `<input type="range">` tracks and thumbs (excluding bespoke `.ui-ap-range-input` and `.ui-elastic-slider-input`), styled `::-webkit-calendar-picker-indicator` and `::-webkit-resizer` for both light and dark modes, hid native `input[type="number"]` spinner buttons, and replaced default `<details> > summary` black disclosure triangles with a rotatable SVG-mask chevron (excluding `.ui-thinking-block`).
  - **P2 (`::selection`, `caret-color`, bare `checkbox`/`radio`)**: Styled global `::selection` and `caret-color` with `--ui-accent`, and aligned bare native `checkbox`/`radio` controls (excluding `.ui-checkbox`, `.ui-radio`, `[role="switch"]`, and `[aria-hidden="true"]` sync inputs) with `--ui-accent` and `--ui-on-accent`, plus `prefers-reduced-motion` and `forced-colors: active` fallbacks.

### Fixed

- **Background Shorthand Conflict Prevention (`core-base.css`, `languages.css`, `ai-base.css`)**: Switched `.ui-input`/`.ui-select` and `.ui-task-toolbar select` fills from `background` shorthand to `background-color` so language skins do not wipe `<select>` fallback arrow backgrounds, and added `carbon` select end-padding protection.

## [1.9.1] - 2026-12-05

### Fixed

- **Root Viewport Scrollbar Styling & Idle Auto-Hide (`packages/styles/src/scrollbars.css`, `apps/catalog/src/App.vue`)**:
  - Extended custom WebKit/Chromium scrollbar rules (including `::-webkit-scrollbar-button { display: none; width: 0; height: 0; }`, `7px` rounded thumb, and dark-mode contrast variables) directly to root `html:has(.ui-theme)` and `html[data-ui-scrollbar-autohide="true"]` so root viewport scrollbars never fall back to Windows native arrowed bars.
  - Enabled `enableAutoHideScrollbars({ idleMs: 800 })` and `:root[data-ui-mode]` sync in the catalog workbench, hiding idle sidebar and viewport scrollbar thumbs transparently until scrolling or hovering, and removed bare `scrollbar-width: thin` from `library.css` mobile rules.

## [1.9.0] - 2026-12-05

### Changed

- **Visual Language Convergence (6 Tier-1 Production Languages)**: Permanently removed the 7 legacy/archived visual languages (`brutalist`, `industrial`, `editorial`, `soft`, `kinetic`, `spectrum`, `material`) across `@ai-design-system/tokens`, `@ai-design-system/styles/languages.css`, `@ai-design-system/ui/core/composition`, `scripts/ui.mjs`, and catalog pickers, leaving the 6 cohesive Tier-1 languages (`base`, `glass`, `geist`, `carbon`, `atelier`, `astryx`).
- **Modular Catalog Navigation & Zero-Hole Grid Layout (`apps/catalog`)**:
  - Split heavy page-level sections and business workbench suites out of `#overview`, `#forms`, and `#navigation` into two dedicated catalog routes under **区块与业务**: **页面区块与官网** (`#blocks`: `UiSettingsSection`, `UiPageHeader`, `UiCtaBand`, `UiSiteFooter`, `UiBentoGrid`) and **业务工作台套件** (`#workbench`: `UiStatCard`, `UiFilterBar`, `UiDateRangePicker`, `UiKeyValueEditor`, `UiBulkActionBar`, `UiChartCard`, `UiModelSelector`, `UiRateLimitBadge`, `UiRangeSlider`, `UiBottomNav`).
  - Balanced all 2-column `.overview-grid` and `.demo-grid` routes (`#overview`, `#forms`, `#navigation`, `#overlays`, `#blocks`, `#workbench`) to eliminate single-card half-row empty holes.

### Fixed

- **Large Container Border-Radius Clipping Guard (`packages/styles/src/core-base.css`)**: Updated `.ui-table-scroll`, `.ui-menu`/`.ui-popover`/`.ui-popconfirm`/`.ui-tooltip`, `.ui-alert`, `.ui-tags`, `.ui-file-drop`, and `.ui-split-group` to clamp radii via `min(var(--ui-radius), 12px)` so pill-shaped control radii never clip multi-line tables or panels into ovals.

## [1.8.0] - 2026-12-05

### Added

- **KitesMotion Precision Micro-Interaction Primitives (+6 exports -> 433 total: 225 Vue + 208 React)**:
  - `UiPullCordSwitch`: Tactile suspended pull-cord switch with spring overshoot (`role="switch"`, `aria-checked`, keyboard Enter/Space toggle).
  - `UiElasticSlider`: Overshoot-damped range slider with real-time capsule pill indicator and standard `<input type="range">` semantics.
  - `UiWaveLoader`: Audio-spectrum pulse loader honoring WCAG 2.2.2 pause-button labeling (`暂停` without `aria-pressed` conflict) and `prefers-reduced-motion`.
- **Modern Web Guidance Native Transitions & Scroll Reveals**:
  - Added SSR/reduced-motion-safe `startSafeViewTransition(updateDom, { focusTarget })` in `@ai-design-system/effects`.
  - Added pure CSS scroll-driven `.ui-scroll-reveal` in `@ai-design-system/styles/effects.css` (progressive enhancement with `@supports ((animation-timeline: view()) and (animation-range: entry))`) plus `css-transition-all` enforcement in `npm run ui -- audit`.
- **Google `DESIGN.md` & `a11y-debugging` Integration**:
  - Added Google Labs-compliant YAML frontmatter (`colors`, `typography`, `rounded`, `spacing`, `motion`, `components`) to root `DESIGN.md`.
  - Added [stitch-and-design-md.md](skills/ai-design-system/references/stitch-and-design-md.md) reference and automated Playwright desktop/mobile accessibility & wide-screen density tests (`tests/a11y-audit.spec.ts`).
- **`UiAvatar` Custom `fallback` & `data-dense` Formatting (Vue & React)**:
  - Added optional `fallback` prop and automatic `data-dense="true"` compact sizing for 3–5 character identifiers (e.g., `OHLAO`).

### Changed

- **High-Density Workbench Catalog Layout (`apps/catalog`)**:
  - Eliminated excessive lateral gutters and stacked headers by converting `<main>` to fluid full-width (`width: 100%; max-width: none`), compressing `.studio-topbar` to `50px`, unifying `.page-heading` into a `34px` single-row workbench bar, preserving semantic `H1 -> H2 -> H3` via `.ui-sr-only`, and replacing hardcoded sample owner names (`林晓`) with `OHLAO`.

## [1.7.0] - 2026-12-05

### Added

- **W3C DTCG Design Tokens (`@ai-design-system/tokens/dtcg.tokens.json`)**: Automated generation of W3C Design Tokens Community Group (`$type` / `$value`) token definitions covering color palettes, light/dark semantic roles, spacing, radii, typography scales, and motion curves alongside `tokens.json` and `tokens.css`.
- **Standard `glacier` Palette & Continuous `13px–19px` Font Scaling**: Added WCAG AA-verified light/dark `glacier` palette to `@ai-design-system/tokens`, expanded valid `scale` range from `[1, 1.2]` to `[0.8, 1.25]` across tokens runtime, Vue `themeAttrs`, and React `themeAttributes`.
- **Optical & Shader Primitives (Batch 1 & Batch 2, +12 dual-framework exports -> 427 total: 222 Vue + 205 React)**:
  - Batch 1 WebGL2 optical & zero-GC primitives: `UiLiquidGlassDock`, `UiOpticalCommandBar`, `UiMagneticVernier`, `UiOrbitalMagnifier`, `UiLiquidMorphButton`, and `UiGyroResonator`.
  - Batch 2 shader & precision micro-interaction primitives: `UiDitherCanvas` (WebGL2 Bayer 4x4/8x8 ordered dithering & halftone shader), `UiProgressiveBlur` (exponential depth-of-field feather mask), `UiMorphPopover` (concentric radius morphing popover), `UiSlotCounter` (decimal vertical wheel counter), `UiRotaryDial` (optical damped instrument dial), and `UiTaglineReveal` (spotlight word-by-word reveal).
- **Aesthetic & Bundle Quality Gates (`scripts/ui.mjs`)**:
  - `npm run ui -- audit [targetPath] [--raw]`: Deterministic CLI scanner catching AI-slop anti-patterns (`hardcoded-indigo-violet`, `banned-marketing-filler`, `black-font-weight`, `raw-window-alert`, `unthrottled-scroll-listener`).
  - Core CSS/JS **Bundle Size Budgets** integrated into `npm run ui -- doctor` (raw + gzip byte ceilings across `tokens`, `styles`, `effects`, `stream`, `ui`, and `react`).
- **Modern Repository Engineering**:
  - `scripts/bump-version.mjs` (`--check` & version bump alignment across root, 6 workspace packages, and internal `@ai-design-system/*` dependencies, with optional `--include-lockfile`).
  - `.github/workflows/ci.yml` covering `pull_request` and `push` with version check, full build/test/registry check, `ui doctor` budget gate, `ui audit`, `pack:all`, and isolated consumer tarball verification (`check:packages`).
  - Root `.editorconfig` and `packages/ui/README.md` + symmetric top-level `main`/`types` fields in `@ai-design-system/react`.

### Changed

- **8 Zero-Duplication Flagship Case Templates (`apps/catalog`)**: Distilled the previous 16 workshop cases into 8 distinct, zero-duplication flagship templates (`apple`, `stripe`, `vercel`, `linear`, `astryx`, `kinetic`, `claude`, `ibm` — 2 per category across Product, Workspace, Editorial/Creative, and AI/Data), eliminating structural cloning while preserving full viewport simulation and code/brief handoff.
- **Floating Glass Workshop Shell & Full `UiAppearancePicker` Sync (`apps/catalog`)**: Connected `.studio-shell` to full theme attributes (`design`, `palette`, `mode`, `density`, `font`, `headingFont`, `motion`, `scale`), added floating liquid-glass sidebar/topbar styling with proper `-webkit-backdrop-filter` / `backdrop-filter` cascade order, bidirectional font-family mapping, and 1px-granular `13px–19px` live scaling.
- **Root Documentation Alignment**: Updated `README.md`, `README.en.md`, `DESIGN.md`, `docs/*`, `skills/ai-design-system/*`, and `llms.txt` to Tier-1 production visual languages (`geist` / `astryx`), 427 dual-framework exports, 8 flagship templates, DTCG token exports, and `ui audit` workflows.

## [1.6.1] - 2026-12-03

### Added

- **`UiAppearancePicker`** (Vue & React): Visual theme preview mini-cards (6 Tier-1 languages + collapsible archived styles), palette swatches, light/dark mode switch, and continuous font-size range slider (`85%`–`120%`).

### Fixed

- Improved catalog route-level code splitting, ARIA semantics, keyboard `:focus-visible` contrast, and 390px mobile drawer layout stability.
- Ensured `packages/react` builds prior to running test suites in `npm run check`.

## [1.6.0] - 2026-12-03

### Added

- **Cross-Platform Desktop & Mobile Primitives**: Frameless desktop window titlebars (`-webkit-app-region: drag / no-drag`), `100dvh` safe-area adaptations, `UiBottomNav`, `UiMobileActionSheet`, and coarse-pointer (`44px`) touch targets.
- **Navbar & Motion Micro-Interactions**: `trackDualSpringIndicator` dual-spring tab underline, `UiPageHeader` (`sticky` / `frosted` / `collapsible` / `autoHide` / `tinted`), `UiExpandableSearch`, and `UiFocusCards`.

### Removed

- Cleaned up deprecated transitional helpers and legacy workshop-only wrappers from consumer bundles.

## [1.5.2] - 2026-12-02

### Fixed

- Enabled global bidirectional WebKit/Chromium custom scrollbars (`scrollbars.css`) without native scrollbar arrows, paired with Firefox `scrollbar-width: thin` fallback.

## [1.5.1] - 2026-12-02

### Fixed

- Resolved deep audit findings across scrollbar coverage, Tailwind CSS v4 unlayered `@property` compatibility in `layered.css`, `UiSelect` keyboard navigation, ARIA attributes, and controlled/uncontrolled state synchronization.

## [1.5.0] - 2026-12-01

### Added

- **Universal Domain Batch 4 (397 total exports)**: Expanded media asset management, inbox workflows, MaaS API gateway panels, and enterprise operational views across Vue and React with full consumer sandbox verification.

## [1.4.0] - 2026-11-29

### Added

- **Universal Domain Batch 3 (+30 components)**: Added billing/metering cards, SRE incident/monitoring timelines, advanced structured inputs, and bidirectional scrollbar refinements across Vue and React.

## [1.3.0] - 2026-11-27

### Added

- **Universal Domain Batch 2 (+30 components)**: Added platform console, RBAC/audit governance, security posture, and multi-agent orchestration components across Vue and React.

## [1.2.0] - 2026-11-25

### Added

- **Universal Domain Batch 1 (+30 components)**: Introduced general workspace, data workbench, and rich feedback primitives for both Vue and React.

### Changed

- Rebranded the system to **OHLao Craft UI** and purged legacy implicit skin aliases in favor of explicit visual languages.

## [1.1.0] - 2026-11-22

### Added

- Automated GitHub Actions release workflow (`release.yml`) packaging offline `.tgz` tarballs and the portable `ai-design-system` Skill archive.
- Expanded `@ai-design-system/react` parity across core primitives and the Agent UI suite while keeping `@radix-ui/react-slot` as the sole external runtime dependency.

### Changed

- Converged the 13 visual languages into **6 Tier-1 production languages** (`base`, `geist`, `astryx`, `carbon`, `atelier`, `glass`) with per-language on-demand CSS (`@ai-design-system/styles/languages/<name>.css`), archiving the remaining 7 experimental directions under an optional disclosure.

## [1.0.0] - 2026-11-18

### Added

- First stable multi-package architecture (`@ai-design-system/tokens`, `styles`, `effects`, `stream`, `ui`, `react`).
- **In-Page AI & Agent UI Suite**: `UiAgentShell`, `UiAgentPlanBar`, `UiThinkingSteps`, `UiToolCall`, `UiApprovalCard`, `UiCitationList`, `UiArtifactCard`, `UiCodeBlock`, `UiSlashCommandMenu`, `UiMessageFeedback`, `UiSuggestionBanner`, and `UiTaskLog`, backed by `@ai-design-system/stream` (SSE + AG-UI event adapter).
- Modular 5-layer CSS architecture (`core`, `languages`, `effects`, `ai`, `studio` + `layered.css` for Tailwind CSS v4) and deterministic AI CLI (`npm run ui -- doctor|find|show|list|prompt|brief|install|sync`) driven by `registry/manifest.json`.
