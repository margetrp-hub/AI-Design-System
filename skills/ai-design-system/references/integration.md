# Integration & Layered Package Ownership (`v1.43.2`)

## 1. Lockstep Packages & 5-Layer Architecture (`L0–L4`)

- **6 Lockstep Packages (`@ai-design-system/*`, `1.43.2`)**:
  - **L0**: `tokens` (DTCG tokens, `tokens.css`, appearance presets — `0` internal deps)
  - **L1**: `stream` (SSE/AG-UI/Markdown repair — `0` internal deps), `effects` (optical/spring/chart/3D-QA engines — L0 only), `styles` (disjoint CSS slices)
  - **L2**: `ui` (Vue 3, **305** components) and `react` (React 18/19, **290** components — `@radix-ui/react-slot` sole external dependency; **595** verified components total). Distributed via local/GitHub Release `.tgz` tarballs rather than the public npm registry.
- **Layered JS Subpath Entrypoints (`ui` & `react`)**:
  - `./primitives` — Tier 1 everyday primitives (default choice; never imports vertical domain blocks)
  - `./domain` — Vertical domain blocks (`workbench`, `maas`, `governance`, `billing`, `ops`, `media`)
  - `./charts` — Precision, editorial & kinetic chart primitives (`UiSparkAreaChart`, `UiLiveSpreadChart`, etc.)
  - `./kinetic` — Kinetic cards & micro-motion primitives
  - `./ai` | `./effects` | `./studio` (Vue only)
  - `./core` & root `.` — Backward-compatible facades preserved for zero-breaking migration.
- **Disjoint CSS Slices & Load Order**:
  - Preferred layered order: `tokens.css` → `primitives.css` → optional `domain.css` (needed for `UiBottomNav`, workbench, charts, MaaS/ops/billing blocks) → optional `micro.css` (micro-interactions & liquid glass optics) → single-language `languages/<design>.css` → optional `kinetic.css` / `effects.css` / `ai.css` / `desktop-shell.css` / `studio.css`.
  - Backward-compatible shorthand: `core.css` is the exact cascade-identical union of `primitives.css` + `domain.css` + `micro.css`.
  - Tailwind CSS v3/v4 hosts: `@import "@ai-design-system/react/layered.css";` (or `ui/layered.css`) after `@import "tailwindcss";`, plus `@import "@ai-design-system/styles/tailwind-bridge.css";` and `data-ui-unified-controls="true"` on `<html>` so `--radius-*` and controls inherit directly from `--ui-*` without per-repo theme override tables.
  - Fonts (`@fontsource/*`) are never bundled inside core packages; hosts install only required families.
- **Downstream Layer 3 & 4 Discipline**:
  - Keep repo-local CSS entrypoints (`globals.css`, `app.css`, `admin-console.css`, `style-layouts.css`) as thin `@import` manifests (`<=45` lines) referencing concern-isolated modules (`tokens` / `base` / `surfaces` / `themes` / `responsive`).
  - Enforce boundaries mechanically via `npm run check:layers` in `design-assets`, `npm run ui -- audit <target> --downstream` (flags local `[data-ui-design]`/`[data-ui-font]` overrides, reverse `--ui-*` bindings, duplicate spotlight CSS & dark white borders), and per-repo CSS layer tests downstream.

## 2. Build, Sync & Gates (`MCP` & `CLI`)

- **Build & Pack**: `npm run build:registry`, `npm run check:layers`, then `npm run pack:ui`, `npm run pack:react`, or `npm run pack:all` (`dist/packs/`).
- **Sync to Consumers**: `npm run ui -- sync --target <dir> --mode <tgz|workspace|css> --framework <vue|react|all>`. `pnpm` offline vendor installs require both `dependencies` and `pnpm.overrides` (`npm run ui -- install --framework <vue|react> --dir vendor --raw`).
- **Query & Audit Before Delivery**: Use native stdio `ohlao-craft-ui` MCP (`npm run ui:mcp` — 9 tools, 3 core + dynamic `design://component/{fw}/{name}` & `design://llms` resources, 2 prompts) or `npm run ui -- <doctor|brief|find|show|list|prompt|audit|optimize>`.
- **Framework Parity Boundaries**: React omits `UiLayout`, standalone `UiLens` (`UiSurface` integrates `material="liquid"`), and `UiStudio*` scene components. Inspect `design_show` before coding.

## 3. Portals, Host Platforms & Streaming

- **Theme Inheritance in Portals**: Nested `<UiTheme>` propagates via `portalThemeProps` / `useUiPortalThemeProps`; global `html.ui-theme` lets body-teleported overlays inherit mode/palette/design without altering root `1rem`.
- **Platform Scope**: Desktop Web, frameless WebView2/Electron, and mobile H5 (`.ui-viewport-dvh`, `.ui-safe-*`, auto-hide scrollbars) are verified; Next.js SSR requires host hydration checks; React Native / Uni-app consume numeric token mappings only (`getNativeTokens`).
- **Isolated Verification & Real Streams**: `examples/vue` and `examples/react` validate real `.tgz` consumption via `npm run check:packages`. Production SSE / AG-UI streams use `@ai-design-system/stream` (`readSse`, `openSse`, `openAgUiStream`, `createAgUiSession`)—EOF alone without terminal event is `unknown`, never automatic success.
