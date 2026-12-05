# @ai-design-system/ui 1.11.1

**225** owned Vue 3 production components organized into four subpath entries (`@ai-design-system/ui/core`, `/ai`, `/effects`, `/studio`, plus the root barrel `.`):

- **core (`@ai-design-system/ui/core`)**: `UiTheme`, `UiAppearancePicker`, `UiLayout`, `UiPageHeader`, `UiExpandableSearch`, `UiFocusCards`, `UiTabs`, `UiDataTable`, and full form, navigation, overlay, workbench, MaaS, data-platform, governance, billing, ops, media, and marketing primitives.
- **effects (`@ai-design-system/ui/effects`)**: Motion & shader primitives including `UiBackdrop`, `UiGlowBorder`, `UiLiquidGlassDock`, `UiOpticalCommandBar`, `UiMagneticVernier`, `UiOrbitalMagnifier`, `UiLiquidMorphButton`, `UiGyroResonator`, `UiDitherCanvas`, `UiProgressiveBlur`, `UiMorphPopover`, `UiSlotCounter`, `UiRotaryDial`, and `UiTaglineReveal`.
- **ai (`@ai-design-system/ui/ai`)**: Agent workspace primitives including `UiAgentShell`, `UiChatMessage`, `UiAiComposer`, `UiThinkingBlock`, `UiApprovalCard`, `UiCitationList`, `UiCodeBlock`, `UiSlashCommandMenu`, `UiAgentPlanBar`, and evaluation/memory/workflow cards.
- **studio (`@ai-design-system/ui/studio`)**: Interactive token, contrast, code-export, and playground inspection tools (`UiStudio*`).

Query exact props and boundaries with `npm run ui -- show --framework vue UiDataTable` or `npm run ui -- list --framework vue --layer effects`.

## Styles & Cross-Platform Support

Import layered CSS (`@ai-design-system/ui/core.css`, `languages.css`, `effects.css`, `ai.css`, `studio.css`), `@ai-design-system/ui/style.css`, or Tailwind CSS v4 entry `@ai-design-system/ui/layered.css`. Shares `@ai-design-system/styles`, `@ai-design-system/tokens` (including W3C DTCG `dtcg.tokens.json`), `@ai-design-system/effects`, and `@ai-design-system/stream` with `@ai-design-system/react`.

Sources and notices: `docs/design-absorption.md` and `THIRD_PARTY_NOTICES.md`.
