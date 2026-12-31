# @ai-design-system/react (`26.1231.1`)

**296** verified React 18/19 production components (sole external runtime dependency: `@radix-ui/react-slot`) organized into layered subpath entries (`@ai-design-system/react/primitives`, `/domain`, `/charts`, `/kinetic`, `/ai`, `/effects`, plus backward-compatible `/core` and root `.`):

- **primitives (`@ai-design-system/react/primitives`)**: Tier 1 everyday primitives — `UiTheme`, `UiAppearancePicker`, `UiAppShell`, `UiSidebarNav`, `themeAttributes`, `useUiThemeAttributes`, `useUiPortalThemeProps`, `UiPageHeader`, `UiExpandableSearch`, `UiTabs` (`line` / `segment` / `folder`), `UiDataTable`, forms, overlays, and feedback controls.
- **domain (`@ai-design-system/react/domain`)**: Workbench (`UiCalendarMonth` grid & compact `schedule` dot/legend mode, `UiKanbanBoard`, `UiSplitInspector`), MaaS, data-platform, governance, billing, ops, media, and marketing blocks.
- **charts (`@ai-design-system/react/charts`) & kinetic (`@ai-design-system/react/kinetic`)**: Precision/editorial data visualizations (`UiSplitArcChart`, `UiSparkAreaChart`, `UiLiveSpreadChart`, `UiKineticRing`, `UiBulletBar`, `UiProportionBar`, `UiTrendChart`, plus 8 analytical charts) and kinetic micro-motion primitives (`UiBottomNav`, `UiBackToTop`, `UiFocusCards`).
- **effects (`@ai-design-system/react/effects`)**: Optical & shader primitives (`UiBackdrop`, `UiAuthCharacters`, `UiGlowBorder`, `UiAuthLayout`, `UiSignalOrbit`, `UiCommandDock`, `UiTerminal`, `UiTimeline`, `UiLiquidGlassDock`, `UiOpticalCommandBar`, `UiMagneticVernier`, `UiOrbitalMagnifier`, `UiLiquidMorphButton`, `UiGyroResonator`, `UiDitherCanvas`, `UiProgressiveBlur`, `UiMorphPopover`, `UiSlotCounter`, `UiRotaryDial`, `UiTaglineReveal`).
- **ai (`@ai-design-system/react/ai`)**: Agent workspace primitives (`UiAiComposer`, `UiAiSuggestion`, `UiToolActivity`, `UiTaskLog`, `UiAgentShell`, `UiChatMessage`, `UiThinkingBlock`, `UiApprovalCard`, `UiCritiqueCard`, `UiCitationList`, `UiCodeBlock`, `UiSlashCommandMenu`, `UiAgentPlanBar`, `UiMessageFeedback`, `UiPromptCompare`, `UiPromptVersionList`, `UiEvalScoreCard`, `UiMemoryItemCard`, `UiWorkflowNodeCard`, `UiKnowledgeChunkCard`, `UiToolSchemaPreview`, `UiVoiceWaveBar`, `UiContextMeter`, `UiAgentQueue`, `UiAgentHandoffCard`).

Query exact props and boundaries with `npm run ui -- show --framework react UiDataTable` or `npm run ui -- list --framework react --layer core`.

## Styles & Cross-Platform Support

Import modular CSS slices (`@ai-design-system/styles/tokens.css`, `primitives.css`, optional `domain.css` / `micro.css`, single-language `languages/<design>.css`, and opt-in `effects.css` / `ai.css` / `kinetic.css` / `desktop-shell.css`), backward-compatible `@ai-design-system/react/core.css`, full `style.css`, or Tailwind CSS v4 entry `@ai-design-system/react/layered.css`. Shares `@ai-design-system/styles`, `@ai-design-system/tokens`, `@ai-design-system/effects`, and `@ai-design-system/stream` with Vue:

- **Desktop (WebView2 / Electron / Tauri)**: `.ui-window-drag` / `.ui-window-no-drag`, `UiPageHeader` `windowDrag`, `enableAutoHideScrollbars()` (850ms idle hide + thumb hover reveal), and `withThemeTransition()` flicker-free dark/light toggles.
- **Mobile Web / Responsive**: `.ui-viewport-dvh` (`100dvh`), `.ui-safe-top` / `.ui-safe-bottom` / `.ui-safe-x`, `44px` coarse-pointer touch targets, `UiMobileSheet`, `UiBottomNav`, and hover-free stacked `UiFocusCards`.
- **Vue-only**: liquid-refraction `UiLens` and original studio components (`UiStudio*`).

Sources and notices: `docs/design-absorption.md` and `@ai-design-system/styles/THIRD_PARTY_NOTICES.md`.
