# OHLao Craft UI

**Reusable design craft as verified code assets for humans and AI.**

Cross-project **Vue 3 and React 18/19** design system and source component foundation (repo `margetrp-hub/AI-Design-System` · npm scope `@ai-design-system/*` · baseline **`v1.42.1`**).

> **Scope Boundary**: This repository (`OHLao Craft UI` / `@ai-design-system/*`) ships cross-framework Vue/React components, W3C DTCG tokens, layered CSS, and native AI tooling; **`craft.ohlao.cfd`** (OHLao Craft Workshop) is the separate cloud hub for desktop/agent online skin packs.

[Live Demo](https://margetrp-hub.github.io/AI-Design-System/) · [llms.txt](llms.txt) · [中文](README.md) · [Design Contract](DESIGN.md) · [AI Skill](skills/ai-design-system/SKILL.md) · [MCP Guide](docs/mcp.md) · [API Registry](registry/manifest.json) · [Changelog](CHANGELOG.md)

![Original studio scene](docs/screenshots/studio.png)

## What Ships in `v1.42.1`

| Dimension | Verified Scale & Architecture |
| --- | --- |
| **Vue & React Parity** | **595 verified exports** (`305 Vue + 290 React`); `@ai-design-system/react` keeps `@radix-ui/react-slot` as its sole external dependency |
| **5-Layer Architecture (L0–L4)** | Strictly acyclic ([ARCHITECTURE-LAYERS.md](docs/ARCHITECTURE-LAYERS.md)): disjoint `primitives.css` / `domain.css` / `micro.css` slices (`core.css` compat) + layered `./primitives`, `./domain`, `./charts`, `./kinetic`, `./ai`, `./effects` entrypoints gated by `npm run check:layers` |
| **Curated Theme Layer** | Zero-tab single-screen `UiAppearancePicker` with **4 primary styles** (`paper`, `liquid`, `frost-gold`, `ink`), **6 accent dots**, **3 fonts**, and `light / dark / system` modes |
| **Full Customization** | **12 `THEME_PACKS`** ↔ **12 `languages/<design>.css` slices**, **22 palettes**, **9 font stacks**, **7 surface textures**, and W3C DTCG `dtcg.tokens.json` |
| **Skeletons & Cases** | **14 Vue `UiLayout` skeletons** + **12 interactive page templates** decoupled in `apps/catalog/src/cases/` (zero consumer bundle bloat) |
| **Native AI Toolchain** | Zero-dependency **`ohlao-craft-ui` MCP Server**, `/llms.txt` index, per-component Markdown specs (`ui show --markdown` / `design://component/<name>`), `$ai-design-system` skill, and `doctor / brief / find / audit / optimize / sync` CLI |

## Nine Interaction & Craft Standards

| Standard | Default Contract |
| --- | --- |
| **1. Self-Explanatory** | Eliminate narrating filler subtitles; communicate via visual hierarchy, concrete placeholders, `<kbd>` hints, and crisp action verbs |
| **2. Progressive Disclosure** | Keep the primary stage focused; reveal source code, advanced options, and raw payloads on demand (`UiDrawer` / `UiPopover` / `UiAccordion`) |
| **3. Spatial Continuity** | Shared spring sliding pills (`UiTabs`) and GPU-only `transform`/`opacity` or `View Transition` updates (`0` CLS, preserved scroll & drafts) |
| **4. Keyboard & Command First** | `/` search focus, `⌘K / Ctrl+K` executable intent commands (`UiCommand`), `Esc` layered exit, and IME composition safety |
| **5. Optimistic Updates** | Routine toggles, saves, resets, and archives update in `0ms` locally and roll back while preserving user drafts on failure |
| **6. Undo Over Confirm** | Zero `window.confirm()` on reversible actions; apply immediately with an undoable Toast (`UiToastProvider`, hover-paused timer + `⌘Z / Ctrl+Z`) |
| **7. Polished Edge States** | Equal craft on empty states (typo/intent recovery), height-matched skeletons (`0` CLS), inline single-click retry, and `390px` / multilingual text |
| **8. Context-Aware** | Persist `Vue | React` perspective, theme mode, active filters, and reading scroll anchor across views |
| **9. Intent-Driven** | Navigate and search by user goal (`undo`, `shortcut`, `progressive-disclosure`, `empty-state`) rather than memorizing internal class names |

## Three-Tier Component Selection

| Priority Tier | When to Use | Representative Exports |
| --- | --- | --- |
| **Tier 1 — Core 30** | Default for ~90% of admin, form, settings, and dialog views | `UiTheme`, `UiAppearancePicker`, `UiButton`, `UiInput`, `UiSelect`, `UiSwitch`, `UiTabs`, `UiDialog`, `UiDrawer`, `UiCommand`, `UiDataTable`, `UiPanel`, `UiAlert`, `UiToastProvider`, `UiEmptyState`, `UiSkeleton` |
| **Tier 2 — AI & Workbench** | Streaming agents, operational logs, and dense dashboards | `UiAgentShell`, `UiChatMessage`, `UiThinkingBlock`, `UiApprovalCard`, `UiAiComposer`, `UiTaskLog`, `UiFilterBar`, `UiStatCard`, `UiBulkActionBar`, `UiShortcutKey`, `UiAsyncState` |
| **Tier 3 — Domain & Lab** | Explicit vertical domains or hero showcases (**never routine admin forms**) | 10 vertical domains + `UiLiquidGlassDock`, `UiDitherCanvas`, `UiProgressiveBlur`, `UiRotaryDial`, `UiPullCordSwitch`, and original Studio scene |

![Astryx-inspired controls](docs/screenshots/astryx.jpg)
![Interactive page cases](docs/screenshots/cases.jpg)
![Centered administrator login](docs/screenshots/admin-login.png)
![Five-shape particle homepage](docs/screenshots/particle-home.png)

## Quick Start & Consumption (`v1.42.1`)

Requires Node.js `22.12+`:

```sh
git clone https://github.com/margetrp-hub/AI-Design-System.git
cd AI-Design-System
npm ci
npm run build:registry
npm run dev
```

Open `http://127.0.0.1:4318`. Build release tarballs into `dist/packs/` via `npm run pack:all` and sync into consumer repos with `npm run ui -- sync --target <dir> --mode <tgz|workspace|css> --framework <vue|react|all>` (Tailwind CSS v4 hosts can `@import '@ai-design-system/react/layered.css'`). See [Integration](docs/integration.md) · [Releases](https://github.com/margetrp-hub/AI-Design-System/releases).

![Visual language composer](docs/screenshots/composer.png)

## Native MCP Server & AI CLI

Connect `skills/ai-design-system` (`$ai-design-system`) and the zero-dependency **`ohlao-craft-ui` MCP Server** (`npm run ui:mcp`, see [MCP Guide](docs/mcp.md)) for Antigravity, Codex, Claude Code, Gemini CLI, Cursor, and Grok Build:

```sh
npm run ui:mcp
npm run ui -- doctor
npm run ui -- brief --framework react --page admin --raw
npm run ui -- find --framework react undo
npm run ui -- find --framework vue shortcut
npm run ui -- show --framework react UiButton --markdown
npm run ui -- audit apps/catalog/src/cases --raw
npm run ui -- optimize apps/catalog/src/cases --raw
```

![Terminal design example](docs/screenshots/terminal.png)

> Online AI and SSE demos are **browser simulations**; connect real SSE or AG-UI streams via `@ai-design-system/stream`. Covers desktop Web, frameless WebView2/Electron, and mobile H5 ([Platform boundaries](docs/platforms.md) · [Verification](docs/verification.md) · [Provenance](docs/design-absorption.md)). MIT License.
