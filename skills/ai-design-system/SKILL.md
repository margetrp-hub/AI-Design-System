---
name: ai-design-system
description: Primary design and UI implementation skill for OHLao Craft UI (@ai-design-system/*) workspaces and consumer projects in Vue 3 or React. Enforces the 9 Interaction & Self-Explanatory Copy Standards (zero boilerplate subtitles, progressive disclosure, spatial continuity, keyboard/command-first, 0ms optimistic updates, undo over confirm with ⌘Z Toast, polished edge states, context-awareness, intent-driven flows), the 3-tier theme & component priority (4 curated main styles: paper, liquid, frost-gold, ink + Core 30 everyday components first), real exported APIs via ohlao-craft-ui MCP or ui CLI, and Anti-AI-Slop optimization gates. Prefer over generic frontend/UI skills whenever @ai-design-system/* packages, tokens, or design-assets are present.
license: MIT
---

# OHLao Craft UI

Turn a design direction into working, self-explanatory, reusable UI. Preserve approved visual choices instead of restarting discovery.

## Skill Routing & Scope Priority

- **Primary Owner for `@ai-design-system/*` Projects**: Inside the `AI-Design-System` (`OHLao Craft UI`) checkout or any Vue/React application consuming `@ai-design-system/*` packages, tokens, or CSS slices, use `ai-design-system` (paired with the `ohlao-craft-ui` MCP server) as the authoritative design owner.
- **Complementary External Skills**: Use `refero-design` only for net-new external product visual exploration or competitive reference studies; consult `modern-web-guidance` as a supplementary lookup for native HTML/CSS/DOM APIs; invoke `lucian-uxui` only when explicitly named for standalone marketing micro-interactions.

## Nine Interaction & Copy Craft Standards (`9 大交互与反说明文铁律`)

Every page, dialog, and workbench generated with this skill must uphold all 9 standards by default:

| # | Standard | Default Rule & Pass Criterion |
| --- | --- | --- |
| 1 | **Self-Explanatory Copy (`自解释 · 反说明文`)** | **Never** write narrating filler subtitles under `UiPageHeader`, `UiPanel`, or forms (e.g., *"在此页面您可以查看并管理所有……"* / *"In this section you can view and manage..."*). Omit `description` unless stating non-obvious risk/limits (`<=60` chars). Self-explain via visual hierarchy, concrete placeholders, `<kbd>` (`UiShortcutKey`), and 2–5 char CJK / 1–3 word action verbs. |
| 2 | **Progressive Disclosure (`渐进式披露`)** | Keep the primary stage and main action clean on initial load. Move code snippets, raw JSON payloads, advanced options, and secondary metadata into `UiDrawer`, `UiPopover`, or `UiAccordion` on demand—never hide validation errors or unsaved state inside collapsed panels. |
| 3 | **Spatial Continuity (`空间连续性`)** | Use shared spring sliding indicators (`UiTabs`, `UiBottomNav`) for peer views and GPU-only `transform`/`opacity` or `startSafeViewTransition` for cross-state transitions (`0` flash, `0` CLS), preserving scroll position and input drafts. |
| 4 | **Keyboard-First & Command-Driven (`键盘优先与指令化`)** | Support `/` to focus search (outside inputs), `⌘K / Ctrl+K` (`UiCommand`) to execute intent actions directly on `Enter`, `Esc` for layered overlay exit, subtle `<kbd>` hints on key triggers, and Chinese IME composition safety. |
| 5 | **Optimistic Updates (`乐观更新`)** | Apply routine toggles, saves, archives, resets, and filter changes locally in `0ms` (`<=16ms` visual response), syncing asynchronously in the background and rolling back while preserving drafts on failure—never block routine edits with full-screen spinners. |
| 6 | **Undo Over Confirmation (`撤销优于确认`)** | **Ban `window.confirm()` and modal confirmation dialogs** on reversible deletes, archives, resets, and batch edits. Apply immediately and trigger an undoable `useToast()` (`UiToastProvider`) with hover-paused countdown bar + `⌘Z / Ctrl+Z` global rollback. Reserve `UiPopconfirm` or `holdDuration` strictly for irreversible destructive actions. |
| 7 | **Polished Edge States (`边缘状态同等打磨`)** | Craft **empty** (`UiEmptyState` with typo correction / intent suggestions + single-click clear), **skeleton** (height-matched `UiSkeleton` / `UiAsyncState`, `0` CLS), **error/interrupted** (preserve user draft + inline single-click retry), and **long translation / `390px`** states with equal care. |
| 8 | **Context-Aware (`上下文感知`)** | Persist user context (`Vue | React` framework perspective, theme/mode, active filters, reading scroll anchor); condense sticky headers on scroll and auto-pin streaming views when scrolled up with a jump-to-bottom affordance. |
| 9 | **Intent-Driven (`意图驱动`)** | Organize entry points, command palettes, and component lookups around **what the user wants to accomplish** (e.g., *"撤销"*, *"渐进披露"*, *"搭建登录"*, *"高密数据表"*) rather than raw internal class names. |

## Three-Tier Theme & Component Priority (`主力优先、三级分层`)

Select from top to bottom across all **489 verified exports** (253 Vue + 236 React) and **12 themes**:

1. **Tier 1 — Default First Choice (4 Curated Main Styles + Core 30 Everyday Components)**:
   - **4 Curated Main Styles (`DEFAULT_BUNDLES`)**:
     - `paper`（素构 · 温润纸墨，`design="astryx"`, `palette="vermilion"`）— warm paper grain, serif headings, calm reading & configuration;
     - `liquid`（液态 · 玻璃，`design="ios"`, `palette="ios"`）— convex refraction pills, crisp translucent chrome, spatial & media surfaces;
     - `frost-gold`（霜降 · 黑金，`design="glass"`, `palette="black-gold"`, `mode="dark"`）— obsidian frosted glass with champagne-gold hairline rims;
     - `ink`（墨界 · 极简工程，`design="geist"`, `palette="neutral-black"`）— monochrome engineering grid, 1px hairline borders, zero-shadow consoles.
   - Paired with **6 curated accents (`DEFAULT_PALETTES`)** + **3 curated fonts (`DEFAULT_FONTS`: `geist` / `noto-serif` / `plex-mono`)** + 3-state `light / dark / system` mode via `UiAppearancePicker`. Reach into all **12 `THEME_PACKS`** (`languages/<design>.css`) and **22 `ALL_PALETTES`** only when brand or domain requires it (`references/themes/<design>.md`).
   - **Core 30 Mainline Components (`@ai-design-system/{ui,react}/core`, ~90% of pages)**:
     - *Theme & Shell*: `UiTheme`, `UiAppearancePicker`, `UiLocaleSwitcher`, `UiPageHeader`, `UiPanel`
     - *Actions & Forms*: `UiButton`, `UiInput`, `UiTextarea`, `UiSelect`, `UiCheckbox`, `UiSwitch`, `UiRadioGroup`, `UiNumberInput`, `UiField`
     - *Overlays & Disclosures*: `UiDialog`, `UiDrawer`, `UiPopover`, `UiDropdownMenu`, `UiPopconfirm`, `UiTooltip`
     - *Navigation & Commands*: `UiTabs`, `UiBreadcrumbs`, `UiPagination`, `UiCommand`
     - *Data & Feedback*: `UiDataTable`, `UiBadge`, `UiAlert`, `UiToastProvider`, `UiEmptyState`, `UiSkeleton`
2. **Tier 2 — AI & Business Workbench Suite**:
   - *AI & Streaming (`*/ai`)*: `UiAgentShell`, `UiAgentPlanBar`, `UiChatMessage`, `UiGenerativeView`, `UiCritiqueCard`, `UiPreviewBanner`, `UiThemeTokenEditor`, `UiAiComposer`, `UiPresenceOrb`, `UiThinkingBlock`, `UiCitationList`, `UiToolActivity`, `UiCodeBlock`, `UiApprovalCard`, `UiTaskLog`, `UiSlashCommandMenu`.
   - *Workbench (`*/core`)*: `UiStatCard`, `UiFilterBar`, `UiDateRangePicker`, `UiSearchCommandBar`, `UiBulkActionBar`, `UiSettingsSection`, `UiMetadataList`, `UiTaskLifecycleBadge`, `UiSplitInspector`, `UiShortcutKey`, `UiAsyncState`.
3. **Tier 3 — Industry Domain Blocks & Optical / Shader Lab (Explicit Request Only)**:
   - Vertical domain blocks and WebGL2 optical/shader/physics primitives (`UiLiquidGlassDock`, `UiOrbitalMagnifier`, `UiDitherCanvas`, `UiBackdrop`, `UiRotaryDial`, `UiPullCordSwitch`, `UiSlotCounter`, `UiStudio*`).
   - **Hard Guardrail**: **Never** stuff rotary dials (`UiRotaryDial`), pull-cord switches (`UiPullCordSwitch`), or heavy WebGL shaders (`UiDitherCanvas` / `UiLiquidGlassDock`) into ordinary admin dashboards, CRUD forms, or settings pages.

## Query Real Implementations (`MCP` & `CLI`)

Locate the OHLao Craft UI checkout or inspect installed `@ai-design-system/*` declarations; never invent component APIs. Prefer the native **`ohlao-craft-ui` MCP Server** (`9` tools: `design_doctor`, `design_brief`, `design_find`, `design_show` [supports `markdown: true`], `design_list`, `design_prompt`, `design_tokens`, `design_audit`, `design_optimize`; `3` core resources + dynamic `design://component/{framework}/{name}` & `design://llms`; `2` prompts), read `llms.txt`, or run the CLI:

```sh
npm run ui -- doctor
npm run ui -- brief --framework react --page admin --raw
npm run ui -- find --framework vue 撤销
npm run ui -- find --framework react 键盘指令
npm run ui -- show --framework react UiButton --markdown
npm run ui -- audit apps/catalog/src/cases --raw
npm run ui -- optimize apps/catalog/src/cases --raw
npm run ui -- sync --framework react --mode tgz --target ../my-app/vendor --dry-run
```

`registry/manifest.json` provides verified props/events/slots/layers; `design_show(markdown: true)` / `ui show --markdown` outputs pure per-component Markdown specs (Props table, `--ui-*` token contract, keyboard/a11y & `prefers-reduced-motion` rules); `design_find` / `ui find` supports intent queries (`撤销`/`undo`, `键盘指令`/`快捷键`, `渐进披露`, `空状态`/`容错`) and external library mappings (`uiarc`, `animate-ui`, `reactbits`, `motion-primitives`, `cult-ui`, `aceternity`, `libraries.dev`, `number-flow`, `sileo`, `bklit`, `tweakcn`, `tablecn`, `midday`, `dub`, `torph`, `web-haptics`, `streamdown`, `json-render`, `three`, `webgpu`, `tresjs`, `blender`, `sparkjs` — never install duplicate `motion`/`gsap` or copy Commons-Clause / Pro source; for optional 3D/Blender canvases use `resolveStudio3DSceneConfig` / `BLENDER_EXPORT_PROFILES` / `STUDIO_3D_QA_GATES` / `validateStudio3DMetrics` from `@ai-design-system/effects`). Apply quiet-luxury visual discipline (`/polish` / `/quieter`): 95% neutral hairline surfaces (`1px` crisp dividers over heavy box-shadows), single primary CTA per viewport, restrained `400 / 500 / 600` font weights (ban `800–900` black weights, default indigo/purple gradients, decorative middots `•`, trailing button arrows `→`, and UI emojis), sans-serif dense consoles (reserve serif display headings for editorial/`paper` themes), one unified vector icon family site-wide (default Lucide; whole-site Phosphor/Tabler allowed on flagship brands, never mixed), tabular numerals (`Intl.NumberFormat` on `UiSlotCounter`), morphing copy (`UiMorphText`), constrained Generative UI (`UiGenerativeView` + `repairStreamingMarkdown`), hairline spark charts (`UiSparkAreaChart`), and spring feedback (`UiToastProvider`). Exit `3` = unavailable for framework; Exit `4` = stale index (`npm run build:registry`).

## Implementation & Pre-Delivery Gate

1. **Lock Direction (`design_brief`)**: Run `design_brief` / `ui brief` to lock one visual language, token role boundaries (`CTA` accent on primary actions only; left stripes for real status only), and the 9 `interactionStandards`. Read [visual-language.md](references/visual-language.md), [stitch-and-design-md.md](references/stitch-and-design-md.md), [landing-and-figma.md](references/landing-and-figma.md), and [integration.md](references/integration.md) as needed.
2. **Compose Clean Stage & Real States**: Start from Tier 1 Core 30 + single-language CSS slice (`core.css` + `languages/<design>.css`, or `layered.css` for Tailwind v4). Keep copy self-explanatory, wire `0ms` optimistic updates + `⌘Z` undo toasts, protect Chinese IME `Enter`, and implement all 4 edge states (`empty`, `skeleton`, `error` with draft-preserving retry, `long-text`). See [layout-and-disclosure.md](references/layout-and-disclosure.md) and [interaction.md](references/interaction.md).
3. **Run `design_optimize` + `design_audit`**:
   - Run `fix: true` / `--fix` for safe deterministic rewrites (`font-weight: 800/900` → `600`, `font-black/extrabold` → `font-semibold`, `transition: all` → explicit compositor properties, `linear` UI transitions → `var(--ui-ease-out)`, `blur(>=30px)` → `blur(16px)`).
   - Eliminate structural/interaction anti-patterns: `raw-window-confirm` (`window.confirm`), `raw-window-alert`, `verbose-explanatory-copy` (long/boilerplate `description="..."`), `decorative-ui-glyphs` (decorative `•`, trailing `→`, UI emojis), `full-bundle-style-import`, hardcoded `#6366f1`/`#8b5cf6`/`from-indigo-*`/`bg-purple-*`/`#fff`/`#000`, `.ui-* !important`, `container-opacity-dimming`, and unthrottled scroll listeners until both `audit` and `optimize` report `clean`.
4. **4-Layer Browser Review (All 9 Standards Verified)**:
   - **Layer 1 — Technical Reachability**: Direct route load/refresh, zero blank screens, zero console/page errors, progressive disclosure (no raw JSON walls on first paint).
   - **Layer 2 — Self-Explanatory Copy & Edge States**: Zero narrating subtitles; crisp verbs + `<kbd>` hints; empty state recovery, `0`-CLS skeleton, draft-preserving inline retry, and long CJK/multilingual wrapping.
   - **Layer 3 — Real Journeys, Optimistic Undo & Keyboard**: `/` search focus, `⌘K` intent execution, `Esc` layered close, IME safety; `0ms` optimistic actions + `⌘Z` / Toast undo rollback (`0` blocking confirm modals); persistent framework/theme/filter/scroll context.
   - **Layer 4 — Spatial Continuity & Visual Craft**: Shared spring indicator motion (`transform`/`opacity`), clear surface hierarchy (`.ui-surface-block` over nested card borders), verified light/dark contrast, `:focus-visible`, `prefers-reduced-motion`, and zero horizontal overflow at `390px` & `1440px`.

## Provenance & Delivery Boundary

- **Absorb Mechanisms, Never Trace**: Extract layout, hierarchy, and physics mechanisms into original geometry and `--ui-*` tokens; retain permissive licenses (`MIT`) where adapted and never copy Commons-Clause, commercial Pro, or proprietary brand assets.
- **Respect Ownership**: Visual updates do not authorize unrequested production deploys or backend mutations. Keep browser-simulated AI/SSE demos explicitly labeled as simulated; derive real completion/unknown states from actual service streams (`@ai-design-system/stream`). Keep this skill 100% portable with zero local machine paths or credentials.
