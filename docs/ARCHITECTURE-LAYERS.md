# Craft UI & Ecosystem Layered Architecture (`L0–L4`)

Single source of truth for layer boundaries across `ohlao/CraftUI` and all downstream apps (`ohlao-sub2api`, `ohlao-ops`, `ohlao-assistant`, `nisoo`, `tomodesk`).

## Dependency Direction (Strictly Acyclic)

```text
L0  @ai-design-system/tokens       DTCG tokens, appearance presets, desktop-shell tokens (0 internal deps)
L1  @ai-design-system/stream       SSE/Markdown stream protocol (0 internal deps)
    @ai-design-system/effects      Pure optical/spring/chart/layout engines (L0 only)
    @ai-design-system/styles       CSS slices compiled from `packages/styles/src/{primitives,languages,*}.css`:
      ├── primitives.css           Everyday controls (`src/primitives/*.css`), theme foundation, scrollbars, appearance picker
      ├── domain.css               Workbench, MaaS, governance, billing, ops, media, charts, app-shell
      ├── micro.css                Micro-interactions & liquid glass optics
      ├── core.css                 Backward-compatible union of primitives + domain + micro
      ├── languages/<design>.css   Single visual language slices (12 themes, built from `src/languages/*.css`)
      └── kinetic.css / desktop-shell.css / ai.css / effects.css / studio.css
L2  @ai-design-system/{ui,react}   Framework adapters with clean layered entrypoints:
      ├── ./primitives             Core everyday primitives (never imports vertical domain folders)
      ├── ./domain                 Vertical domain blocks (workbench/maas/governance/billing/ops/media)
      ├── ./charts                 Precision, editorial & kinetic charts
      ├── ./kinetic                Kinetic cards & micro-motion primitives
      ├── ./core                   Backward-compatible facade (primitives + domain + charts + kinetic)
      └── ./ai | ./effects | ./studio
L3  Downstream Theme Adapters      Thin repo-local theme/layout CSS modules ONLY (split by concern; root entry is a manifest)
L4  Downstream Feature Views       Business pages consuming L2 + L3 without duplicating design-system primitives
```

## Mechanical Enforcement

- `npm run check:layers` (`scripts/check-layers.mjs`) + `tests/architecture-layers.test.mjs`: blocks upward imports, verifies `primitives` never pulls vertical domain blocks, verifies CSS slice disjointness, and asserts React/Vue subpath partition parity.
- Downstream CSS layer gates (`ohlao-ops/scripts/check-css-layers.mjs`, `ohlao-sub2api/frontend/src/ui/pearl/__tests__/appearance.spec.ts`, `nisoo/go/webui/tests/css-layers-architecture.test.mjs`) enforce manifest-only top CSS files and isolated theme/surface/component layers.
