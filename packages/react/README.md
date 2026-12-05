# @ai-design-system/react 1.11.0

**208** owned React production components (zero extra runtime dependencies beyond `@radix-ui/react-slot`) organized into three subpath entries (`@ai-design-system/react/core`, `/ai`, `/effects`, plus the root barrel `.`):

- **core (`@ai-design-system/react/core`)**: `UiTheme`, `UiAppearancePicker`, `themeAttributes`, `useUiThemeAttributes`, `useUiPortalThemeProps`, all form/table/navigation/overlay/workbench/MaaS/data-platform/governance/billing/ops/media/marketing primitives, `UiPageHeader` (sticky, `24px` frosted glass, scroll collapse, smart auto-hide, background tint contrast & `windowDrag`), `UiExpandableSearch` (`0.3s` icon-to-input pill expansion), `UiFocusCards` (asymmetric priority grid on desktop + single-column mobile stack), and `UiTabs` (dual-spring indicator & horizontal edge fade).
- **effects (`@ai-design-system/react/effects`)**: `UiBackdrop`, `UiAuthCharacters`, `UiGlowBorder`, `UiAuthLayout`, `UiSignalOrbit`, `UiCommandDock`, `UiTerminal`, `UiTimeline`, `UiLiquidGlassDock`, `UiOpticalCommandBar`, `UiMagneticVernier`, `UiOrbitalMagnifier`, `UiLiquidMorphButton`, `UiGyroResonator`, `UiDitherCanvas`, `UiProgressiveBlur`, `UiMorphPopover`, `UiSlotCounter`, `UiRotaryDial`, `UiTaglineReveal`.
- **ai (`@ai-design-system/react/ai`)**: `UiAiComposer`, `UiAiSuggestion`, `UiToolActivity`, `UiTaskLog`, `UiAgentShell`, `UiChatMessage`, `UiThinkingBlock`, `UiApprovalCard`, `UiCitationList`, `UiCodeBlock`, `UiSlashCommandMenu`, `UiAgentPlanBar`, `UiMessageFeedback`, `UiPromptCompare`, `UiPromptVersionList`, `UiEvalScoreCard`, `UiMemoryItemCard`, `UiWorkflowNodeCard`, `UiKnowledgeChunkCard`, `UiToolSchemaPreview`, `UiVoiceWaveBar`, `UiContextMeter`, `UiAgentQueue`, `UiAgentHandoffCard`.

Query exact props and boundaries with `npm run ui -- show --framework react UiDataTable` or `npm run ui -- list --framework react --layer core`.

## Styles & Cross-Platform Support

Import layered CSS (`@ai-design-system/react/core.css`, `languages.css`, `effects.css`, `ai.css`), `@ai-design-system/react/style.css`, or Tailwind CSS v4 entry `@ai-design-system/react/layered.css`. Shares `@ai-design-system/styles`, `@ai-design-system/tokens`, `@ai-design-system/effects`, and `@ai-design-system/stream` with Vue:

- **Desktop (WebView2 / Electron / Tauri)**: `.ui-window-drag` / `.ui-window-no-drag`, `UiPageHeader` `windowDrag`, `enableAutoHideScrollbars()` (850ms idle hide + thumb hover reveal), and `withThemeTransition()` flicker-free dark/light toggles.
- **Mobile Web / Responsive**: `.ui-viewport-dvh` (`100dvh`), `.ui-safe-top` / `.ui-safe-bottom` / `.ui-safe-x`, `44px` coarse-pointer touch targets, `UiMobileSheet`, `UiBottomNav`, and hover-free stacked `UiFocusCards`.
- **Vue-only**: `UiLayout`, liquid-refraction `UiLens`, and original studio components (`UiStudio*`).

Sources and notices: `docs/design-absorption.md` and `@ai-design-system/styles/THIRD_PARTY_NOTICES.md`.
