---
name: ai-design-system
description: Build and refine interfaces using OHLao Craft UI (@ai-design-system/*) components, visual languages, page layouts and motion. Use for reusable UI implementation, styling, component absorption, or AI and streaming interface design in Vue or React.
license: MIT
---

# OHLao Craft UI

Turn a design direction into working, reusable UI. Use the user's references and product context; a calm workspace and an expressive landing page are both valid. Preserve approved choices instead of restarting discovery.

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
3. Select a page skeleton and complete visual language across all **12 Tier-1 de-branded themes**: read the per-theme contract on demand under `references/themes/<design>.md` (`base` 静序, `ios` 液态, `glass` 霜降, `material` 彩阶, `geist` 墨界, `carbon` 格构, `atelier` 织光, `astryx` 素构, `brutal` 波普, `nexus` 玄枢, `bento` 便当, `obsidian` 曜石) — or pass `<UiTheme theme="..." />` using the **12 canonical `THEME_PACKS` / `THEME_PRESETS`** (`liquid`, `frost`, `frost-gold`, `ink`, `wasteland`, `tonal`, `paper`, `atelier`, `pop`, `nexus`, `bento`, `obsidian`). Choose palette across the 18 curated `DEFAULT_PALETTES` (22 `ALL_PALETTES`), use `applyAppearanceToRoot()` + `withThemeTransition()` and `resolveSystemThemePair()` when pairing light/dark/system presets, and choose typography across 8 `DEFAULT_FONTS` (9 `ALL_FONTS`; `noto-serif`/`wenkai` auto-calibrate CJK heading tracking; `core.css` enables progressive `text-autospace: normal`), decoration (`none`/`gradient`/`fluted`/`grid`/`paper`/`brushed`/`halftone`), button feel (`standard`/`tactile`/`flat`/`stamp`), material, density and motion independently afterwards. Use [visual-language.md](references/visual-language.md) for visual direction, [stitch-and-design-md.md](references/stitch-and-design-md.md) for Google `DESIGN.md` format, `/extract-design-md` + `/enhance-prompt` workflows, anti-template layout discipline, View Transitions & Scroll-Driven Animations, and automated `a11y` audits, and [landing-and-figma.md](references/landing-and-figma.md) for landing conversion structure, Tailwind type/spacing/radius scales, and Figma two-layer variables.
4. Query components and compose them through the consumer's existing entry points across all **479 production exports** (248 Vue + 231 React across 10 universal product domains, unified i18n `@ai-design-system/tokens/i18n`, `UiDataTable` with `stickyHeader` / column `pinned` / `virtual` windowing, `UiAgentShell`, `UiPresenceOrb`, `UiVoicePicker`, `UiVoiceCallBar`, `UiCanvasToolbar`, `UiTaskLifecycleBadge`, `UiAppearancePicker` with built-in 12 `DEFAULT_BUNDLES` / 3-state `allowSystemMode` / `modeLocked` / optional `decorations` / 4-locale i18n, `UiPageHeader`, `UiExpandableSearch`, `UiFocusCards`, 15 WebGL2 optical/dithering shader primitives, 16 cross-project absorbed & microinteraction primitives: `UiSlideToConfirm`, `UiLiquidActionButton`, `UiDynamicIsland`, `UiPaymentSeal`, `UiMagneticField`, `UiQrCode`, `UiSparkAreaChart`, `UiArcGauge`, `UiHeartbeatMatrix`, `UiDualCompare`, `UiActionFeedbackButton`, `UiBookmarkToggle`, `UiNotificationBell`, `UiAnimatedChecklist`, `UiPaginationDots`, `UiRippleSurface`, `UiUptimeCard` `stepped` variant, `.ui-breath-strip`/`.ui-menu-morph`/`.ui-coin-flip`/`.ui-tide-progress`, `startSafeViewTransition`, desktop `.ui-window-drag` / `enableAutoHideScrollbars()`, and mobile `.ui-viewport-dvh` / `.ui-safe-*` / `.ui-scroll-*` helpers). Use [integration.md](references/integration.md) for package and framework boundaries and [interaction.md](references/interaction.md) for the four-question microinteraction state machine.
5. Make the actual interaction work, including the relevant empty, pending, error and recovery states (for control-plane routes, follow the formal system-sense rules emitted by `ui brief`: keep raw JSON in detail drawers, attach next-action recovery on `unknown`/`manual`/`interrupted`, explain empty states, and prevent Chinese IME `Enter` accidental submission). Use [interaction.md](references/interaction.md) for motion, focus, AI, streaming and detailed craft.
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
