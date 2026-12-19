# OHLao Craft UI

A cross-project component and design system workshop for Vue 3 and React 18/19 (**`OHLao Craft UI`**, GitHub repo `margetrp-hub/AI-Design-System`, npm package scope `@ai-design-system/*`, current baseline **`v1.24.0`**).

> **Scope & Naming Boundary**: **`OHLao Craft UI`** (`AI-Design-System` / `@ai-design-system/*`) is the cross-framework Vue/React source component, W3C DTCG token, layered CSS, and AI toolchain foundation; **`craft.ohlao.cfd`** (OHLao Craft Workshop) is the separate cloud distribution hub for online desktop/agent skin packs (`.craft-pack.json` / `.nisoo-skin.json`).

[Live demo](https://margetrp-hub.github.io/AI-Design-System/) · [中文](README.md) · [Skill](skills/ai-design-system/SKILL.md) · [MCP Guide](docs/mcp.md) · [Design Contract](DESIGN.md) · [API registry](registry/manifest.json) · [Changelog](CHANGELOG.md)

![Original studio scene](docs/screenshots/studio.png)

## What Ships in `v1.24.0`

**248 Vue and 231 React production components (479 verified exports total)** share W3C DTCG design tokens (`@ai-design-system/tokens/dtcg.tokens.json`), modular CSS layers (`core / languages / languages/<design>.css / effects / ai / studio`), cross-platform bidirectional & idle auto-hide scrollbars (`scrollbars.css`), native browser control unification (`native-controls.css`), desktop frameless window drag regions, and mobile `100dvh`/safe-area/44px touch ergonomics. `@ai-design-system/react` maintains full parity while keeping `@radix-ui/react-slot` as its sole external runtime dependency.

### Two-Layer Theme Architecture (Zero Choice Paralysis)

- **Default Curated Layer (`UiAppearancePicker` single-screen zero-tab view)**:
  - **4 primary structural themes** (`CURATED_THEME_PACK_IDS`): `paper` (*Astryx* warm rice-paper & serif stamp, `design="astryx"`), `liquid` (*iOS* convex liquid glass, `design="ios"`), `frost-gold` (*Obsidian Gold* frosted dark lock, `design="glass"`), and `ink` (*Geist* sharp engineering grid, `design="geist"`);
  - **6 curated accent dots** (`vermilion`, `ios`, `black-gold`, `jade`, `iris`, `neutral-black`), **3 default font stacks** (`geist`, `noto-serif`, `plex-mono`), 4 font-size stops (`14–17px`, continuous `13–19px`), 2 densities (`comfortable` / `compact`), 3-state `light / dark / system` mode, and 4-locale i18n (`zh-CN` / `en-US` / `ja-JP` / `ar-SA`).
- **Full Extension Layer (`#compose` & programmatic APIs)**:
  - **12 canonical `THEME_PACKS`** (`paper`, `liquid`, `frost-gold`, `ink`, `frost`, `wasteland`, `tonal`, `atelier`, `pop`, `nexus`, `bento`, `obsidian` + `LEGACY_THEME_PACK_ALIASES`) mapped onto **12 CSS visual language slices** (`languages/{base,ios,material,glass,geist,carbon,atelier,astryx,brutal,nexus,bento,obsidian}.css`), **22 palettes**, **9 font stacks**, **7 surface decorations**, and **14 Vue layout skeletons** (`sidebar`, `topbar`, `master-detail`, `workbench`, `editorial`, `bento`, `settings`, `split`, `focused`, `conversation`, `board`, `command-center`, `showcase`, `studio`). See [DESIGN.md](DESIGN.md) for the complete `THEME_PACKS` ↔ `design` mapping table.

### Three-Tier Component Selection Guide

1. **Tier 1 — Core Everyday Primitives (~30 components, used in 90% of pages)**: `UiTheme`, `UiAppearancePicker`, `UiButton`, `UiInput`, `UiTextarea`, `UiSelect`, `UiCheckbox`, `UiRadioGroup`, `UiSwitch`, `UiTabs`, `UiDialog`, `UiDrawer`, `UiPopover`, `UiPopconfirm`, `UiDropdownMenu`, `UiTooltip`, `UiDataTable`, `UiPanel`, `UiBadge`, `UiAlert`, `UiToastProvider`, `UiEmptyState`, `UiLayout` (Vue).
2. **Tier 2 — AI & Workbench Suites**: `UiAgentShell`, `UiChatMessage`, `UiThinkingBlock`, `UiApprovalCard`, `UiCitationList`, `UiAiComposer`, `UiSlashCommandMenu`, `UiTaskLog`, `UiLogStreamPanel`, `UiKanbanBoard`, `UiStatCard`, `UiFilterBar`, `UiPageHeader`, `UiCommand`.
3. **Tier 3 — Vertical Domain Blocks & Optical/Shader Lab (opt-in only)**: 10 vertical product domains plus 15+ WebGL2 optical glass, Bayer/halftone dithering shader, and precision physics primitives (`UiLiquidGlassDock`, `UiDitherCanvas`, `UiProgressiveBlur`, `UiMorphPopover`, `UiSlotCounter`, `UiRotaryDial`, `UiPullCordSwitch`, `UiElasticSlider`, `UiWaveLoader`, original Studio scene, etc.) — reserved for dedicated showcases or specialized workflows rather than routine admin forms.

![Astryx-inspired controls](docs/screenshots/astryx.jpg)

## Workshop & 12 Interactive Page Templates

The [case library](https://margetrp-hub.github.io/AI-Design-System/#cases) ships **12 interactive workshop page templates** (8 flagship brand-distilled editions: `apple`, `stripe`, `vercel`, `linear`, `astryx`, `kinetic`, `claude`, `ibm`, plus 4 extended domain templates: `brutal-drop`, `nexus-command`, `ios-spatial`, `material-flow` in `apps/catalog/src/cases/design-cases.ts`), decoupled from consumer npm bundles. Each template runs inside a real iframe viewport with responsive presets, continuous width scrubbing, rotation, and grid overlays while preserving draft state.

Workshop navigation is organized into a clean three-tier hierarchy (*Getting Started & Customization*, *Core Everyday Controls*, and *Specialized Suites & Optical Lab*) while maintaining 100% backward compatibility with all 20 `#hash` routes and `Ctrl+K` global search.

![Interactive page cases](docs/screenshots/cases.jpg)

The [asset workshop](https://margetrp-hub.github.io/AI-Design-System/#assets) provides a centered administrator login with a four-plane scanning tunnel, the five-shape WebGL particle field, and split-screen character auth layouts shared across Vue and React.

![Centered administrator login](docs/screenshots/admin-login.png)
![Five-shape particle homepage](docs/screenshots/particle-home.png)

## Run & Consume (`v1.24.0`)

```sh
git clone https://github.com/margetrp-hub/AI-Design-System.git
cd AI-Design-System
npm ci
npm run build:registry
npm run dev
```

Requires Node.js 22.12+. Visit `http://127.0.0.1:4318`. Built with Vite, TypeScript, Vue 3, and layered CSS (Tailwind CSS v4 hosts can `@import '@ai-design-system/react/layered.css'`).

Build tarballs into `dist/packs/` with `npm run pack:ui`, `npm run pack:react`, or `npm run pack:all`. Install the generated `tokens`, `styles`, `effects`, `stream`, and framework **`1.24.0`** tarballs together, or sync automatically via `npm run ui -- sync --target <dir> --mode <tgz|css|workspace> --framework <vue|react|all>`. Fonts (`@fontsource/*`) are installed on demand by the host. Packages are distributed via GitHub Releases rather than the public npm registry. [Integration](docs/integration.md) · [Releases](https://github.com/margetrp-hub/AI-Design-System/releases).

![Visual language composer](docs/screenshots/composer.png)

## Native MCP Server & Portable AI Skill

Install `skills/ai-design-system` (`$ai-design-system`) and connect the zero-dependency native stdio **`ohlao-craft-ui` MCP Server** (`npm run ui:mcp` / `node scripts/mcp-server.mjs` — 9 tools, 3 resources, and 2 prompts for Antigravity, Codex, Claude Code, Gemini CLI, Cursor, and Grok Build; see [MCP Guide](docs/mcp.md)):

```sh
npm run ui:mcp
npm run ui -- doctor
npm run ui -- audit apps/catalog/src/cases --raw
npm run ui -- optimize apps/catalog/src/cases --raw
npm run ui -- list --framework react --layer core
npm run ui -- find --framework vue table
npm run ui -- show --framework react UiDataTable
```

![Terminal design example](docs/screenshots/terminal.png)

All online AI and SSE demos are labeled **browser simulations**; connect real SSE or AG-UI services via `@ai-design-system/stream`. Vue and React cover desktop Web, frameless Desktop WebView shells (WebView2 / Electron), and mobile H5; Next.js SSR requires host verification, and React Native / Uni-app receive numeric token mappings only. [Platform boundaries](docs/platforms.md) · [Verification](docs/verification.md) · [Provenance](docs/design-absorption.md). MIT License for original code.
