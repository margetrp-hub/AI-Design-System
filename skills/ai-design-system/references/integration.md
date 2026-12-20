# Integration & Package Ownership (`v1.24.0`)

## 1. Lockstep Packages & Sync Modes

- **6 Lockstep Packages (`@ai-design-system/*`, `1.24.0`)**: `tokens`, `styles`, `effects`, `stream`, `ui` (Vue 3, 248 components), and `react` (React 18/19, 231 components — `@radix-ui/react-slot` sole external dependency; **479 verified exports** total). Distributed via local/GitHub Release `.tgz` tarballs rather than the public npm registry.
- **Build & Sync**:
  - Build registry & packs: `npm run build:registry`, then `npm run pack:ui`, `npm run pack:react`, or `npm run pack:all` (`dist/packs/`).
  - Sync to consumers: `npm run ui -- sync --target <dir> --mode <tgz|workspace|css> --framework <vue|react|all>`.
  - `pnpm` offline vendor installs require both `dependencies` and `pnpm.overrides` (`npm run ui -- install --framework <vue|react> --dir vendor --raw`).
- **Layered CSS & Fonts**:
  - Standard order: `tokens.css` → `core.css` → single-language `languages/<design>.css` (or `languages.css`) → optional `effects.css` / `ai.css` / `studio.css`.
  - Tailwind CSS v4 hosts: `@import '@ai-design-system/react/layered.css'` (or `ui/layered.css`) after `@import "tailwindcss";`.
  - Fonts (`@fontsource/*`) are never bundled inside core packages; hosts install only required families.

## 2. Querying APIs & Running Gates (`MCP` & `CLI`)

- **Query Before Coding**: Use the zero-dependency stdio `ohlao-craft-ui` MCP Server (`npm run ui:mcp` / `node scripts/mcp-server.mjs` — 9 tools, 3 `design://*` resources, 2 prompts across NDJSON and `Content-Length` framing; see `docs/mcp.md`) or `npm run ui -- <doctor|brief|find|show|list|prompt>`.
- **3-Tier & 9-Standard Enforcement**:
  - Start with Tier 1 (`paper` / `liquid` / `frost-gold` / `ink` + Core 30 everyday components), add Tier 2 (`*/ai` & workbench) when needed, and keep Tier 3 (vertical domains & WebGL2/shader lab) strictly opt-in.
  - Run `design_audit` + `design_optimize` (`--fix` safely rewrites `font-weight: 900`, `font-black`, `transition: all`, `linear` UI transitions, and `blur(>=30px)`). Fix semantic findings (`raw-window-confirm`, `raw-window-alert`, `verbose-explanatory-copy`, `full-bundle-style-import`, hardcoded hex, `.ui-* !important`) before delivery.
- **Framework Parity Boundaries**: React omits `UiLayout`, standalone `UiLens` (`UiSurface` already integrates `material="liquid"`), and `UiStudio*` scene components. Never invent unexported props; inspect `design_show` first.

## 3. Portals, Host Platforms & Streaming

- **Theme Inheritance in Portals**: Nested `<UiTheme>` propagates via `portalThemeProps` / `useUiPortalThemeProps`; global `html.ui-theme` lets body-teleported overlays inherit mode/palette/design without altering root `1rem`.
- **Platform Scope**: Desktop Web, frameless WebView2/Electron, and mobile H5 (`.ui-viewport-dvh`, `.ui-safe-*`, auto-hide scrollbars) are verified; Next.js SSR requires host hydration checks; React Native / Uni-app consume numeric token mappings only (`getNativeTokens`).
- **Isolated Verification & Real Streams**: `examples/vue` and `examples/react` validate real `.tgz` consumption via `npm run check:packages`. Production SSE / AG-UI streams use `@ai-design-system/stream` (`readSse`, `openSse`, `openAgUiStream`, `createAgUiSession`)—EOF alone without terminal event is `unknown`, never automatic success.
