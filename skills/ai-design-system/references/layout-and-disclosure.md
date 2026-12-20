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

## 5. Responsive Viewports & Multilingual Edge Polish

- **Real Viewport Verification**: `UiViewportFrame` resizes actual iframe CSS-pixel dimensions (`390`, `768`, `1366`, `1440`, `1920`) while preserving internal state—shrinking a static screenshot is never responsive testing.
- **Long Text & CJK/German Growth**: Size buttons from content + padding with `min-height` touch targets (`>=44px` on mobile), `min-width: 0` on flex children, and deliberate toolbar wrapping instead of shrinking font size or truncating action verbs into ambiguity.

## 6. Pre-Delivery 4-Layer Browser Review Checklist (9 Standards Gate)

Before marking any UI task done, verify all 4 layers in a real browser (`1440×900` & `390×844`, light & dark):

1. **Layer 1 — Technical Reachability & Progressive Disclosure**: Direct URL refresh works; `0` console/page errors; `0` raw JSON walls or uncollapsed debug dumps on initial viewport.
2. **Layer 2 — Self-Explanatory Copy & Polished Edge States**: `0` boilerplate subtitles (`ui optimize` reports `0` `verbose-explanatory-copy`); **empty** state offers typo recovery/intent suggestions + one-click clear; **loading** uses height-matched skeleton (`0` CLS); **error/unknown** preserves user input with inline single-click retry; **long text** wraps cleanly with `0` horizontal overflow at `390px` and `1440px`.
3. **Layer 3 — Keyboard Command Flow, Optimistic UI & Undo Over Confirm**: `/` focuses search; `⌘K / Ctrl+K` executes intent commands via `Enter`; `Esc` closes overlays layer-by-layer returning focus; Chinese IME `Enter` never misfires; reversible deletes/resets/archives update in `0ms` with **zero `window.confirm` / modal prompts** and roll back via Toast `撤销` or `⌘Z / Ctrl+Z`; framework/theme/filter context persists across views.
4. **Layer 4 — Spatial Continuity & Visual Hierarchy**: Shared sliding indicators animate strictly on `transform`/`opacity` (`<=200ms` in workbenches); neutral surface blocks replace nested card borders; WCAG AA contrast (`>=4.5:1` text, `>=3:1` controls), `:focus-visible`, and `prefers-reduced-motion` all pass.
