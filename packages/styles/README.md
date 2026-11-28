# Shared web CSS

The single component-style owner for the Vue and React adapters, organized into five clean layers:

- `core.css`: primitives, forms, choice controls, navigation, overlays, tables, pagination, and settings groups (`components.css` kept as a compatibility alias).
- `languages.css`: 13 visual languages (including Astryx-inspired `astryx`), page layout skeletons, and composition tokens.
- `effects.css`: expressive motion, motion surfaces, backdrops, auth console recipe, and showcase patterns.
- `ai.css`: in-page AI composer, suggestions, tool activity, and SSE task log shells.
- `studio.css`: original studio space, avatar, and workbench styles.

Token values remain in `@ai-design-system/tokens`; this package does not import any JS framework, demo cases, or fonts. Import `@ai-design-system/styles/style.css` once for all layers, or import only the layers your app uses. Portals must inherit a `.ui-theme` scope and its data attributes.
