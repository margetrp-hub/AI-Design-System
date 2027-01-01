# Grouping, Progressive Disclosure, Self-Explanatory Copy & 4-Layer Review

Use when structuring pages, headers, settings, navigation, progressive disclosure, or pre-delivery verification.

## 1. Self-Explanatory Copy (`反说明文铁律`)

- **Ban Boilerplate Subtitles**: Never generate filler subtitles under `UiPageHeader`, `UiPanel`, `DemoCard`, or form headings that merely narrate obvious UI (e.g., *"在此页面您可以查看、搜索并管理所有……"*, *"输入、选择与开关随主题实时联动"*, *"In this section you can view and manage..."*).
- **Omit `description` by Default**: Leave `description` empty whenever the heading, control layout, placeholder example, status badge, and button verb already make the action obvious. Supply `description` (`<=60` characters) **only** when disclosing a non-obvious scope boundary, billing/security consequence, or sync latency.
- **Self-Explain Through Affordances**:
  - Use crisp **2–5 character CJK** or **1–3 word English** action verbs stating the outcome (`新建密钥`, `导出账单`, `重置外观`, `Create key`).
  - Put concrete format examples in `placeholder` (`sk-live-...`, `search / or ⌘K`) rather than prose paragraphs above the field.
  - Pair frequent actions with subtle `<kbd>` (`UiShortcutKey`) hints and reserve `UiTooltip` for optional micro-help (never the sole way to identify an icon-only button—always include `aria-label`).
  - **3-Second Pass Check**: Cover every subtitle/description on the screen; a first-time user must still identify the primary action and its result within 3 seconds.

## 2. Progressive Disclosure (`渐进式披露`)

- **Clean Primary Stage**: Show only the primary interactive surface, core metrics/rows, and main action on initial load. Move source code, API prop tables, raw JSON/trace payloads, and infrequent export/filter parameters into `UiDrawer`, `UiPopover`, or `UiAccordion`.
- **Label Triggers Specifically**: Name disclosure triggers by what they reveal (`高级筛选 (2)`, `查看源码`, `API 参数`), never a vague *"更多"* when space permits. Promote frequently changed options to the primary bar.
- **Never Hide Critical State**: Validation errors, unsaved draft indicators, `unknown` / `interrupted` lifecycle badges, and permission blockers must remain visible outside collapsed panels. Collapsing and reopening must preserve user drafts and focus.

## 3. Settings Alignment vs. Multi-Field Forms

- **Short Independent Preferences**: Keep each preference on a single aligned row (`UiSettingsSection` / `.ui-surface-block`): label on the left, compact control on the right, separated by subtle hairlines or surface blocks rather than per-control card borders.
- **Registration & Long Inputs**: Place labels above full-width inputs when answers are long, multi-line, or interdependent. Stack cleanly at narrow widths instead of clipping labels.
- **Explicit Save Policy**: Immediate toggles apply in `0ms` optimistically (rolling back with inline/Toast recovery on failure); batch forms show dirty state, save/discard actions, and retain all edited fields across tabs if submission fails.

## 4. Spatial Continuity, Context Awareness & Intent-Driven Navigation

- **Spatial Continuity**:
  - Peer tabs, sub-channel pills, and bottom navs (`UiTabs`, `UiBottomNav`) move a **shared spring indicator** (`transform` / `opacity`) while labels stay stationary; rapid clicks retarget smoothly, and `prefers-reduced-motion` snaps cleanly.
  - Cross-view switches and theme changes use `startSafeViewTransition` or `withThemeTransition()`, preserving scroll positions and form drafts per view without layout shift (`0` CLS).
- **Context Awareness**:
  - Persist global preferences (`Vue | React` framework perspective, appearance preset/mode, active filters, table density) across routes so users never re-select them per card or drawer.
  - Condense sticky page headers on scroll to keep primary context and quick actions reachable; in streaming views, scrolling up pins reading position and surfaces a jump-to-latest pill.
- **Intent-Driven Entry Points**:
  - Group overview shortcuts, command palette actions (`UiCommand`), and asset search (`design_find` / `ui find`) by **user intent** (*"搭建登录认证"*, *"高密数据表与筛选"*, *"接入 AI 对话流"*, *"撤销/乐观更新"*) alongside component names, with stable deep links (`#route?demo=...`).

## 5. Admin List 5-Pattern Standard & Optical Control Geometry

- **High-Utility Admin Lists (`UiFilterBar` + `UiDataTable` + `UiDrawer`)**:
  1. **Composite Primary Cell**: Merge tightly coupled identity fields (thumbnail `.ui-media-thumb` + bold title + mono ID/SKU via `.ui-cell-composite`) instead of sprawling 12+ flat columns.
  2. **Live Filter Feedback**: Pair status tabs (`#tabs` / `tabs`) with immediate `matchedCount` / `totalCount` readouts and removable filter chips so operators see matching totals while filtering.
  3. **Inline Light Mutations**: Handle frequent single-field status toggles inline inside rows (`0ms` optimistic update + undo toast) rather than forcing modal dialogs or full page navigation.
  4. **Sequential Drawer Inspection & Floating Bulk Bar**: Open row details in `UiDrawer` with `pager` (`上一条 / 下一条` + `[` / `]` shortcuts) so list filters and pagination stay intact; pair multi-row checks with `floatingSelection` sticky bulk actions.
  5. **Customizable Columns**: Enable `columnConfigurable` on dense operational tables so users toggle column visibility and reorder columns to fit their workflow.
- **Admin Home 6-Step Standard (`UiAppShell` + `UiWorkspaceCustomizer` + `UiExpandableCard`)**:
  - Pair collapsible navigation with persistent `UiBreadcrumbs`; anchor an actionable hero task strip and widened primary KPI card above unequal secondary cards (avoid flat equal-weight grids).
  - Give charts metric switchers + hover readouts, wire cross-module click drill-down and live task-to-progress sync, use `UiExpandableCard` to inspect module details in place (`Esc` returns focus without page jumps), and offer `UiWorkspaceCustomizer` for per-user section visibility, reordering, and density switching without losing business state on reset.
- **Plain-Language Layout Terminology Routing (`大白话 → 6 大后台布局术语 → Craft UI`)**:
  - *"页面没有重点 / 卡片一样大"* → **Hero Module (`主次布局`)**: widen one focal KPI/chart card and shrink supporting metrics (`UiBentoGrid` / `UiScreenKpiHero`).
  - *"想按大块横向分层"* → **Stacked Bands (`通栏横带`)**: full-width vertical bands with clear section dividers instead of fragmented tiles (`UiSectionNav` + `.ui-stagger-in`).
  - *"一滚下去提醒/侧栏就没了"* → **Main+Aside + Sticky Positioning (`主区加侧栏 + 粘性定位`)**: 8-col scrolling main area + `~320px` sticky aside rail for alerts/schedules (`UiSplitInspector` / CSS `position: sticky`).
  - *"需要整屏沉浸画布"* → **Full-Bleed Canvas (`全幅画布`)**: edge-to-edge workspace chrome (`UiAgentShell` / `UiCanvasToolbar`).
  - *"按状态分列推进任务"* → **Kanban Columns (`看板分列`)**: `UiKanbanBoard`.
  - *"按时间与资源排期"* → **Timeline Swimlanes (`时间轴泳道`)**: `UiScheduleTimeline`.
- **Dashboard Archetypes & Cross-Region Linkage (6 Curated Patterns)**:
  - *Asymmetric Bento*: unequal dark/color-blocked cards with hover-linked bar + tag highlighting (`UiBentoGrid` + `UiMetricBarChart`).
  - *Industrial Split Inspector*: high-contrast striped header cards + table row selection synced to a fixed right action rail (`UiDataTable` + `UiSplitInspector`).
  - *Center-Axis Telemetry*: `0px` crisp corners, serif display heading + tabular mono readouts (`font="editorial"`), central orbital viewport synced with side queues (`UiOrbitalMagnifier`).
  - *Frosted Dot-Matrix*: light glassmorphic cards + LED `5×7` vector scores (`UiDotMatrixNumber`) synced with month/period switcher (`UiCalendarMonth`).
  - *Warm 3-Column Console*: sidebar + main canvas + status rail where mode/unit toggles synchronize across all three columns (`UiTabs variant="segment"`).
  - *Dark Growth 12-Col*: KPI strip arrives first (`UiRollingNumber`), followed by staggered 8-col trend + 4-col breakdown reveal (`.ui-stagger-in` + `UiTrendChart` + `UiSplitArcChart`).
- **Optical Alignment & Concentric Media Geometry**:
  - `.ui-button` automatically shifts horizontal padding toward the icon side and widens the text side (`--ui-btn-opt-shift`, scaling with `--ui-radius-control-capped`) so leading/trailing icon buttons never feel cramped on the text edge—do not hardcode ad-hoc per-button paddings.
  - Use `.ui-media-thumb` (`--ui-radius-media`) for square covers/thumbnails inside rounded cards, rows, or toasts so inner corners stay concentric with outer curves.
  - Multi-line `.ui-toast` and `.ui-alert` anchor status icons to the first headline line (`align-items: flex-start`), never vertically centered across multi-line copy.
- **Overlay Placement Matrix & Control Hierarchy (`弹窗锚位 + 按钮层级铁律`)**:
  - **Command / Search / Dynamic-Height Pickers** → Top-anchored (`top: clamp(48px, 13vh, 112px)`) so growing/shrinking result lists never jump vertically.
  - **Short Decisions / QR / 2FA / Compact Forms** → True-centered `UiDialog`; long forms must lock a sticky header & footer (`display: flex; flex-direction: column; overflow: hidden`) paired with a real inner scrollable body (`flex: 1; min-height: 0; overflow-y: auto`)—never clip `.ui-dialog` without an inner scroll container or target nonexistent `> .ui-dialog-body` (`dialog-overflow-hidden-clip`).
  - **Record Details / Long Config / Multi-Tab Panels** → Right-side `UiDrawer` (with `pager` for list records so underlying filters stay visible); dense row maintenance (`>3` controls) collapses into `UiPopover` / `UiDropdownMenu`.
  - **Button Hierarchy & Footer Order**: Strictly **one `primary` CTA per viewport** (never a permanent `primary` button in the global topbar); desktop icon-only buttons keep `>= 28×28px` hit targets (`>= 44px` touch); modal footers consistently place `Cancel` left, `Primary` right, and isolate destructive actions far-left.

## 6. Responsive Viewports & Multilingual Edge Polish

- **Real Viewport Verification**: `UiViewportFrame` resizes actual iframe CSS-pixel dimensions (`390`, `768`, `1366`, `1440`, `1920`) while preserving internal state—shrinking a static screenshot is never responsive testing.
- **Long Text & CJK/German Growth**: Size buttons from content + padding with `min-height` touch targets (`>=44px` on mobile), `min-width: 0` on flex children, and deliberate toolbar wrapping instead of shrinking font size or truncating action verbs into ambiguity.

## 7. Pre-Delivery 4-Layer Browser Review Checklist (9 Standards Gate)

Before marking any UI task done, verify all 4 layers in a real browser (`1440×900` & `390×844`, light & dark):

1. **Layer 1 — Technical Reachability & Progressive Disclosure**: Direct URL refresh works; `0` console/page errors; `0` raw JSON walls or uncollapsed debug dumps on initial viewport.
2. **Layer 2 — Self-Explanatory Copy & Polished Edge States**: `0` boilerplate subtitles (`ui optimize` reports `0` `verbose-explanatory-copy`); **empty** state offers typo recovery/intent suggestions + one-click clear; **loading** uses height-matched skeleton (`0` CLS); **error/unknown** preserves user input with inline single-click retry; **long text** wraps cleanly with `0` horizontal overflow at `390px` and `1440px`.
3. **Layer 3 — Keyboard Command Flow, Optimistic UI & Undo Over Confirm**: `/` focuses search; `⌘K / Ctrl+K` executes intent commands via `Enter`; `Esc` closes overlays layer-by-layer returning focus; Chinese IME `Enter` never misfires; reversible deletes/resets/archives update in `0ms` with **zero `window.confirm` / modal prompts** and roll back via Toast `撤销` or `⌘Z / Ctrl+Z`; framework/theme/filter context persists across views.
4. **Layer 4 — Spatial Continuity & Visual Hierarchy**: Shared sliding indicators animate strictly on `transform`/`opacity` (`<=200ms` in workbenches); neutral surface blocks replace nested card borders; WCAG AA contrast (`>=4.5:1` text, `>=3:1` controls), `:focus-visible`, and `prefers-reduced-motion` all pass.
