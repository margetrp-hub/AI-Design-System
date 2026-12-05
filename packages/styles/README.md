# Shared web CSS

The single component-style owner for the Vue and React adapters, organized into five clean layers:

- `core.css`: primitives, forms, choice controls, navigation, overlays (`UiTooltip` / `UiPopover` / `UiPopconfirm` / `UiDialog` / `UiDrawer`), tables, pagination, concentric geometry helpers (`.ui-concentric`, `.ui-panel-inset`, `.ui-media-row`), i18n wrapping buttons (`[data-block="true"]`, `[data-hold="true"]`), and settings groups (`components.css` kept as a compatibility alias).
- `languages.css`: 6 Tier-1 visual languages (`base`, `glass`, `geist`, `carbon`, `atelier`, `astryx`), page layout skeletons, and composition tokens.
- `effects.css`: expressive motion, motion surfaces, backdrops, auth console recipe, and showcase patterns.
- `ai.css`: in-page AI composer, suggestions, tool activity, and SSE task log shells.
- `studio.css`: original studio space, avatar, and workbench styles.

Token values remain in `@ai-design-system/tokens`; this package also re-exports `tokens.css` and provides `layered.css` (wrapping `tokens.css` in `@layer base` plus `core.css` and `languages.css` in `@layer components` so Tailwind CSS v4 utilities stay higher priority). It does not import any JS framework, demo cases, or fonts. Import `@ai-design-system/styles/style.css` once for all layers, or import only the layers your app uses. Portals inherit a `.ui-theme` scope from `UiTheme` or global `html.ui-theme`.
