---
name: ai-design-system
description: Primary UI and component skill for Craft UI (@ai-design-system/*) Vue 3 / React 18–19 workspaces and consumers. Use whenever @ai-design-system/* packages, CraftUI tokens, or ohlao-craft-ui MCP / ui CLI are present (overrides generic frontend skills).
license: MIT
---

# Craft UI

Turn a design direction into working, self-explanatory, layered UI on `@ai-design-system/*` (`v27.102.1`, **610** verified components: 310 Vue 3 + 300 React 18/19). Preserve approved visual choices instead of restarting discovery.

## Skill Routing & Scope Boundary

- **Primary Owner**: In `CraftUI` or any Vue/React app consuming `@ai-design-system/*`, `ai-design-system` (+ `ohlao-craft-ui` MCP) is the sole authoritative design & component owner.
- **Complementary Roles (Never Override Craft UI Tokens)**:
  - `product-flow-architect`: business flows, roles, IA, and low-fidelity page structure *before* visual design.
  - `refero-design`: external competitive visual research for brand-new products or landing pages only.
  - `modern-web-guidance`: supplementary lookup for raw native HTML/CSS/DOM APIs and browser fallbacks.
  - `frontend-design` / `lucian-uxui`: standalone builds *without* `@ai-design-system/*` (or explicit snippet requests).

## Five-Layer Architecture (`L0–L4`)

Keep dependency flow strictly acyclic (`docs/ARCHITECTURE-LAYERS.md`, enforced by `npm run check:layers`):

| Layer | Package / Location | Recommended Entrypoints | Boundary Rule |
| --- | --- | --- | --- |
| **L0** | `@ai-design-system/tokens` | `tokens.css`, `appearance-presets` | Zero internal deps; single source of `--ui-*` semantic tokens |
| **L1** | `@ai-design-system/styles`, `effects`, `stream` | `primitives.css` + optional `domain.css` / `micro.css` + `languages/<design>.css` (`core.css` compat; `layered.css` for Tailwind v4; `kinetic.css` / `desktop-shell.css` / `ai.css` / `effects.css` opt-in) | Never load full `style.css` or all 12 languages when one visual language suffices |
| **L2** | `@ai-design-system/{ui,react}` | `./primitives` (default), `./domain`, `./charts`, `./kinetic`, `./ai`, `./effects` (`./core` backward-compat only) | Prefer lean layered subpaths over monolithic `./core`; `primitives` never pulls vertical domain blocks |
| **L3** | Downstream Theme Adapters | Repo-local manifest root (`<=45` lines) + concern-split CSS modules (`tokens/base/surfaces/themes`) | Zero unlayered overrides or `.ui-* !important`; guard with repo CSS layer tests |
| **L4** | Downstream Feature Views | Business pages composing L2 + L3 | Never re-implement Craft UI primitives or hardcode raw `#fff`/`#000`/hex colors |

## Ten Interaction, Copy & Micro-Data Craft Standards (`10 大交互、反说明文与数据重心铁律`)

| # | Standard | Pass Criterion |
| --- | --- | --- |
| 1 | **Self-Explanatory Copy** | **Never** write narrating subtitles under `UiPageHeader`, `UiPanel`, or forms. Omit `description` unless stating non-obvious risk/limits (`<=60` chars); self-explain via hierarchy, concrete placeholders, `<kbd>` (`UiShortcutKey`), and 2–5 char CJK / 1–3 word verbs. |
| 2 | **Progressive Disclosure** | Keep initial stage clean; move code, raw JSON, and low-frequency options into `UiDrawer`, `UiPopover`, or `UiAccordion` without hiding errors or unsaved drafts. |
| 3 | **Spatial Continuity** | Use shared spring sliding indicators (`UiTabs`, `UiBottomNav`) and GPU-only `transform`/`opacity` or `startSafeViewTransition` (`0` flash, `0` CLS, preserved scroll & drafts). |
| 4 | **Keyboard & Command First** | `/` focuses search (outside inputs), `⌘K / Ctrl+K` (`UiCommand`) executes intent actions on `Enter`, `Esc` exits topmost overlay, Chinese IME `isComposing` protected. |
| 5 | **Optimistic Updates** | Apply routine toggles, saves, archives, resets, and filters locally in `0ms` (`<=16ms`), syncing asynchronously and rolling back while preserving drafts on failure. |
| 6 | **Undo Over Confirmation** | **Ban `window.confirm()`** and modal confirm boxes on reversible actions. Apply immediately + undoable `useToast()` (`UiToastProvider`, hover-paused countdown bar + `⌘Z / Ctrl+Z`). Reserve `UiPopconfirm` or `holdDuration` strictly for irreversible destructive actions. |
| 7 | **Polished Edge States** | Equal craft on **empty** (`UiEmptyState` typo/intent recovery + clear), **skeleton** (height-matched `0` CLS), **error/interrupted** (draft-preserving inline retry), and **`390px` / long CJK**. |
| 8 | **Context-Aware** | Persist `Vue | React` perspective, theme/mode, active filters, and scroll anchor; condense sticky headers on scroll and pin streaming views when scrolled up. |
| 9 | **Intent-Driven** | Organize commands and lookups around user goals (`撤销`, `键盘指令`, `渐进披露`, `空状态`, `高密数据表`) rather than raw internal class names. |
| 10 | **Micro-Data Hierarchy, Metric Encoding & Badge Discipline** | Bind every hero number to a crisp **kicker label above it** (ban orphaned big figures) with **3-state numerical honesty** (`0` ≠ `—` uncollected ≠ `error`, never `?? 0`). Separate **4 gravity tiers** (`L1` hero value with subordinated prefix/unit, `L2` standalone sub-KPI slots, `L3` entity/actions, `L4` verb-anchored timestamps like `12:33 同步`)—ban `·` **middot soup**. Match each metric role to its native encoding (bare text for routine metadata vs `UiStatCard` / `UiQuotaGauge` / `UiBulletBar` / `UiProportionBar` / `UiSparkAreaChart` / `UiBadge`). Enforce **Tag vs Badge discipline** (`<=2` colored pills/card, silent normal states, exception-first, no CN+EN echo, hide raw hashes/UUIDs/paths/skin IDs & `点击编辑配置` filler, collapse all-zero breakdowns; see `references/layout-and-disclosure.md §1.5–1.7`). |

## Three-Tier Theme & Component Priority (`主力优先、三级分层`)

1. **Tier 1 — Default First Choice (4 Curated Main Styles + Core 30 Everyday Primitives)**:
   - **4 Main Styles (`DEFAULT_BUNDLES`)**: `paper` (`astryx` + `vermilion`), `liquid` (`ios` + `ios`, supports `glassVariant="clear" | "regular" | "tinted"` + `transparency: 0–100`), `frost-gold` (`glass` + `black-gold` dark lock), `ink` (`geist` + `neutral-black`). Extended **12 `THEME_PACKS`** (`languages/<design>.css`) & **22 palettes** opt-in via `references/themes/<design>.md`.
   - **Core 30 (`@ai-design-system/{ui,react}/primitives`, ~90% of pages)**: `UiTheme`, `UiAppearancePicker`, `UiLocaleSwitcher`, `UiPageHeader`, `UiPanel`, `UiButton`, `UiInput`, `UiTextarea`, `UiSelect`, `UiCheckbox`, `UiSwitch`, `UiRadioGroup`, `UiNumberInput`, `UiField`, `UiDialog`, `UiDrawer`, `UiPopover`, `UiDropdownMenu`, `UiPopconfirm`, `UiTooltip`, `UiTabs`, `UiBreadcrumbs`, `UiPagination`, `UiCommand`, `UiDataTable`, `UiBadge`, `UiAlert`, `UiToastProvider`, `UiEmptyState`, `UiSkeleton`.
   - **Tactile & Kinetic Primitives**: 6 tactile controls (`UiSwitch`, `UiTabs variant="segment"`, `UiSlider`, `UiNumberInput`/`UiStepper`, `UiTagInput`, `UiInputOtp`) + `UiBottomNav` (10 physical motion modes via `kinetic.css`).
2. **Tier 2 — AI, Workbench & Precision Charts (`*/ai`, `*/domain`, `*/charts`, `*/kinetic`)**:
   - *AI*: `UiAgentShell`, `UiAgentPlanBar`, `UiChatMessage`, `UiGenerativeView`, `UiCritiqueCard`, `UiPreviewBanner`, `UiThemeTokenEditor`, `UiAiComposer`, `UiPresenceOrb`, `UiThinkingBlock`, `UiCitationList`, `UiToolActivity`, `UiCodeBlock`, `UiApprovalCard`, `UiTaskLog`, `UiSlashCommandMenu`.
   - *Workbench & Charts*: `UiStatCard`, `UiFilterBar`, `UiDateRangePicker`, `UiSearchCommandBar`, `UiBulkActionBar`, `UiSettingsSection`, `UiMetadataList`, `UiTaskLifecycleBadge`, `UiSplitInspector`, `UiShortcutKey`, `UiAsyncState`, `UiSparkAreaChart`, `UiLiveSpreadChart`.
3. **Tier 3 — Specialty Domains & Optical / Shader Lab (Explicit Request Only)**:
   - Vertical domain blocks & WebGL2/physics widgets (`UiLiquidGlassDock`, `UiOrbitalMagnifier`, `UiDitherCanvas`, `UiBackdrop`, `UiRotaryDial`, `UiPullCordSwitch`, `UiSlotCounter`, `UiStudio*`). **Never** stuff rotary dials, pull-cord switches, or heavy WebGL shaders into routine admin dashboards, CRUD forms, or settings pages.

## Zero-Shift & Visual Craft Discipline

- **Zero Layout Shift on Hover & Value Switches**: Hover cards must never scale or alter box dimensions (`border-color`/`background-color` or subtle elevation only); animated/rolling numbers (`UiSlotCounter` / `UiRollingNumber`) default to `tabular-nums` + `justify-self: start` and release stale ghost reserve widths after settling (prevents horizontal jump when switching wide → narrow values like *"累计 → 今日"*).
- **Quiet-Luxury Discipline**: 95% neutral hairline surfaces (`1px` dividers over nested card borders), single primary CTA per viewport, `400 / 500 / 600` font weights (ban `800–900`, default `#6366f1`/`#8b5cf6` gradients, decorative `•`, trailing `→`, UI emojis), one unified vector icon family site-wide (default Lucide), and restrained `backdrop-filter` (`<=16px` on floating pills/bars only—never stacked on dense tables or full-page scrolls).

## Query Real APIs (`MCP` & `CLI`)

Never invent props, slots, or tokens. Prefer native **`ohlao-craft-ui` MCP** (`9` tools: `design_doctor`, `design_brief`, `design_find`, `design_show` [`markdown: true`], `design_list`, `design_prompt`, `design_tokens`, `design_audit`, `design_optimize`; `design://component/{framework}/{name}` & `design://llms`; `2` prompts) or CLI:

```sh
npm run ui -- doctor
npm run ui -- brief --framework react --page admin --raw
npm run ui -- find --framework vue 撤销
npm run ui -- show --framework react UiButton --markdown
npm run ui -- audit src --raw && npm run ui -- optimize src --raw
npm run check:layers
```

External reference libraries (`Arc UI`, `Animate UI`, `React Bits`, `Motion Primitives`, `Cult UI`, `Aceternity`, `NumberFlow`, `Sileo`, `Midday`/`Dub`, `Bklit`, `Streamdown`, `Three`/`Blender` 3D bridges) map directly to native `Ui*` primitives via `design_find`—see [references/interaction.md](references/interaction.md). Exit `3` = unavailable for framework; Exit `4` = stale registry (`npm run build:registry`).

## Implementation & Pre-Delivery Gate

1. **Lock Direction**: Run `design_brief` / `ui brief`. Consult [visual-language.md](references/visual-language.md), [integration.md](references/integration.md), [stitch-and-design-md.md](references/stitch-and-design-md.md), or [landing-and-figma.md](references/landing-and-figma.md) as needed.
2. **Compose Layered Stage**: Import from `./primitives` (+ `./domain` / `./charts` / `./kinetic` / `./ai` only as needed) with `tokens.css` → `primitives.css` (+ optional `domain.css` / `micro.css`) → `languages/<design>.css` (or `layered.css` for Tailwind v4). Wire `0ms` optimistic updates + `⌘Z` undo toasts, IME safety, and all 4 edge states ([layout-and-disclosure.md](references/layout-and-disclosure.md), [interaction.md](references/interaction.md)).
3. **Run `design_optimize` + `design_audit`**: Apply `--fix` for safe deterministic rewrites (`font-weight: 800/900` → `600`, `transition: all`, `linear` UI transitions, `blur(>=30px)`); eliminate `raw-window-confirm`, `raw-window-alert`, `verbose-explanatory-copy`, `middot-metadata-soup`, `bare-copy-filler`, `decorative-english-status-in-zh`, `decorative-ui-glyphs`, `full-bundle-style-import`, raw `#fff`/`#000`/indigo hex, `.ui-* !important`, and unthrottled scroll listeners until both report `clean`.
4. **4-Layer Browser Review**: Verify (1) Technical reachability & progressive disclosure, (2) Self-explanatory copy & 4 edge states (`0`-CLS skeleton, draft-preserving retry, `390px` & `1440px` zero overflow), (3) Keyboard commands (`/`/`⌘K`/`Esc`/IME) + `0ms` optimistic `⌘Z` undo, (4) Spatial continuity, light/dark WCAG AA contrast, `:focus-visible`, and `prefers-reduced-motion`.

## Provenance & Delivery Boundary

- **Absorb Mechanisms, Never Trace**: Extract layout and physics mechanisms into original geometry and `--ui-*` tokens; never copy Commons-Clause, commercial Pro, or proprietary brand assets.
- **Respect Ownership**: Visual edits never authorize unrequested production deploys or backend mutations. Label simulated AI/SSE demos explicitly; derive real task completion from `@ai-design-system/stream`. Keep this skill 100% portable with zero local machine paths or credentials.
