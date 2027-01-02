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

## 1.5 Micro-Data Hierarchy & Visual Focal Gravity (`信息层级、数据重心与微数据归位`)

Stripping prose subtitles is only half the job—if the remaining numbers, labels, tags, and timestamps are dumped into a flat inline string, cards still fail instant scanning. Enforce 5 non-negotiable laws across all data cards, list rows, and summaries:

1. **Kicker-Bound Primary Figures (禁裸奔主指标)**: Never leave a hero figure floating alone with its name buried underneath in a mixed metadata line. Anchor a short 2–4 char kicker directly above or top-left of the primary figure (`可用余额` above `$41,366.60`).
2. **4-Tier Visual Gravity & Zero Middot Soup (禁异构中点拼汤)**: Reserve `·` strictly for same-tier, same-type peers (max 2 short tokens). Split heterogeneous metadata into 4 distinct visual slots:
   - **L1 Primary Anchor**: One hero numeral or human-readable title per card.
   - **L2 Secondary KPIs**: Independent semantic micro-chips or aligned Key-Value slots (`缓存命中 74%`, `今日 $3.10`)—never flattened into gray middot text.
   - **L3 Entity Identity & Primary Action**: Masked key/account ID, client ownership pill (when cross-client), and a single primary CTA.
   - **L4 Freshness & Provenance**: Lowest contrast, right-aligned or tucked cleanly; timestamps must carry an explicit verb (`12:33 同步`, `已于 12:28 刷新`)—never a bare date like `1月2日 12:33`.
3. **Single-Voice Zero-Echo (单义单语、零回声)**: State every status once per card/header. Ban mixed CN+EN decorative echoes (`• ACTIVE` + `✓ 使用中`, `OFFICIAL OAUTH`, `NATIVE CHANNEL`, `Weekly` in CJK UIs), duplicate title/URL echoes (`api.example.com` + `https://api.example.com`), duplicate counts (`[5个 MCP]` + `MCP 5`), and instructional filler (`点击编辑配置`).
4. **Human Subject First, Hide Plumbing (隐藏技术内脏)**: Primary headlines and previews must display human-meaningful titles and summaries—never raw timestamp/hash filenames, UUID metadata lines (`thread_id: ...`), 100-char system paths (`node G:\...\bin\...`), or internal theme IDs (`craft-material-light`). Keep raw commands/paths inside tooltips, drawers, or edit dialogs.
5. **Silence Zero-Noise & Unify Formatting (零值降噪与口径统一)**: When granular breakdowns are entirely empty/zero (`0% / 0ms`), collapse into a single concise quiet state rather than filling half the viewport with zeros. Unify currency commas (`$41,366.60`), percent precision, and time formats site-wide.
6. **4 Professional Data Guardrails (四项数据诚实与排版补丁)**:
   - **3-State Numerical Honesty (`0` ≠ `—` ≠ `error`)**: True zero displays `$0.00` / `0%`; uncollected/unconfigured displays `—` + `尚未同步`; fetch failure preserves the last known value with an explicit failure cue—never coerce `null`/`error` to `0` via `?? 0`.
   - **Exception-First Collapse**: Only collapse all-healthy or all-zero breakdowns; errors, rate limits, low-balance alerts, pending approvals, or clinical criticals must break out to the top.
   - **Baseline & Polarity on Deltas**: Never render bare `+12.4%` without a comparison period (`较昨日 +12.4%`). Honor metric polarity (higher cache hit = green; higher latency/error/spend = red).
   - **Unit Subordination & Row Baseline**: Subordinate `$ / ¥ / .60 / % / ms` in smaller muted text (`font-weight: 400`, `var(--ui-muted)`), align sibling stat cards on equal L1–L4 tracks, and right-align tabular numeric columns.

### 1.6 Bare Values vs. Semantic Metric Encoding (`何时用裸数值 vs 何时做设计`)

Spend visual budget **only** on numbers that drive decisions or actions; keep routine figures quiet plain `tabular-nums` text:
- **Keep Bare Plain Text**: Timestamps (`12:33 同步`), versions, raw IDs/counts without limits, routine table cells, and healthy `0 errors` counts.
- **Map Decision-Driving Numbers to Native Craft UI Encodings**:
  - **Balances / Financial Totals** → `UiStatCard` + `UiRollingNumber` (required eyebrow, subordinated prefix/decimals, exact thousands `$41,366.60`).
  - **Quotas / Capacities / Rate Limits** → `UiQuotaGauge` + `UiQuotaAlertStrip` (focal dual windows) or compact `UiProgress` in rows (`<70%` neutral, `70–90%` warning, `>90%` danger).
  - **Actual vs. Target / SLO** → `UiBulletBar` (current value + target marker + alert range).
  - **Part-to-Whole Shares** → `UiProportionBar` (2–4 segments) / `UiSplitArcChart`; `>4` items use `UiMetricBarChart` (ban thick `borderRadius: 999` rainbow donuts).
  - **Time Trends / Reset Schedules** → inline `UiSparkAreaChart`, analytical `UiTrendChart` / `UiLiveSpreadChart`, reset/shift schedules `UiCalendarMonth`.
  - **Actionable Queues / Error Counts** → compact semantic `UiBadge` (muted/silent at `0`, colored only for exceptions/pending actions).
  - **Identity & Freshness Metadata** → `UiMetadataList` or muted L4 row (never middot-soup with KPIs).

### 1.7 Tag vs. Badge Discipline (`标签与徽章：何时用、何时不用、怎么用`)

- **Strict Role Split**: **Badge** (`UiBadge`, `UiTaskLifecycleBadge`) = read-only status, count, or risk signal (non-interactive by default). **Tag** (`UiTag`, `UiTagInput`) = category, active filter chip (`closable`), or editable attribute. Never fake buttons with `UiBadge` or add pointer/hover styles to read-only badges.
- **When to Use**: (1) Live risk/actionable status (error, rate-limited, pending approval, running); (2) At most 1–2 high-signal differentiators in a list (`PRO`, `主账号`); (3) Interactive/removable filter chips in `UiFilterBar`.
- **When NOT to Use (Ban Rainbow Pill Soup)**: (1) Never wrap routine attributes (timestamps, URLs, versions, masked keys, font size/language) in pills—use plain text; (2) Hard cap **`<= 2` colored pills per card** (max 1 status Badge + 1 key Tag); (3) When 95% of rows are "normal/enabled", keep normal state neutral muted gray or omit it—reserve semantic color for exceptions/active focus; (4) Zero status echo across header + subtitle + badge.
- **How to Style**: 3 visual weight tiers (critical `danger` high-contrast soft fill/dot → attention `warning/info` soft fill + hairline border → category `neutral` gray/outline); `11–12px`, `font-weight: 500`, `white-space: nowrap` (`2–4` CJK chars / `<=12` chars); prefer subtle `4–6px` (`--ui-badge-radius`) corners over full pills on read-only status badges so they never masquerade as buttons, keep sidebar nav counts as plain muted numbers, enforce same-word-same-color site-wide, and anchor status badges consistently at top-right or right of card title.

### 1.8 Dashboard Redesign Workflow & Final Micro-Craft (Absorbed from `unslop-dashboard`, MIT)

- **Step 1 — Data-Preservation Inventory**: Before touching any dashboard or admin screen, list every label, value, date, status, route, and event handler as a contract. Never invent metrics, fake sparklines, or placeholder trends to fill whitespace—if a slot has no real series/data, omit the chart or remove the empty slot and report it explicitly.
- **Step 2 — Fixed 5-Layer Fix Order (`Space → Color → Icons → Type → Charts`)**: Fix shared spacing (`4/6/8/12/16/20/24`) and one-idea-per-card first, then neutral surfaces + single primary button, then unified stroke icons, then type hierarchy (`~2.5–2.7×` hero figure over label with restrained `18/600` page title), then smallest real micro-chart (`UiStatCard` `sparkVariant="area" | "dots" | "ticks"` with `sparkFocusRange` coloring only the active focus period and `sparkNote` when chart period differs from hero value).
- **Step 3 — Neutral Hero Ink, Searchable-ID & Squint Test**: Keep hero numerals in strong neutral ink (`var(--ui-text-strong)`—restrict semantic color to 10% micro-anchors like delta/status pills); keep searchable business IDs (`SHP-2038`, ticket IDs) small muted right of the title while hiding internal UUIDs/hashes, preserve head+tail on masked keys (`sk-live-•••9f2a`), and verify via a **squint test** that primary numbers jump out first and `<900px` sidebars degrade cleanly without hiding navigation.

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

## 7. Pre-Delivery 4-Layer Browser Review Checklist (10 Standards Gate)

Before marking any UI task done, verify all 4 layers in a real browser (`1440×900` & `390×844`, light & dark):

1. **Layer 1 — Technical Reachability & Progressive Disclosure**: Direct URL refresh works; `0` console/page errors; `0` raw JSON walls or uncollapsed debug dumps on initial viewport.
2. **Layer 2 — Self-Explanatory Copy, Micro-Data Hierarchy & Polished Edge States**: `0` boilerplate subtitles (`verbose-explanatory-copy`), `0` middot metadata soup (`middot-metadata-soup`) or instructional filler (`bare-copy-filler`), every hero number kicker-bound with verb-anchored timestamps; **empty** state offers typo recovery/intent suggestions + one-click clear; **loading** uses height-matched skeleton (`0` CLS); **error/unknown** preserves user input with inline single-click retry; **long text** wraps cleanly with `0` horizontal overflow at `390px` and `1440px`.
3. **Layer 3 — Keyboard Command Flow, Optimistic UI & Undo Over Confirm**: `/` focuses search; `⌘K / Ctrl+K` executes intent commands via `Enter`; `Esc` closes overlays layer-by-layer returning focus; Chinese IME `Enter` never misfires; reversible deletes/resets/archives update in `0ms` with **zero `window.confirm` / modal prompts** and roll back via Toast `撤销` or `⌘Z / Ctrl+Z`; framework/theme/filter context persists across views.
4. **Layer 4 — Spatial Continuity & Visual Hierarchy**: Shared sliding indicators animate strictly on `transform`/`opacity` (`<=200ms` in workbenches); neutral surface blocks replace nested card borders; WCAG AA contrast (`>=4.5:1` text, `>=3:1` controls), `:focus-visible`, and `prefers-reduced-motion` all pass.
