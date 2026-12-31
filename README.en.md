# Craft UI

**Reusable design craft as verified code assets for humans and AI.**

Cross-project **Vue 3 and React 18/19** layered design system and source component foundation (repo `ohlao/CraftUI` · scope `@ai-design-system/*` · baseline **`v26.1231.2`** · MIT).

[Live Workshop](https://ohlao.github.io/CraftUI/) · [中文](README.md) · [Design Contract](DESIGN.md) · [Components](docs/components.md) · [Integration](docs/integration.md) · [MCP Guide](docs/mcp.md) · [llms.txt](llms.txt) · [Changelog](CHANGELOG.md)

> **Scope Boundary**: This repository (`Craft UI` / `@ai-design-system/*`, by `OHLao`) maintains cross-framework source components, W3C DTCG tokens, layered CSS, and native AI tooling; **`craft.ohlao.cfd`** (Craft Workshop) is the separate cloud hub for online desktop and agent skin packs.

![Craft UI Live Workshop: Liquid Glass stage, tactile controls, and live spread chart](docs/screenshots/hero-workshop.jpg)

---

## Highlights (`v26.1231.2`)

| Dimension | Verified Scale & Capabilities |
| --- | --- |
| **Vue & React Parity** | **610 verified exports** (`310 Vue 3 + 300 React 18/19`) sharing identical tokens, CSS layers, and math/motion engines; `@ai-design-system/react` keeps `@radix-ui/react-slot` as its sole external runtime dependency |
| **L0–L4 Acyclic Architecture** | Strictly layered ([ARCHITECTURE-LAYERS.md](docs/ARCHITECTURE-LAYERS.md)): disjoint CSS slices (`primitives.css` / `domain.css` / `micro.css`, `core.css` compat) + subpath exports (`./primitives`, `./domain`, `./charts`, `./kinetic`, `./ai`, `./effects`) enforced by `npm run check:layers` |
| **4 Primary Themes · 12 Visual Languages** | Zero-tab `UiAppearancePicker` with `paper`, `liquid`, `frost-gold`, and `ink` curated defaults; **12 `languages/<design>.css` slices**, **22 palettes**, **9 font stacks**, **7 surface textures**, W3C DTCG tokens, and a `1.36×` convex optical liquid-glass pipeline |
| **Tactile Controls & Precision Data Viz** | 6 hardware-crafted controls (including `UiTabs` browser-folder tabs), 10 kinetic `UiBottomNav` modes, plus editorial charts and schedule calendars (`UiLiveSpreadChart`, `UiSplitArcChart`, `UiCalendarMonth`, `UiSparkAreaChart`, `UiKineticRing`, and 8 analytical charts) |
| **Cross-Device Ready** | Desktop Web, frameless WebView2/Electron shells (window-drag regions & auto-hiding scrollbars), and mobile-first H5 (`390px` bottom-sheet theme picker, safe areas, `44px` coarse touch targets, zero horizontal overflow) |
| **Native AI Protocol & Gates** | Zero-dependency **`ohlao-craft-ui` MCP Server**, `/llms.txt` index, per-component Markdown specs (`ui show --markdown`), portable `$ai-design-system` skill, plus `doctor / brief / find / audit / optimize` & Impeccable 63-rule quality gates |

---

## Monorepo Packages (`L0–L2` Lockstep)

All six workspace packages ship in lockstep Calendar Versioning (`YY.MDD.N`) via [GitHub Releases](https://github.com/ohlao/CraftUI/releases) with `SHA256SUMS` and build provenance attestations:

| Layer | Package | Responsibility | Docs |
| --- | --- | --- | --- |
| **L0** | `@ai-design-system/tokens` | Single token source (`tokens.json` → `tokens.css`, W3C `dtcg.tokens.json`, `appearance-presets.js`, 4-locale `i18n`); zero internal deps | [tokens README](packages/tokens/README.md) |
| **L1** | `@ai-design-system/styles` | Shared Vue/React CSS: `primitives / domain / micro / core`, 12 standalone `languages/<design>.css` slices, Tailwind v4 `layered.css`, and opt-in packs | [styles README](packages/styles/README.md) |
| **L1** | `@ai-design-system/effects` | SSR-safe shared math & visual runtime: split-arc/calendar/chart geometry, offline QR, `1.36×` liquid lens maps, spring physics, and WebGL2 shaders | [effects README](packages/effects/README.md) |
| **L1** | `@ai-design-system/stream` | Framework-neutral Fetch SSE framing, task-log session client, and optional AG-UI event adapter; zero external deps | [stream README](packages/stream/README.md) |
| **L2** | `@ai-design-system/ui` | **310** Vue 3 components (Reka UI + native controls) across `./primitives`, `./domain`, `./charts`, `./kinetic`, `./ai`, `./effects`, `./studio` | [ui README](packages/ui/README.md) |
| **L2** | `@ai-design-system/react` | **300** React 18/19 components (sole external dep: `@radix-ui/react-slot`) mirroring the Vue layered subpaths and contracts | [react README](packages/react/README.md) |

---

## Visual Languages & Live Theme Composer

Consumer code binds strictly to semantic `--ui-*` tokens so switching across all 12 visual languages, dark/light modes, densities, and font stacks requires zero component rewrites. Start with the **4 curated primary themes**:

| Pack ID | Style | Language Slice | Default Palette & Character |
| --- | --- | --- | --- |
| `paper` | **Paper & Ink** | `astryx.css` | `vermilion` · Warm paper grain, serif display titles, crisp tactile press |
| `liquid` | **Liquid Glass** | `ios.css` | `ios` · `1.36×` convex optical lensing, translucent frosted capsules |
| `frost-gold` | **Frost Gold** | `glass.css` | `black-gold` · Dark-locked obsidian glass with brushed champagne-gold rims |
| `ink` | **Ink Engineering** | `geist.css` | `neutral-black` · Pure white coordinate grid, `1px` hairlines, zero shadows |

<details>
<summary>Show all 8 extended theme packs & baseline slice (12 CSS languages total)</summary>

| Pack ID | Style | Language Slice | Default Palette & Character |
| --- | --- | --- | --- |
| `frost` | Frost Glacier | `glass.css` | `glacier` · Cool translucent glass and fluted refraction |
| `wasteland` | Industrial Blueprint | `carbon.css` | `wasteland-industrial` · Dark right-angle blueprint and monospace console |
| `tonal` | Tonal Elevation | `material.css` | `google` · Borderless tonal hierarchy and capsule indicators |
| `atelier` | Atelier Editorial | `atelier.css` | `iris` · Generous editorial type ramp and soft diffused elevation |
| `pop` | Pop Brutal | `brutal.css` | `pop` · `2px` crisp black frames and zero-blur offset shadows |
| `nexus` | Nexus Operations | `nexus.css` | `nexus` · Cool neutral canvas for high-density business consoles |
| `bento` | Bento Soft | `bento.css` | `bento` · Warm off-white rounded modular bento cards |
| `obsidian` | Obsidian Terminal | `obsidian.css` | `obsidian` · True OLED dark terminal with restrained aurora edge accents |
| `design="base"` | Base Flat | `base.css` | `cobalt` / `default` · Zero-shadow flat workspace with `1px` hairlines |

</details>

![Live Visual Language & Layout Skeleton Composer](docs/screenshots/composer-themes.jpg)

---

## Three-Tier Selection, Precision Charts & Full-Page Cases

| Tier | When to Use | Representative Exports |
| --- | --- | --- |
| **Tier 1 · Core 30** | Default for ~90% of admin, form, settings, and dialog views (`*/primitives`) | `UiTheme`, `UiAppearancePicker`, `UiButton`, `UiInput`, `UiSelect`, `UiSwitch`, `UiTabs`, `UiSlider`, `UiNumberInput`, `UiDialog`, `UiDrawer`, `UiPopover`, `UiCommand`, `UiDataTable`, `UiAlert`, `UiToastProvider`, `UiEmptyState`, `UiSkeleton` |
| **Tier 2 · AI & Workbench** | Streaming agents, operational consoles, and data charts (`*/ai`, `*/domain`, `*/charts`) | `UiAgentShell`, `UiChatMessage`, `UiThinkingBlock`, `UiApprovalCard`, `UiAiComposer`, `UiTaskLog`, `UiFilterBar`, `UiStatCard`, `UiCalendarMonth`, `UiLiveSpreadChart`, `UiSplitArcChart`, `UiSparkAreaChart` |
| **Tier 3 · Domain & Lab** | Explicit vertical domains or showcase covers (**never routine admin forms**) | 10 vertical domains + `UiLiquidGlassDock`, `UiDitherCanvas`, `UiProgressiveBlur`, `UiRotaryDial`, `UiPullCordSwitch`, and original Studio scene |

![Split dual-arc quota gauges UiSplitArcChart and schedule reset calendar UiCalendarMonth](docs/screenshots/charts-quota-calendar.jpg)

The live workshop also ships **[12 interactive full-page templates](https://ohlao.github.io/CraftUI/#cases)** (`apps/catalog/src/cases/`, decoupled with zero consumer bundle overhead):

![12 interactive full-page design cases gallery](docs/screenshots/cases-gallery.jpg)

---

## Nine Interaction & Craft Standards

| Standard | Default Contract |
| --- | --- |
| **1. Self-Explanatory** | Eliminate narrating filler subtitles; communicate via visual hierarchy, concrete placeholders, `<kbd>` hints, and crisp verbs |
| **2. Progressive Disclosure** | Keep the primary stage clean; move source code, advanced options, and raw payloads into `UiDrawer` / `UiPopover` / `UiAccordion` |
| **3. Spatial Continuity** | Shared spring sliding indicators (`UiTabs`, `UiBottomNav`) and GPU-only `transform`/`opacity` or `View Transition` (`0` CLS, preserved drafts) |
| **4. Keyboard & Command First** | `/` focuses search, `⌘K / Ctrl+K` executes intent commands (`UiCommand`), `Esc` exits topmost overlay, IME `isComposing` protected |
| **5. Optimistic Updates** | Routine toggles, saves, resets, and archives apply in `0ms` locally and roll back while preserving drafts on failure |
| **6. Undo Over Confirm** | Ban `window.confirm()` on reversible actions; apply immediately with an undoable Toast (`UiToastProvider`, hover-paused timer + `⌘Z / Ctrl+Z`) |
| **7. Polished Edge States** | Equal craft on empty states (typo/intent recovery), height-matched skeletons (`0` CLS), draft-preserving retry, and `390px` / multilingual text |
| **8. Context-Aware** | Persist `Vue | React` perspective, theme mode, active filters, and scroll anchor across views |
| **9. Intent-Driven** | Search and invoke by user goal (`undo`, `shortcut`, `quota-ring`, `calendar`) rather than memorizing internal class names |

---

## Quick Start & Consumption

### 1. Run the Workshop Locally

Requires Node.js `22.12+`:

```sh
git clone https://github.com/ohlao/CraftUI.git
cd CraftUI
npm ci
npm run build:registry
npm run dev
```

Open `http://127.0.0.1:4318`.

### 2. Consume in Vue 3 or React 18/19 (Layered Subpaths)

Download lockstep `.tgz` tarballs from [GitHub Releases](https://github.com/ohlao/CraftUI/releases) or sync locally via `npm run pack:all` and `npm run ui -- sync --target <dir> --mode <tgz|workspace|css> --framework <vue|react>` (see [Integration](docs/integration.md) and [Release & Consumption](docs/release-and-consumption.md)):

**Vue 3:**

```vue
<script setup lang="ts">
import { UiTheme, UiButton } from '@ai-design-system/ui/primitives'
import '@ai-design-system/styles/tokens.css'
import '@ai-design-system/styles/primitives.css'
import '@ai-design-system/styles/languages/astryx.css'
</script>
<template>
  <UiTheme theme="paper">
    <UiButton variant="primary">Create Project</UiButton>
  </UiTheme>
</template>
```

**React 18 / 19:**

```tsx
import { UiTheme, UiButton } from '@ai-design-system/react/primitives'
import '@ai-design-system/styles/tokens.css'
import '@ai-design-system/styles/primitives.css'
import '@ai-design-system/styles/languages/ios.css'

export function App() {
  return (
    <UiTheme theme="liquid">
      <UiButton variant="primary">Create Project</UiButton>
    </UiTheme>
  )
}
```

> Tailwind CSS v4 hosts can import `@ai-design-system/ui/layered.css` or `@ai-design-system/react/layered.css` directly; add `domain.css` and `./charts` / `./domain` only when needed.

---

## Native MCP Server, AI CLI & Verification Gates

Connect `skills/ai-design-system` (`$ai-design-system`) and the zero-dependency **`ohlao-craft-ui` MCP Server** (`npm run ui:mcp`, see [MCP Guide](docs/mcp.md)) for Antigravity, Codex, Claude Code, Gemini CLI, and Cursor:

```sh
# Start zero-dependency stdio MCP server
npm run ui:mcp

# Inspect real exports & specs (never hallucinate props or tokens)
npm run ui -- doctor
npm run ui -- brief --framework react --page admin --raw
npm run ui -- find --framework react quota-ring
npm run ui -- show --framework react UiSplitArcChart --markdown

# Aesthetic & engineering audit gates (supports --fix)
npm run ui -- audit src --raw
npm run ui -- optimize src --raw

# Full build, layer boundaries, typecheck, unit tests & tarball verification
node scripts/bump-version.mjs --check
npm run check
npm run test:browser
npm run check:packages
```

> Online AI and SSE demos are **browser simulations**; connect real SSE or AG-UI streams via `@ai-design-system/stream`.

---

## Documentation & License

- [DESIGN.md](DESIGN.md) · [Architecture Layers](docs/ARCHITECTURE-LAYERS.md) · [Repository Architecture](docs/architecture.md)
- [Component Catalog](docs/components.md) · [Integration Guide](docs/integration.md) · [Platform Boundaries](docs/platforms.md)
- [MCP Guide](docs/mcp.md) · [Verification](docs/verification.md) · [Design Provenance](docs/design-absorption.md)

First-party code is licensed under [MIT](LICENSE). Third-party and font notices live in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
