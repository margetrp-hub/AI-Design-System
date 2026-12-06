# Visual language and composition

The six independent decisions are layout, language, palette, type, material and motion. A language coordinates navigation, geometry, typography hierarchy, surfaces and feedback. Compare the same content and palette across directions: changing only accent or radius is not a new language.

| Direction | Distinguishing relationships | Useful contexts |
| --- | --- | --- |
| 静序 / base | Quiet boundaries, continuous working surfaces, concise navigation | Admin, forms, everyday tools |
| 硬线 / brutalist | Heavy rules, offset solid shadows, assertive geometry | Independent brand, experimental products |
| 工造 / industrial | Square segmentation, instrument labels, dense aligned readings | Technical editors, monitoring |
| 流璃 / glass | Visible backdrop, floating controls, thin rims, edge refraction | Rich-background entry, media navigation |
| 书页 / editorial | Reading measure, serif hierarchy, open rhythm | Wiki, publishing, long content |
| 云塑 / soft | Rounded volumes, contact shadows, inset controls | Personal tools, light creation |
| 光域 / kinetic | Light fields, precise frames, explicit relationships | AI tools, resource visualization |
| 墨界 / geist | Fine grids, exact spacing, restrained developer typography | Developer tools |
| 格构 / carbon | Squared sections, functional header, underlined fields | Dense operational systems |
| 声场 / spectrum | Strong titles, separate panels, rounded action groups | Media and content |
| 织光 / atelier | Large type, gentle color fields, lightweight panels | Brand/product introduction |
| 彩阶 / material | Tonal containers, shaped groups, stateful feedback | Consumer and collaboration apps |
| 素构 / astryx | Neutral inset canvas, solid work surfaces, strong plain type, pill actions and compact selected segments | Team configuration, checkout and readable tool interfaces |
| 栖间 / original scene | Warm space, original geometric companions, selectable stations | Playful studio/agent overview, not dense tables |

The first thirteen are theme recipes. 栖间 is a separately composed scene in the Vue package, not another global CSS theme. Brand-inspired names describe independent implementations, not official kits. 素构 draws on Astryx Neutral's surface and shape relationships; its palette remains independent, and it does not install Astryx or StyleX.

Choose a skeleton by task: sidebar/topbar for navigation; master-detail for review; workbench/studio for resource + task + properties; editorial for reading; bento/showcase for uneven emphasis; settings for grouped decisions; split/focused for short entry flows; conversation for independent messages and composer; board for stage work; command-center for relationships. Current skeleton implementations are Vue-specific.

Color has different roles: neutral surfaces, brand/action, semantic result/risk, category/identity. Follow the **60/30/10** balance (60–80% neutral surfaces, 10–20% text contrast hierarchy, 5–10% purposeful accents) and keep **at most 2 colors per component**. Never drift token roles: CTA accents stay on actions/focus rather than flooding large card fills, syntax colors stay in code blocks, and left accent stripes only communicate status, priority, or active selection—never generic decoration. Keep success/error meanings stable across palettes.

### Anti-AI-Slop & Reference Lock Gate
- **No default indigo/violet (`#6366f1` / `#8b5cf6`)** unless the brand explicitly mandates it; **light mode is default** unless dark is requested.
- **No cards everywhere**: non-interactive sections use columns, dividers, or spacing rather than wrapping every block in bordered boxes.
- **No autopilot calm editorial**: avoid defaulting unrelated dashboards or dev tools to warm ivory + italic serif word-swaps + muted earth tones without research justification.
- **No emoji as UI icons**: use Lucide icons or clean vector primitives inside fixed `16/24/32/40px` containers.
- **No reference averaging or fake media**: preserve one dominant visual language instead of softening dark/sharp systems into a safe cream middle; when media is unavailable, use `.ui-media-slot` with an honest aspect ratio and art-direction caption rather than CSS blob fakes.
- **Landing 4-layer composition**: lock global tokens (`DESIGN.md` / `ui brief`) → hero backdrop (`UiBackdrop` `fluid` / `fluted-glass` / `particle-field` with reduced-motion fallback) → conversion section (`UiCtaBand`) → semantic footer (`UiSiteFooter`).

Check foreground/background pairs in real controls and both modes (using `:focus-visible` rather than stripping focus outlines, and applying `.ui-text-balance` / `.ui-text-pretty` at `65ch`). A good-looking swatch is not proof of readable text, selected state or input boundaries. Dark mode changes role-specific foregrounds, borders and surfaces together. In data-heavy work, make the principal value larger, keep units/time ranges nearby and give charts a consistent series identity; leave supporting information quieter. Effect-library previews demonstrate an option, not its license, performance or suitability for a dense app.

Use a shared inset and stronger gaps between groups than within them. Follow four structural geometry checks: fixed icon/avatar container steps (`16px` / `24px` / `32px` / `40px` via `--ui-icon-sm/md/lg/xl`), `4px`/`8px` spacing multiples, concentric nested radii (`max(0px, outerRadius - padding)` via `--ui-inner-radius` / `.ui-concentric` + `.ui-panel-inset`), and a shared left alignment line where inline icons align to the vertical center of the first text line (`.ui-media-row`). For rich surface depth, keep a three-layer separation—diffuse/base field + translucent or solid panel surface + crisp `1px` border frame—instead of mixing mismatched corner radii. Run a three-step color check: assign roles first, verify pairs on actual buttons/inputs/alerts in both light and dark modes, and confirm state meanings stay unmistakable.

Tables compare records on a continuous surface; unequal importance does not need equal metric cards. Plan the narrow-screen reading order and scroll owner. Avoid stranded toolbar buttons, chopped sidebar backgrounds and artificial equal heights with empty filler.

Available type choices include system, Geist, Noto Sans/Serif SC, IBM Plex Mono, Manrope, Space Grotesk, Fraunces and LXGW WenKai. `noto-serif` and `wenkai` automatically calibrate heading letter-spacing to avoid cramped CJK glyphs inside tight Latin languages, while `.ui-theme` progressively enables `text-autospace: normal` (explicitly disabled via `no-autospace` on `code`, `pre`, `kbd`, `samp`, `input`, `textarea`, `.ui-code`, and `.ui-tabular-nums`). Surface `decoration` offers `none`, `gradient`, `fluted`, `grid`, and three zero-repaint static textures (`paper`, `brushed`, `halftone`), `palette` includes `mineral` (Morandi slate-teal) and `vermilion` (warm paper + vermilion ink) alongside the core and extended sets, while `buttonFeel` adds `stamp` solid-offset press feedback alongside `standard`, `tactile`, and `flat`. Confirm the actual font is loaded, preserve CJK fallback, use tabular numbers for changing counts, and distinguish text scaling from density. Production imports only chosen families/weights and retains font licenses.

For CSS size control and Baseline 2026 hygiene: the design system converges on **6 Tier-1 production visual languages** (`base`, `glass`, `geist`, `carbon`, `atelier`, `astryx` — each shipping a standalone `@ai-design-system/styles/languages/<name>.css` stylesheet); `skins` remain compatibility aliases only. Pair charts with `getChartPalette(theme)` from `@ai-design-system/tokens` so series/grid/tooltip colors stay theme-safe in both light and dark modes, and use `overscroll-behavior: contain` + `prefers-reduced-motion` fallbacks across interactive shells.

Glass must reveal an actual backdrop. Test transparent center, edge highlights and readable text at different transparency settings; a white card with blur is not clear glass. Keep long reading surfaces sufficiently stable. CSS/SVG refraction is a browser-dependent approximation, not native Apple optics. Verify fallback and reduced transparency rather than claiming universal support.

### Pixel-Level Visual Grammar, Liquid Glass Discipline & Multi-Viewport Adaptation

- **8 pixel-level tokens**: combine 2–3 choices per screen rather than overloading everything: high typographic scale ratio (`.ui-display-metric`, ~3.8× over body), generous negative space (`.ui-breath-stack` / `.ui-breath-pad`), borderless tonal blocks (`.ui-surface-block` instead of nested bordered boxes), restrained color palette (90%+ neutral + single semantic accent), tabular digits (`tabular-nums`), optical offsets (`.ui-optical-play` `+2px`, `.ui-optical-icon` `-1.5px`), width-locked state labels (`.ui-lock-inline` preventing zero-jitter reflow), and `<=200ms var(--ui-ease-out)` transitions (avoid mechanical `linear` UI easing).
- **Liquid glass discipline (Glisse)**: pair `material="liquid"` (`buildLiquidLensDataUrl` convex arc bevel + dual-specular `.ui-lens::after` rim) and optional `interactive` rubber-band press (`attachLiquidPress` + `stepAnalyticSpring`) strictly on floating toolbars, pills, and navigation overlays; never stack liquid refraction over dense tables, long reading surfaces, or low-contrast backgrounds. Use `.ui-scroll-fade-bar` on scrolling lists where crisp top/bottom fade separation is needed.
- **Multi-viewport adaptation**: use `BREAKPOINTS` (`xs` 360px through `2xl` 1536px), `CONTAINERS`, `resolveViewportProfile(width)` (or MCP `design_tokens` with `viewportWidth`), and `@container ui-adaptive` primitives (`.ui-adaptive-container`, `.ui-adaptive-grid`, `.ui-adaptive-split`, `.ui-adaptive-bar`) so shells degrade cleanly across `360px` mobile, tablet, and `1536px+` wide monitors without horizontal overflow.
