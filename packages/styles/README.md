# @ai-design-system/styles

The single component-style owner for both Vue 3 and React 18/19 adapters, compiled from modular source files under `src/` into disjoint layers:

- **Core slices** (`primitives.css` / `domain.css` / `micro.css`, plus backward-compatible union `core.css` & `components.css`): everyday primitives, forms, choice controls, navigation (including `UiTabs` `line` / `segment` / `folder`), overlays, tables, app shell & 5 desktop sidebar morphologies, workbench/vertical domain blocks, charts, and micro-interactions / liquid glass optics.
- **Visual languages** (`languages.css` & 12 standalone `languages/<design>.css` slices): `base`, `ios`, `glass`, `material`, `geist`, `carbon`, `atelier`, `astryx`, `brutal`, `nexus`, `bento`, `obsidian`.
- **Opt-in domain/specialty packs**: `effects.css` (expressive motion & WebGL2 optical stages), `ai.css` (AI composer, tool activity, critique & SSE task logs), `kinetic.css` (kinetic cards & bottom-nav engines), `desktop-shell.css` (frameless desktop window shell), and `studio.css` (original studio diorama/avatar).
- **Tailwind CSS v3/v4 integration**: `layered.css` (wraps layers cleanly below `@layer utilities` with top-level `@property` rules) and `tailwind-bridge.css` (binds `--radius-*` and unified control geometry directly to `--ui-*`).

Token values remain in `@ai-design-system/tokens`; this package re-exports `tokens.css` and never bundles JS frameworks, demo cases, or fonts. Import `@ai-design-system/styles/style.css` once for all layers, or load only the slices your app uses. Portals inherit a `.ui-theme` scope from `UiTheme` or global `html.ui-theme`.
