# React adapter 0.8.0

38 owned components organized into three subpath entries (`@ai-design-system/react/core`, `/ai`, `/effects`, plus the full root barrel `.`):

- **core (`@ai-design-system/react/core`)**: `UiTheme`, `themeAttributes`, `useUiThemeAttributes`, `UiButton`, `UiSurface`, `UiBadge`, `UiPanel`, `UiAlert`, `UiEmptyState`, `UiMetadataList`, `UiField`, `UiInput`, `UiTextarea`, `UiNumberInput`, `UiSelect`, `UiCheckbox`, `UiSwitch`, `UiRadioGroup`, `UiSettingsSection`, `UiTabs`, `UiDialog`, `UiDrawer`, `UiTooltip`, `UiPopover`, `UiPopconfirm`, `UiTable`, `UiPagination`, `UiDataTable`.
- **effects (`@ai-design-system/react/effects`)**: `UiBackdrop`, `UiAuthCharacters`, `UiGlowBorder`, `UiAuthLayout`, `UiSignalOrbit`, `UiCommandDock`, `UiTerminal`, `UiTimeline`.
- **ai (`@ai-design-system/react/ai`)**: `UiAiComposer`, `UiAiSuggestion`, `UiToolActivity`, `UiTaskLog`.

Query exact props and boundaries with `npm run ui -- show --framework react UiDataTable` or `npm run ui -- list --framework react --layer core`.

Import layered CSS (`@ai-design-system/react/core.css`, `languages.css`, `effects.css`, `ai.css`) or `@ai-design-system/react/style.css` once. It shares `@ai-design-system/styles`, `@ai-design-system/tokens`, and `@ai-design-system/effects` with Vue. Optional SSE framing/session helpers live in `@ai-design-system/stream`. The adapter does not bundle Vue or fonts; install only the `@fontsource/*` fonts your host uses.

`UiButton`, `UiInput`, `UiTextarea`, `UiSelect`, `UiSurface`, and `UiTable` forward refs and native attributes. `UiButton` supports `loading`, `block` multi-line wrapping, and cancellable `holdDuration` / `onHoldConfirm`. `UiInput` / `UiTextarea` accept optional `label` / `hint` / `error` / `onValueChange` while staying compatible with bare controlled inputs. `UiDialog`, `UiDrawer`, `UiTooltip`, `UiPopover`, and `UiPopconfirm` portal into `document.body` and automatically propagate `.ui-theme` attributes via `useUiThemeAttributes()`. `UiAiComposer` uses `value/onValueChange`; `UiTaskLog` uses optional `onCancel/onResume/onPause/onRetry` callbacks; `UiBackdrop` retries via `retryKey`.

`UiLayout`, liquid-refraction `UiLens`, and original studio components (`UiStudio*`) remain Vue-only. Next.js SSR/hydration and native environments still require real target verification.

Sources and notices: `docs/design-absorption.md` and `@ai-design-system/styles/THIRD_PARTY_NOTICES.md`.
