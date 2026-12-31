# @ai-design-system/ui (`26.1231.1`)

**306** verified Vue 3 production components organized into layered subpath entries (`@ai-design-system/ui/primitives`, `/domain`, `/charts`, `/kinetic`, `/ai`, `/effects`, `/studio`, plus backward-compatible `/core` and root `.`):

- **primitives (`@ai-design-system/ui/primitives`)**: Tier 1 everyday primitives — `UiTheme`, `UiAppearancePicker`, `UiAppShell`, `UiSidebarNav`, `UiLayout`, `UiPageHeader`, `UiExpandableSearch`, `UiTabs` (`line` / `segment` / `folder`), `UiDataTable`, forms, overlays, and feedback controls.
- **domain (`@ai-design-system/ui/domain`)**: Workbench (`UiCalendarMonth` grid & compact `schedule` dot/legend mode, `UiKanbanBoard`, `UiSplitInspector`), MaaS, data-platform, governance, billing, ops, media, and marketing blocks.
- **charts (`@ai-design-system/ui/charts`) & kinetic (`@ai-design-system/ui/kinetic`)**: Precision/editorial data visualizations (`UiSplitArcChart`, `UiSparkAreaChart`, `UiLiveSpreadChart`, `UiKineticRing`, `UiBulletBar`, `UiProportionBar`, `UiTrendChart`, plus 8 analytical charts) and kinetic micro-motion primitives (`UiBottomNav`, `UiBackToTop`, `UiFocusCards`).
- **effects (`@ai-design-system/ui/effects`)**: Optical & shader primitives (`UiBackdrop`, `UiGlowBorder`, `UiLiquidGlassDock`, `UiOpticalCommandBar`, `UiMagneticVernier`, `UiOrbitalMagnifier`, `UiLiquidMorphButton`, `UiDitherCanvas`, `UiProgressiveBlur`, `UiRotaryDial`, `UiTaglineReveal`).
- **ai (`@ai-design-system/ui/ai`)**: Agent workspace primitives (`UiAgentShell`, `UiChatMessage`, `UiAiComposer`, `UiThinkingBlock`, `UiApprovalCard`, `UiCritiqueCard`, `UiCitationList`, `UiCodeBlock`, `UiSlashCommandMenu`, `UiAgentPlanBar`, `UiTaskLog`).
- **studio (`@ai-design-system/ui/studio`)**: Interactive token, contrast, code-export, and playground inspection tools (`UiStudio*`).

Query exact props and boundaries with `npm run ui -- show --framework vue UiDataTable` or `npm run ui -- list --framework vue --layer core`.

## Styles & Cross-Platform Support

Import modular CSS slices (`@ai-design-system/styles/tokens.css`, `primitives.css`, optional `domain.css` / `micro.css`, single-language `languages/<design>.css`, and opt-in `effects.css` / `ai.css` / `kinetic.css` / `desktop-shell.css` / `studio.css`), backward-compatible `@ai-design-system/ui/core.css`, full `style.css`, or Tailwind CSS v4 entry `@ai-design-system/ui/layered.css`. Shares `@ai-design-system/styles`, `@ai-design-system/tokens` (including W3C DTCG `dtcg.tokens.json`), `@ai-design-system/effects`, and `@ai-design-system/stream` with `@ai-design-system/react`.

Sources and notices: `docs/design-absorption.md` and `THIRD_PARTY_NOTICES.md`.
