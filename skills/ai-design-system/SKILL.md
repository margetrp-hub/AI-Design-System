---
name: ai-design-system
description: Build and refine interfaces using OHLao Craft UI (@ai-design-system/*) components, visual languages, page layouts and motion. Use for reusable UI implementation, styling, component absorption, or AI and streaming interface design in Vue or React.
license: MIT
---

# OHLao Craft UI

Turn a design direction into working, reusable UI. Use the user's references and product context; a calm workspace and an expressive landing page are both valid. Preserve approved choices instead of restarting discovery.

## Find the real implementation

Locate the OHLao Craft UI (AI-Design-System) checkout in the current workspace or a path supplied by the user. An installed skill does not imply the component packages are installed. If the checkout is absent, inspect installed package declarations and the consuming project's design owner; state what cannot be queried. Never invent component APIs.

From the checkout:

```sh
npm run ui -- doctor
npm run ui -- audit apps/catalog/src/cases --raw
npm run ui -- brief --framework react --page landing --raw
npm run ui -- list --framework react --layer core
npm run ui -- find --framework vue 日志
npm run ui -- show --framework react UiDataTable
npm run ui -- prompt --framework react UiDataTable --raw
npm run ui -- sync --framework react --mode tgz --target ../my-app/vendor --dry-run
```

`registry/manifest.json` is generated from source and declarations with `layer` (`core` / `ai` / `effects` / `studio`) and recommended `importPath`; `registry/tasks.json` maps common tasks to existing components. Use the actual framework and prefer layered imports (`@ai-design-system/ui/core`, `@ai-design-system/react/core` with `core.css` + Tier-1 single-language `@ai-design-system/styles/languages/<name>.css` or bundled `languages.css`). Use `ui sync` to update consumer `vendor/` `.tgz` tarballs or standalone static CSS directories. Exit 3 means no implementation, not permission to assume the other framework's API. Exit 4 means stale/missing metadata: run `npm run build:registry`, review, then query again.

## Choose the design, then implement

1. Identify the main action, audience, page type and framework from the conversation and existing code. Ask only for a choice that materially changes the result and cannot be inferred.
2. Run `npm run ui -- brief --framework <vue|react> --page <landing|admin|settings|ai|auth> --raw` (or write a reference lock + decision ledger) before writing UI code: lock one dominant visual direction, record token role boundaries (`CTA` accent stays on actions; syntax colors stay in code; left stripes only show real status), and reject averaging conflicting styles into a muddy middle.
3. Select a page skeleton and complete visual language. Choose palette (including `vermilion` warm paper & vermilion ink alongside `glacier`/`cobalt`/`iris`/`jade`/`black-gold`/`neutral-black`), typography (`noto-serif`/`wenkai` auto-calibrate CJK heading tracking), decoration (`none`/`gradient`/`fluted`/`grid`/`paper`/`brushed`/`halftone`), button feel (`standard`/`tactile`/`flat`/`stamp`), material, density and motion independently afterwards. Use [visual-language.md](references/visual-language.md) for visual direction, [stitch-and-design-md.md](references/stitch-and-design-md.md) for Google `DESIGN.md` format, `/extract-design-md` + `/enhance-prompt` workflows, anti-template layout discipline, View Transitions & Scroll-Driven Animations, and automated `a11y` audits, and [landing-and-figma.md](references/landing-and-figma.md) for landing conversion structure, Tailwind type/spacing/radius scales, and Figma two-layer variables.
4. Query components and compose them through the consumer's existing entry points across all **433 production exports** (225 Vue + 208 React across 10 universal product domains, W3C DTCG `dtcg.tokens.json`, `UiDataTable` with `stickyHeader` / column `pinned` / `virtual` windowing, `UiAgentShell` with `autoFollow` streaming scroll lock + jump-to-bottom control, React overlay stack isolation across nested `UiDialog`/`UiPopover`/`UiPopconfirm`, `UiAppearancePicker` visual theme cards & continuous `13px–19px` font-size slider, navbar micro-interactions like dual-spring `UiTabs`, collapsible/frosted/tinted `UiPageHeader`, `UiExpandableSearch`, `UiFocusCards`, 15 WebGL2 optical, dithering shader & precision craft primitives `UiLiquidGlassDock`..`UiGyroResonator`, `UiDitherCanvas`, `UiProgressiveBlur`, `UiMorphPopover`, `UiSlotCounter`, `UiRotaryDial`, `UiTaglineReveal`, `UiPullCordSwitch`, `UiElasticSlider`, `UiWaveLoader`, `startSafeViewTransition` / `.ui-scroll-reveal`, desktop `.ui-window-drag` / `enableAutoHideScrollbars()`, and mobile `.ui-viewport-dvh` / `.ui-safe-*` / `.ui-scroll-*` helpers). Use [integration.md](references/integration.md) for package and framework boundaries.
5. Make the actual interaction work, including the relevant empty, pending, error and recovery states. Use [interaction.md](references/interaction.md) for motion, focus, AI, streaming and detailed craft.
6. Run `npm run ui -- audit <target-path> --raw` to catch hardcoded indigo/violet, inline `#fff`/`#000` colors, `.ui-* !important` overrides, excessive `blur(>=30px)` backdrop-filter, banned marketing filler, `font-weight: 900`, `window.alert()`, `transition: all` / `transition-all`, and unthrottled scroll listeners (with actionable Token replacement suggestions); then inspect the rendered page against the reference lock with realistic content, narrow widths (`390px`), keyboard `:focus-visible`, `a11y` tree/heading checks, and reduced motion. Test the changed flow and its reversal/failure. Record what was verified and what remains platform-specific.

## Absorb, do not trace

Tutorial videos are learning evidence, not automatic requests for new showcase cases. Extract the applicable trick, its limits and an acceptance check; integrate it into the existing component, layout or guidance. Keep complete page cases for explicitly requested product compositions and visual-language studies. For settings alignment, progressive disclosure, navigation, long translations, restrained copy and responsive previews, read [layout-and-disclosure.md](references/layout-and-disclosure.md).

Extract a useful mechanism from references: hierarchy, grouping, material construction, selection feedback, reading position or composition. Create your own geometry and implementation. Liking an illustration does not authorize copying its paths, characters, furniture or source. Directly adapted permissive code must retain its actual license and notice; public visibility alone is insufficient.

Add reusable work to the correct package, with a real example and registry keywords. Choose a variant or composition when it reuses existing behavior. Avoid a second base Button/Dialog/Table implementation merely to create a different visual language. A reference directory, screenshot, placeholder export or unsupported framework package is not a finished component.

## Deliver the right boundary

Use the existing product framework and business owner. Visual changes do not authorize production migration, publishing, external messages or backend actions. User-authorized implementation and publication should continue without repeated approval requests.

The online workshop's AI and SSE examples are explicitly simulated in the browser. Keep that label in demonstrations. Real integrations derive completion/cancellation from the actual service, never a timer. This skill and its references are portable and contain no author's machine paths or credentials.
