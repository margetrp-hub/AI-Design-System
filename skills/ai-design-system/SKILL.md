---
name: ai-design-system
description: Primary design and UI implementation skill for OHLao Craft UI (@ai-design-system/*) workspaces and consumer projects in Vue 3 or React. Enforces the 3-tier theme & component priority (4 curated main styles: paper, liquid, frost-gold, ink + Core 30 everyday mainline components first; AI & workbench suite second; domain blocks & optical/WebGL lab strictly on-demand), real exported APIs via ohlao-craft-ui MCP or ui CLI, and Anti-AI-Slop optimization gates. Prefer over generic frontend/UI skills whenever @ai-design-system/* packages, tokens, or design-assets are present.
license: MIT
---

# OHLao Craft UI

Turn a design direction into working, reusable UI. Use the user's references and product context; a calm workspace and an expressive landing page are both valid. Preserve approved choices instead of restarting discovery.

## Skill Routing & Scope Priority

- **Primary Owner for `@ai-design-system/*` Projects**: Whenever working inside the `AI-Design-System` (`OHLao Craft UI`) checkout or any owned Vue/React application that consumes `@ai-design-system/*` packages, tokens, or CSS slices, use `ai-design-system` (paired with the `ohlao-craft-ui` MCP server) as the authoritative design skill.
- **Complementary External Skills**: Defer to external research skills (`refero-design`) only when conducting net-new external product visual exploration or competitive reference studies; consult `modern-web-guidance` as a supplementary lookup for raw native HTML/CSS/DOM APIs; invoke `lucian-uxui` only when explicitly named or referencing standalone marketing micro-interactions.

## Three-Tier Theme & Component Priority (`主力优先、三级分层`)

Never treat all 479 exports or 12 visual languages as a flat grab-bag. Always select from top to bottom:

1. **Tier 1 — Default First Choice (4 Curated Main Styles + Core 30 Everyday Components)**:
   - **4 Curated Main Styles (`DEFAULT_BUNDLES`)**:
     - `paper`（素构 · 温润纸墨，underlying `design="astryx"`, `palette="vermilion"`）— warm paper grain, serif display headings, calm reading & team configuration;
     - `liquid`（液态 · 玻璃，underlying `design="ios"`, `palette="ios"`）— fluid optical refraction pills, crisp translucent chrome, modern consumer & media surfaces;
     - `frost-gold`（霜降 · 黑金，underlying `design="glass"`, `palette="black-gold"`, `mode="dark"`）— deep obsidian frosted glass with champagne-gold hairline rims for flagship dark dashboards & showcases;
     - `ink`（墨界 · 极简工程，underlying `design="geist"`, `palette="neutral-black"`）— high-contrast monochrome grid, 1px hairline borders, zero-shadow developer & engineering consoles.
     - Paired by default with **6 curated accent swatches (`DEFAULT_PALETTES`)** + **3 curated font presets (`DEFAULT_FONTS`: `geist` / `noto-serif` / `plex-mono`)** + light/dark/system switching via `UiAppearancePicker`. Reach into the full **12 `THEME_PACKS` / `languages/<design>.css`** and **22 `ALL_PALETTES`** only when a page skeleton or brand explicitly calls for another language (e.g., `atelier` for editorial launches, `base` for neutral admin consoles, `nexus` for dense commerce hubs).
   - **Core 30 Everyday Mainline Components (`@ai-design-system/ui/core` & `@ai-design-system/react/core`)** — cover ~90% of standard product UI:
     - *Theme & Shell*: `UiTheme`, `UiAppearancePicker`, `UiLocaleSwitcher`, `UiPageHeader`, `UiPanel`
     - *Actions & Forms*: `UiButton`, `UiInput`, `UiTextarea`, `UiSelect`, `UiCheckbox`, `UiSwitch`, `UiRadioGroup`, `UiNumberInput`, `UiField`
     - *Overlays & Disclosures*: `UiDialog`, `UiDrawer`, `UiPopover`, `UiDropdownMenu`, `UiPopconfirm`, `UiTooltip`
     - *Navigation*: `UiTabs`, `UiBreadcrumbs`, `UiPagination`, `UiCommand`
     - *Data & Feedback*: `UiDataTable`, `UiBadge`, `UiAlert`, `UiToastProvider`, `UiEmptyState`, `UiSkeleton`
2. **Tier 2 — AI & Business Workbench Suite (Compose When Scenario Requires)**:
   - *AI & Streaming (`*/ai`)*: dialogue (`UiAgentShell`, `UiAgentPlanBar`, `UiChatMessage`, `UiAiComposer`, `UiPresenceOrb`), chain-of-thought & citations (`UiThinkingBlock`, `UiCitationList`, `UiToolActivity`, `UiCodeBlock`), human-in-the-loop approval (`UiApprovalCard`), streaming task logs (`UiTaskLog`).
   - *Business Workbench (`*/core`)*: metric cards & filter bars (`UiStatCard`, `UiFilterBar`, `UiDateRangePicker`, `UiSearchCommandBar`, `UiBulkActionBar`), structured settings & lifecycle state (`UiSettingsSection`, `UiMetadataList`, `UiTaskLifecycleBadge`, `UiSplitInspector`).
3. **Tier 3 — Industry Domain Blocks & Optical / Shader Lab (Strictly On Explicit Request)**:
   - Vertical domain blocks (billing, coupons, proxy nodes, reconciliation rows, media timelines) and WebGL2 optical lenses / dithering shaders / tactile gadgets (`UiLiquidGlassDock`, `UiOrbitalMagnifier`, `UiDitherCanvas`, `UiBackdrop`, `UiRotaryDial`, `UiPullCordSwitch`, `UiSlotCounter`, `UiStudio*`).
   - **Hard Guardrail**: Query Tier 3 via `design_find` / `ui find` **only** when the user explicitly asks for that narrow vertical domain or an expressive brand/hero cover effect. **Never** stuff rotary dials (`UiRotaryDial`), pull-cord switches (`UiPullCordSwitch`), or heavy WebGL shaders (`UiDitherCanvas` / `UiLiquidGlassDock`) into ordinary admin dashboards, CRUD forms, or settings pages.

## Find the real implementation

Locate the OHLao Craft UI (AI-Design-System) checkout in the current workspace or a path supplied by the user. An installed skill does not imply the component packages are installed. If the checkout is absent, inspect installed package declarations and the consuming project's design owner; state what cannot be queried. Never invent component APIs.

If the `ohlao-craft-ui` native MCP Server (`npm run ui:mcp` / `node scripts/mcp-server.mjs`, documented in `docs/mcp.md`) is connected in the host IDE/agent, prefer calling its verified tools (`design_doctor`, `design_brief`, `design_find`, `design_show`, `design_list`, `design_prompt`, `design_tokens`, `design_audit`, `design_optimize`), resources (`design://manifest`, `design://tokens/dtcg`, `design://contract`), and workflow prompts (`design_build_page`, `design_review_page`) directly. Otherwise run the CLI from the checkout:

```sh
npm run ui -- doctor
npm run ui -- audit apps/catalog/src/cases --raw
npm run ui -- optimize apps/catalog/src/cases --raw
npm run ui -- brief --framework react --page landing --raw
npm run ui -- list --framework react --layer core
npm run ui -- find --framework vue 日志
npm run ui -- show --framework react UiDataTable
npm run ui -- prompt --framework react UiDataTable --raw
npm run ui -- sync --framework react --mode tgz --target ../my-app/vendor --dry-run
npm run ui -- sync --framework react --mode workspace --target ../my-monorepo/vendor/ai-design-system --dry-run
npm run ui:mcp
```

`registry/manifest.json` is generated from source and declarations with `layer` (`core` / `ai` / `effects` / `studio`) and recommended `importPath`; `registry/tasks.json` maps common tasks to existing components. Use the actual framework and prefer layered imports (`@ai-design-system/ui/core`, `@ai-design-system/react/core` with `core.css` + Tier-1 single-language `@ai-design-system/styles/languages/<name>.css` or bundled `languages.css`). Use `ui sync` to update consumer `vendor/` `.tgz` tarballs, unpacked workspace packages (`--mode workspace`), or standalone static CSS + `appearance-presets.js` directories (`--mode css`). Exit 3 means no implementation, not permission to assume the other framework's API. Exit 4 means stale/missing metadata: run `npm run build:registry`, review, then query again.

## Choose the design, then implement

1. Identify the main action, audience, page type and framework from the conversation and existing code. Ask only for a choice that materially changes the result and cannot be inferred.
2. Run `npm run ui -- brief --framework <vue|react> --page <landing|admin|settings|ai|auth> --raw` (or write a reference lock + decision ledger) before writing UI code: lock one dominant visual direction, record token role boundaries (`CTA` accent stays on actions; syntax colors stay in code; left stripes only show real status), and reject averaging conflicting styles into a muddy middle.
3. Select a page skeleton and visual language starting with the **4 curated main styles** (`paper`, `liquid`, `frost-gold`, `ink` via `DEFAULT_BUNDLES`), or across all **12 Tier-1 de-branded themes** when needed: read the per-theme contract on demand under `references/themes/<design>.md` (`base` 静序, `ios` 液态, `glass` 霜降, `material` 彩阶, `geist` 墨界, `carbon` 格构, `atelier` 织光, `astryx` 素构, `brutal` 波普, `nexus` 玄枢, `bento` 便当, `obsidian` 曜石) — or pass `<UiTheme theme="..." />` using the **12 canonical `THEME_PACKS` / `THEME_PRESETS`** (`liquid`, `frost`, `frost-gold`, `ink`, `wasteland`, `tonal`, `paper`, `atelier`, `pop`, `nexus`, `bento`, `obsidian`). Choose palette from the 6 curated `DEFAULT_PALETTES` (or 22 `ALL_PALETTES`), use `applyAppearanceToRoot()` + `withThemeTransition()` and `resolveSystemThemePair()` when pairing light/dark/system presets, and choose typography from the 3 curated `DEFAULT_FONTS` (or 9 `ALL_FONTS`; `noto-serif`/`wenkai` auto-calibrate CJK heading tracking; `core.css` enables progressive `text-autospace: normal`), decoration (`none`/`gradient`/`fluted`/`grid`/`paper`/`brushed`/`halftone`), button feel (`standard`/`tactile`/`flat`/`stamp`), material, density and motion independently afterwards. Use [visual-language.md](references/visual-language.md) for visual direction, [stitch-and-design-md.md](references/stitch-and-design-md.md) for Google `DESIGN.md` format, `/extract-design-md` + `/enhance-prompt` workflows, anti-template layout discipline, View Transitions & Scroll-Driven Animations, and automated `a11y` audits, and [landing-and-figma.md](references/landing-and-figma.md) for landing conversion structure, Tailwind type/spacing/radius scales, and Figma two-layer variables.
4. Query components in **Tier 1 → Tier 2 → Tier 3** order and compose them through the consumer's existing entry points across **479 verified production exports** (248 Vue + 231 React, unified i18n `@ai-design-system/tokens/i18n`, Tier 1 Core 30 mainline including `UiDataTable` with `stickyHeader` / column `pinned` / `virtual` windowing and `UiAppearancePicker` with 4 default curated `DEFAULT_BUNDLES` / 12 `ALL_BUNDLES` / 3-state `allowSystemMode` / `modeLocked` / optional `decorations` / 4-locale i18n, Tier 2 AI & workbench suite including `UiAgentShell` / `UiThinkingBlock` / `UiApprovalCard` / `UiTaskLog` / `UiFilterBar` / `UiTaskLifecycleBadge`, and on-demand Tier 3 domain blocks & optical/WebGL primitives). Use [integration.md](references/integration.md) for package and framework boundaries and [interaction.md](references/interaction.md) for the four-question microinteraction state machine.
5. Make the actual interaction work, including the relevant empty, pending, error and recovery states (for control-plane routes, follow the formal system-sense rules emitted by `ui brief`: keep raw JSON in detail drawers, attach next-action recovery on `unknown`/`manual`/`interrupted`, explain empty states, and prevent Chinese IME `Enter` accidental submission). When prompts mention external motion kits (`animate-ui`, `reactbits`, `motion-primitives`, `cult-ui`, `aceternity`, or `libraries.dev` effects like `border-beam`, `thinking-orbs`, `liquid-metal`, `dynamic-island`, `morphing-popover`, `focus-cards`), query `design_find` / `ui find` and map directly onto OHLao Craft UI's native `Ui*` exports per [interaction.md](references/interaction.md) — never install duplicate `motion`/`gsap`/`three` packages or copy Commons-Clause source, and keep high-frequency admin screens strictly on `<=200ms` compositor micro-feedback.
6. **Proactive Optimization Protocol (`design_optimize` / `ui optimize`)**: Whenever building, migrating, or reviewing consumer `.vue`/`.tsx`/`.ts`/`.css` files, proactively run `design_optimize` (or `npm run ui -- optimize <target-path> --raw`) alongside `design_audit` (`npm run ui -- audit <target-path> --raw`):
   - Apply deterministic lossless fixes first via `fix: true` / `--fix` (`font-weight: 900` → `700`, `font-black` → `font-bold`, `transition: all` / `transition-all` → explicit compositor-friendly `color, background-color, border-color, transform, opacity` transitions, `transition: ... linear` → `var(--ui-ease-out)` `<=200ms` excluding continuous progress/spin/marquee animations, and `blur(>=30px)` → `blur(16px)`).
   - Resolve high-priority structural suggestions with semantic awareness: replace full `@ai-design-system/*/style.css` or bundled `languages.css` imports with `layered.css` or `core.css` + single-language `languages/<design>.css` slices; adopt pixel-level visual classes (`.ui-surface-block`, `.ui-display-metric`, `.ui-breath-stack`, `.ui-breath-pad`, `.ui-optical-play`, `.ui-optical-icon`, `.ui-lock-inline`, `.ui-scroll-fade-bar`) and `@container ui-adaptive` responsive containers (`.ui-adaptive-container`, `.ui-adaptive-grid`, `.ui-adaptive-split`, `.ui-adaptive-bar`, paired with `resolveViewportProfile(width)` / MCP `design_tokens(viewportWidth)`); keep `UiSurface material="liquid" interactive` bounded to floating controls/toolbars per Glisse discipline; map hardcoded `#6366f1`/`#8b5cf6`, inline `#fff`/`#000`, or direct `--ui-surface`/`--ui-accent` overrides (`theme-token-override-risk`) back to semantic tokens; remove `.ui-* !important` overrides, non-disabled `container-opacity-dimming`, marketing filler, `window.alert()`, and unthrottled scroll listeners.
   - Re-run both `optimize` and `audit` until `clean`, then run the **4-Layer Browser Review** (Technical Reachability → Content Contract → Real User Journeys → Visual & Interaction Judgement at `390px` & `1440px`, dark/light modes, keyboard `:focus-visible`, `a11y` tree checks, and reduced motion). Test the changed flow and its reversal/failure. Record what was verified and what remains platform-specific.

## Absorb, do not trace

Tutorial videos are learning evidence, not automatic requests for new showcase cases. Extract the applicable trick, its limits and an acceptance check; integrate it into the existing component, layout or guidance. Keep complete page cases for explicitly requested product compositions and visual-language studies. For settings alignment, progressive disclosure, navigation, long translations, restrained copy and responsive previews, read [layout-and-disclosure.md](references/layout-and-disclosure.md).

Extract a useful mechanism from references: hierarchy, grouping, material construction, selection feedback, reading position or composition. Create your own geometry and implementation. Liking an illustration does not authorize copying its paths, characters, furniture or source. Directly adapted permissive code must retain its actual license and notice; public visibility alone is insufficient.

Add reusable work to the correct package, with a real example and registry keywords. Choose a variant or composition when it reuses existing behavior. Avoid a second base Button/Dialog/Table implementation merely to create a different visual language. A reference directory, screenshot, placeholder export or unsupported framework package is not a finished component.

## Deliver the right boundary

Use the existing product framework and business owner. Visual changes do not authorize production migration, publishing, external messages or backend actions. User-authorized implementation and publication should continue without repeated approval requests.

The online workshop's AI and SSE examples are explicitly simulated in the browser. Keep that label in demonstrations. Real integrations derive completion/cancellation from the actual service, never a timer. This skill and its references are portable and contain no author's machine paths or credentials.
