# Interaction Craft: Optimistic Undo, Keyboard Commands, Edge States & Motion

Pair with [layout-and-disclosure.md](layout-and-disclosure.md) for self-explanatory copy, progressive disclosure, and the 4-layer review checklist.

## 1. Optimistic Updates & Undo Over Confirmation (`乐观更新 + 撤销优于确认`)

- **Default `0ms` Optimistic Execution**: Routine toggles (`UiSwitch`), saves, status changes, archive/remove actions, filter resets, and appearance changes update local UI state immediately (`<=16ms` visual response) while syncing in the background. Never freeze routine workflows behind full-screen loading masks.
- **Undo Over Blocking Confirmations**:
  - **Strictly forbid `window.confirm()`** (`raw-window-confirm` in `ui audit`) and centered modal confirmation dialogs on reversible operations (deleting a draft/row, archiving, clearing filters, resetting theme, batch tagging).
  - Apply the state change immediately and push an undoable toast via `useToast()` (`UiToastProvider`) with an explicit `撤销` / `Undo` action, a GPU `transform: scaleX()` countdown progress line that **pauses on pointer hover/focus**, and global `⌘Z / Ctrl+Z` keyboard rollback (ignoring native `<input>`, `<textarea>`, and `[contenteditable]` undo).
  - If the background request fails, automatically roll back to the snapshot, preserve the user's draft, and surface an inline retry or error toast.
- **When Confirmation Is Legitimate (High-Risk Irreversible Only)**: For genuinely irreversible destructive operations (dropping a production database, revoking a root key with immediate outage, permanent tenant deletion), use nearby localized `UiPopconfirm`, press-and-hold `holdDuration` (canceling cleanly on release/blur with keyboard parity), or `UiApprovalCard` for human-in-the-loop agent actions.
- **Escalation Ladder**: `UiTooltip` (optional micro-help) → `UiToastProvider` (non-blocking status + `⌘Z` undo) → `UiAlert` (persistent inline warning/recovery) → `UiPopconfirm` (localized irreversible confirm) → `UiDialog` (focused multi-field decision) → `UiDrawer` (contextual detail keeping list state).

## 2. Keyboard-First & Command-Driven (`键盘优先与指令化`)

- **Global Shortcut Ergonomics**:
  - `/` focuses the primary search bar or `UiSearchCommandBar` when focus is outside editable inputs.
  - `⌘K / Ctrl+K` opens `UiCommand` as a true **intent & action center**—executing theme switches, route jumps, filter presets, copy commands, or framework toggles directly on `Enter` with cyclic `ArrowUp` / `ArrowDown` navigation.
  - `⌘Z / Ctrl+Z` triggers the active undoable toast rollback when outside editable text fields.
  - `Escape` dismisses only the topmost active overlay (`Popover` → `Dialog` → `Drawer`) and restores focus to its trigger.
- **Visible `<kbd>` Affordances & IME Safety**: Render compact keycaps with `UiShortcutKey` (`1px` crisp border, optical monospace alignment). Guard all search, command, and AI inputs (`UiAiComposer`, `UiCommand`) against `isComposing` so Chinese/Japanese IME candidate selection on `Enter` never submits prematurely.

## 3. Equal Polish on Four Edge States (`边缘状态同等打磨`)

1. **Empty & Zero-Match State (`UiEmptyState`)**: Never render a blank box or raw *"No data"*. Provide calm geometric framing, specific cause (*no records yet* vs. *no filter match*), one-click typo correction or popular intent pills on zero search hits, and a single clear primary action (e.g., `清空筛选`).
2. **First-Load Skeleton (`UiSkeleton` / `UiAsyncState`)**: Match the exact geometry and height of the loaded content (`0` CLS layout jump). On background refresh, keep prior data visible with subtle `aria-busy` feedback instead of flashing back to skeletons.
3. **Error, Interrupted & Unknown Recovery (`UiAsyncState` / `UiAlert` / `UiTaskLifecycleBadge`)**: Retain all user-typed inputs and filter selections on failure; provide an in-place single-click `重试` action. When a stream (`@ai-design-system/stream` AG-UI / SSE) closes without `RUN_FINISHED` or `RUN_ERROR`, surface `unknown` / `interrupted` explicitly with a reconcile/resume action—never fake completion via timers.
4. **Extreme Content, Zero-Shift Hover & Animated Numbers (`390px`)**: Numbers and currency use `tabular-nums`; animated/rolling counters (`UiSlotCounter` / `UiRollingNumber`) default to left alignment (`justify-self: start`) and release stale ghost reserve widths after settling so toggling wide → narrow labels (e.g., *"累计 → 今日"*) never pins numbers to the right; hover cards and buttons must never shift vertically (`translateY(-px)`) or scale up (`hover-button-vertical-shift`—reserve subtle `scale(0.97)` strictly for `:active`); inline loading states swap action icons to a dedicated spinner (`<Loader2>`) with locked width (`.ui-lock-inline`) instead of rotating `<Play>`/`<Download>` icons; ban infinite pulsing on static alerts; keep custom Toast hosts above CraftUI overlays (`var(--ui-z-toast, 2400)` > `--ui-overlay-z: 2200`, guarded by `toast-below-overlay-z`); long CJK/German strings wrap safely without horizontal overflow.
5. **Runtime Token Reading for Canvas 2D & Custom SVG**: Any bespoke Canvas 2D / custom SVG graph (star maps, topology, custom gauges) must read live `--ui-*` tokens at draw time via `getComputedStyle()` and re-draw when `data-ui-mode` / theme changes—never hardcode dark-only or light-only hex fills/strokes (the sole exception is an explicit white quiet-zone around scannable QR codes). Never reference undefined `--ui-warn*` tokens; always use canonical `--ui-warning` / `--ui-warning-soft` / `--ui-warning-border` (`undefined-ui-warn-token`).

## 4. Motion Tokens, Four-Question Microinteractions & WebGL2 Boundaries

- **Timing & Curves**: Direct press `80–140ms`, hover `120–180ms`, tab/selection slide `160–220ms`, overlay entry `200–240ms` (`--ui-ease-out`), exit `120ms` (`--ui-ease-in`), shared indicator (`--ui-ease-spring`). Animate only compositor properties (`transform`, `opacity`, `color`, `background-color`, `border-color`); never `transition: all`.
- **Dashboard 6-Motion Standard & 3-Part Spec (`何时动 / 怎么动 / 停在哪`)**: Specify every chart/panel motion with (1) trigger (`首次打开` vs. `数据更新`), (2) element motion, and (3) rest anchor (`到值停住、保留标签、坐标轴不动` — never infinite loops):
  1. **Count Up (`数字滚动`)**: `UiRollingNumber` / `UiSlotCounter` rolls from `0` to target once on mount with locked unit & card geometry.
  2. **Bar Growth (`柱条生长`)**: `UiMetricBarChart` (`ui-chart-enter-grow-x` / `grow-y`) extends along a fixed axis and stops at exact values.
  3. **Line Reveal (`折线描画`)**: `UiTrendChart` / `UiLiveSpreadChart` (`ui-chart-enter-draw`) draws left-to-right and halts while preserving peaks and axes.
  4. **Donut Reveal (`环图展开`)**: `UiSplitArcChart` / `UiKineticRing` sweeps segments sequentially, keeping percentage labels visible and center total stationary.
  5. **Staggered Entrance (`面板错峰入场`)**: Wrap top-level dashboard groups in `.ui-stagger-in` (`01 指标 → 02 图表 → 03 明细`, subtle `translate` + fade via `--ui-enter` / `--ui-stagger-step`, auto-disabled under `prefers-reduced-motion` and `motion="none"`).
  6. **Data Transition (`数据更新平滑过渡`)**: Interpolate live updates from the previous value (`54万 → 60万`) and append new points instead of resetting to zero or re-triggering mount animations.
- **Four-Question Microinteraction State Machine (`docs/microinteractions-catalog.md`)**:
  1. **Trigger**: explicit gesture or real state delta.
  2. **In-flight**: `pending` / measured `0..100` progress with `aria-busy` and `prefers-reduced-motion` instant fallback.
  3. **Completion anchor**: real service receipt (`UiCopyButton` check, `UiActionFeedbackButton` success, `UiPaymentSeal`).
  4. **Interruption & recovery**: retarget rapid clicks without queueing; allow cancel on in-flight work and in-place `retry` on error.
- **WebGL2 Optics & Zero-GC Canvas (`@ai-design-system/effects`)**: Upload static HiDPI base textures once for optical lenses (`UiLiquidGlassDock`, `UiOrbitalMagnifier`, `UiSurface material="liquid"`) with Canvas 2D / CSS frosted fallbacks; pre-allocate typed arrays in `requestAnimationFrame`; auto-pause off-screen or hidden tabs via `observeActivity`, and release GPU resources on `destroy()`.
- **6 Tactile Craft Controls & 10 Kinetic `UiBottomNav` Modes (`kinetic.css`)**: Prefer native tactile controls (`UiSwitch`, `UiTabs variant="segment"`, `UiSlider`, `UiNumberInput`/`UiStepper`, `UiTagInput`, `UiInputOtp`) over bespoke wrappers; for mobile/compact docks use `UiBottomNav` with `kinetic.css` supporting 10 physical motion presets while gating hover/spring physics cleanly under `prefers-reduced-motion: reduce`.

## 5. External Product & Motion Reference Libraries → Native Craft UI Mapping

Never install duplicate runtimes (`motion` / `framer-motion`, `gsap`, `three`, `border-beam`, `thinking-orbs`) and never copy Commons-Clause or commercial Pro (`@uiarc-pro`, Aceternity Pro, Cult Pro, React Bits Pro) source. Query `design_find` / `npm run ui -- find` (or inspect `ui show --markdown` / `design://component/<framework>/<name>`) to compose directly with verified Vue 3 & React primitives:

| External Reference & License Boundary | Signature Mechanism | Native Craft UI Mapping |
| --- | --- | --- |
| **Arc UI** (`uiarc.dev` · `kuratlielia/uiarc`, 125 free MIT + 145 commercial Arc Pro — never copy/reconstruct Pro source) | Tactile `0.97` spring press, `@media (hover: hover)` gating, `aria-busy` focus retention, undo toast, hold-to-confirm, expanding search, `/llms.txt` & per-component Markdown specs | `UiButton` (`holdDuration`), `UiActionFeedbackButton`, `UiCopyButton`, `UiToastProvider` (`undo` + `⌘Z`), `UiPopconfirm`, `UiTabs`, `UiSwitch`, `UiExpandableSearch`, `UiShortcutKey`, `UiDataTable`, `UiSettingsSection` + `llms.txt` / `ui show --markdown` |
| **Animate UI** (MIT + Commons Clause) | Shared sliding highlight pills, state-icon morphing, disclosures | `UiTabs` (`trackDualSpringIndicator`), `UiRadioGroup` (`variant="segment"`), `UiBottomNav`, `UiCopyButton`, `UiActionFeedbackButton`, `UiBookmarkToggle`, `UiNotificationBell`, `UiAppearancePicker`, `UiAccordion` |
| **React Bits** (MIT + Commons Clause + Pro) | Text reveal/scramble, spotlight/tilt, counters, dither/aurora shaders | `UiTaglineReveal`, `UiSlotCounter`, `UiMagneticField`, `UiRippleSurface`, `UiBackdrop`, `UiDitherCanvas`; Vue also `UiTextScramble`, `UiTextReveal`, `UiWordSwitch`, `UiNumberTicker`, `UiSpotlight`, `UiMotionSurface` |
| **Motion Primitives** (MIT core + Pro) | Morphing popovers, progressive blur, expandable search, view transitions | `UiMorphPopover`, `UiProgressiveBlur`, `.ui-scroll-fade-bar`, `UiExpandableSearch`, `UiCanvasToolbar`, `startSafeViewTransition`; Vue also `UiMotionSurface`, `UiTransition` |
| **Cult UI** (MIT registry + Pro) | Dynamic Island expansion, floating dock, elastic sliders, compare | `UiDynamicIsland`, `UiStatusIsland`, `UiLiquidGlassDock`, `UiElasticSlider`, `UiSlideToConfirm`, `UiDualCompare`, `UiImageCompareSlider`; Vue also `UiFoldedNote` |
| **Aceternity UI** (free snippets + Pro) | Bento grids, depth focus cards, border beams, hero backdrops | `UiBentoGrid`, `UiFocusCards`, `UiGlowBorder`, `UiOpticalCommandBar`, `UiBackdrop`, `UiSignalOrbit`, `UiTimeline`; Vue also `UiSpotlight`, `UiMarquee` |
| **Libraries.dev** (MIT index) | `border-beam`, `thinking-orbs`, voice waves, `liquid-metal`, magnet tracking | `UiGlowBorder`, `UiOpticalCommandBar`, `UiPresenceOrb`, `UiThinkingBlock`, `UiVoiceWaveBar`, `UiVoiceCallBar`, `UiWaveLoader`, `UiLiquidMorphButton`, `UiLiquidActionButton`, `UiSurface` (`material="liquid"`), `UiMagneticField` |

- **Two-Zone Motion Restraint**: Keep routine admin/settings/workbench screens strictly on `<=200ms` GPU micro-feedback; cap brand hero/showcase pages at **one focal shader/effect per section** with mandatory off-screen pause and `prefers-reduced-motion` static fallback.
