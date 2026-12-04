# Landing Page & Figma Design System Rules

This reference distills structured landing-page conversion, visual scale, and Figma token/component workflows into OHLao Craft UI. Use alongside [visual-language.md](visual-language.md) and [interaction.md](interaction.md).

## 1. Landing Page Strategy & Build Sequence

A landing page serves one intent: **one offer → one audience → one primary action.**

### Intake Checklist (Batch Once)
- **Purpose**: Single primary action (trial, demo, buy, waitlist, download), exact deliverable, conversion signal.
- **Audience & Objections**: ICP, core problem, top 3 objections, traffic source, existing awareness.
- **Proof & Constraints**: Logos/testimonials/metrics/cases, product captures, risk reversal, voice/visual direction, 390px mobile priority. Missing project facts must use explicit placeholders (`{{price}}`, `{{testimonial}}`)—never invent prices, stats, or quotes.

### Layout Archetypes & Incremental Order
| Type | Best For |
| --- | --- |
| **A. Classic Hero + Sections** | Product value is immediately clear from a hero visual |
| **B. Long-Form Story** | Complex offers requiring education and skepticism handling |
| **C. Minimal Conversion** | High-intent warm traffic or short download/waitlist offers |
| **D. Comparison** | Search intent targeting alternatives ("X vs Y", "best for") |

- **Above the fold (5 elements)**: Headline (`{Outcome} without {pain}` / `The {category} for {audience}` / `Ship {result} in {time}`), 1–2 sentence subheadline, one primary CTA (`verb + object`, never vague "Learn more"/"Submit"), one nearby proof signal, and one strong hero visual.
- **Build incrementally (6 passes)**: `1. Hero → 2. Benefits → 3. How it works → 4. Proof → 5. FAQ (6–12 items) → 6. Final CTA` (mirrors top CTA). Never rebuild the entire page in one pass.

### Content & Anti-Slop Copy Gate
- **Banned filler**: `revolutionize`, `supercharge`, `cutting edge`, `effortless`, `transform your workflow`, `take it to the next level`, `harness the power`, `world class`.
- **Copy hygiene**: Sentence case for headings and buttons; avoid mid-sentence hyphens `-`; avoid suspiciously round placeholder metrics; apply `text-wrap: balance` on headings and `text-wrap: pretty` on body copy to prevent orphaned words.
- **Mandatory Tagline Reveal Section**: Separate mid-page moment with at least two lines of benefit copy (`Heading 3`–`Heading 1`, `max-width: 680px`), available directly via `UiTaglineReveal` (`@ai-design-system/ui/effects` & `@ai-design-system/react/effects`). Words start at `25%–35%` muted text opacity (`0.28` default) and activate word-by-word along the reading order using `IntersectionObserver` or `rAF`-throttled scroll progress (never unthrottled `scroll` listeners); `prefers-reduced-motion` renders full color immediately.

## 2. Disciplined Type, Spacing, Radius & Surface System

### Type Scale & Named Styles
Snap typography to clean scale steps (default Tailwind steps `12/16` to `128/1`). Never ship italic text or weights above bold (`700`)—cap headings at `600`/`700`, keep one primary font family (`Geist`, `Manrope`, `Poppins`, or CJK paired body), and reserve monospace (`Geist Mono` / `IBM Plex Mono`) strictly for code, numeric readouts, and technical telemetry.

Define reusable semantic styles in kebab case (`heading-1`, `title-3`, `body-4`, `button-md`, `caption-2`):
- **Heading 1–6**: `60/60`, `48/48`, `36/40`, `30/36`, `24/32`, `20/28` (Semibold / Regular per system)
- **Title 1–5**: `20/28`, `18/28`, `16/24`, `14/20`, `12/16` (Medium)
- **Body 1–6**: `16/24` (600/500/400), `14/20` (600/500/400)
- **Button-lg / md / sm / Xsm**: `18/28`, `16/24`, `14/20`, `12/16` (Semibold)
- **Caption 1–5**: `14/20` (500/400), `12/16` (600/500/400)

### Spacing, Concentric Radius & Surfaces
- **Spacing steps**: `0, 2, 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96px` (`Spacing-0` to `Spacing-900`). Primary buttons default to `8px` vertical and `12px` horizontal padding (`Spacing-75` / `Spacing-100`).
- **Concentric nested radius**: When `gap < 32px` and `(outerRadius - gap) > 2px`, compute `innerRadius = outerRadius - gap`.
- **Surfaces & Borders**:
  - Never apply single-side borders to cards; either wrap all four sides or use dedicated `1px` divider rules.
  - Keep card and button backgrounds flat unless an interactive hero showcase explicitly demands shader optics; gradient exceptions belong on Hero heading text (`#FFFFFF → #9B9B9B` dark, `#000000 → #666666` light), verified at ≥ `4.5:1` / `3:1` against the lightest stop.
  - Neutral dark canvas anchor steps: `#000000`, `#181818`, `#1F1F1F`, `#272727`, `#313131`, `#131209`.
- **Icons & Motion**: Uniform stroke weight vector icons (Lucide / Phosphor / Solar / Iconamoon; never Material Icons/Symbols). Base motion curve `cubic-bezier(0.22, 1, 0.36, 1)` (`500ms` layout/position, `300ms` ≥ `200ms` color/opacity), animating only `transform` and `opacity`.
- **Ship Checklist (390px & CLI Audit Gate)**: Run `npm run ui -- audit <path> --raw` (zero violations), semantic landmarks (`<nav>`, `<main>`, `<section>`, `<article>`, `<aside>`), skip-to-content link, `:focus-visible` ring, skeleton loading states, inline errors (never `window.alert()`), legal links, favicon/meta/OG tags, and zero horizontal overflow at `390px`.

## 3. Figma Variables & Component Library Workflow

When working in Figma via MCP (`figma-use` + `figma-generate-design` / `figma-generate-library`):

1. **Three-page structure**: `Foundations`, `Components`, `Screens`. Name every layer meaningfully (`Pricing / Card / Pro`); never leave default `Frame N` or `Group N` names.
2. **Two-layer color architecture + layout collections**:
   - `spacing` (`FLOAT`, scope `GAP`) and `radius` (`FLOAT`, scope `CORNER_RADIUS`) matching the exact scales above.
   - `Core Colors` (single mode): raw brand shades `00..1000` (`Primary`, `Secondary`, `Accent`, `Grayscale` including `870=#181818`, `Red`, `Green`, `Yellow`) plus `Grayscale-Alpha` (`700-16`, `700-24`, `700-40`, `700-64`, `700-80`) storing opacity directly in the variable so aliases remain clean.
   - `Color System` (`Light` & `Dark` modes): every `Border/`, `Surface/`, `Action/`, `Text/`, `Icon/`, `Overlay/` token aliases a `Core Colors` variable (never raw hex). Scope variables strictly (`FRAME_FILL`/`SHAPE_FILL`, `TEXT_FILL`, `STROKE_COLOR`).
3. **Live `Foundations` frame**: Place bound color swatches, spacing bars, radius squares, and text-style samples on the canvas with synced alias labels (`Surface/Primary → Grayscale/870`).
4. **Full Auto Layout & 25-variant Button Matrix**: Every container uses Auto Layout bound to `spacing/*`. Buttons form one component set across `Type = Primary | Secondary | Tertiary | Error | Warning` × `State = Default | Hover | Pressed | Focus | Disabled` (`2px` outer focus stroke ≥ `3:1`). Touch targets on mobile frames stay ≥ `44 × 44px`.

## Provenance & Credits

Methodology, scale tables, Figma token architecture, shader/micro-interaction primitives (`UiDitherCanvas`, `UiProgressiveBlur`, `UiMorphPopover`, `UiSlotCounter`, `UiRotaryDial`, `UiTaglineReveal`), and CLI ship gates (`npm run ui -- audit`) in this reference synthesize patterns from [elayadesign/ai-design-skills](https://github.com/elayadesign/ai-design-skills) (`landing-page-design` & `figma-designer`, MIT License), [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) (MIT License), [paper-design/shaders](https://github.com/paper-design/shaders) (MIT License), and [Nutlope/hallmark](https://github.com/Nutlope/hallmark) (MIT / Apache-2.0 boundaries), implemented independently within OHLao Craft UI's owned component and W3C DTCG token architecture without copying upstream source files.
