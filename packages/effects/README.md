# @ai-design-system/effects

Framework-agnostic geometry, chart math, optical lensing, spring physics, and visual runtime shared identically by `@ai-design-system/ui` (Vue 3) and `@ai-design-system/react` (React 18/19).

- **SSR-safe pure math (`chart-primitives.js`, `kinetic.js`, `interaction.js`, `qr.js`, `ux-primitives.js`)**: `computeSplitArcLayout`, `computeCalendarMonthGrid`, `computeSpreadRibbonLayout`, `computeKineticRingLayout`, `computeBulletLayout`, `computeProportionLayout`, `computeTrendChartLayout`, `describeArcPath`, offline ISO/IEC 18004 `encodeQrMatrix`, safe-triangle hover intent, gesture disambiguators, and forgiving input/fuzzy-search helpers.
- **Optical & WebGL2 runtime (`optical.js`, `shaders.js`, `particle-shapes.js`, `high-craft.js`)**: Isotropic `1.36×` convex `buildLiquidLensMaps` SVG displacement lensing, pointer specular glow (`mountOpticalPointerGlow`), four-plane `grid` tunnel, five-shape `particle-field` morphing (16,000 points desktop / 5,000 narrow viewports), Bayer dither shader, and spring press physics.
- **Lifecycle discipline**: Browser mount helpers run only client-side; `destroy()` disposes canvases, observers, listeners, and GPU resources. Hidden, offscreen, paused, or `prefers-reduced-motion` views pause scheduling automatically and degrade cleanly to CSS.

Styles live in `@ai-design-system/styles`. Provenance and notices: `docs/design-absorption.md` and `THIRD_PARTY_NOTICES.md`.
