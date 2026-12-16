# OHLao Craft UI

A reusable component and design workshop for Vue and React (`@ai-design-system/*`), complete visual languages, layout patterns, motion, and a portable design skill for AI agents.

[Live demo](https://margetrp-hub.github.io/AI-Design-System/) · [中文](README.md) · [Skill](skills/ai-design-system/SKILL.md) · [MCP Guide](docs/mcp.md) · [API registry](registry/manifest.json) · [Changelog](CHANGELOG.md)

![Original studio scene](docs/screenshots/studio.png)

**248 Vue and 231 React production components (479 exports total)** share W3C DTCG design tokens (`@ai-design-system/tokens/dtcg.tokens.json`), 12 Tier-1 visual languages & 12 canonical `THEME_PACKS`, modular CSS layers (`core / languages / effects / ai / studio`), unified `UiAppearancePicker` (3-state light/dark/system mode, 12 packs, 18 palettes, 8 fonts, 4-locale i18n, font-size slider), 15 WebGL2 optical/dithering shader & precision craft primitives (`UiLiquidGlassDock`, `UiDitherCanvas`, `UiProgressiveBlur`, `UiMorphPopover`, `UiSlotCounter`, `UiRotaryDial`, `UiTaglineReveal`, `UiPullCordSwitch`, `UiElasticSlider`, `UiWaveLoader`, etc.), cross-platform bidirectional & auto-hide scrollbars (`scrollbars.css`), navbar micro-interactions (`trackDualSpringIndicator`, `UiPageHeader` sticky/frosted/collapsible/auto-hide/tinted, `UiExpandableSearch`, `UiFocusCards`), desktop frameless window drag regions, and mobile `100dvh`/safe-area/coarse-pointer touch ergonomics. `@ai-design-system/react` maintains parity while keeping `@radix-ui/react-slot` as its sole external runtime dependency.

The Astryx-inspired direction adds flat inset surfaces, deliberate type and rounded actions. Original Vue controls include a localized number stepper, semantic metadata lists, and card/segmented variants of the existing radio group. [Try the controls](https://margetrp-hub.github.io/AI-Design-System/#forms). No Astryx code, branding or images are bundled; React shares the visual language and `UiRadioGroup` card/segment variants.

![Astryx-inspired controls](docs/screenshots/astryx.jpg)

The [case library](https://margetrp-hub.github.io/AI-Design-System/#cases) contains **8 zero-duplication flagship page templates** (`apple`, `stripe`, `vercel`, `linear`, `astryx`, `kinetic`, `claude`, `ibm`) distilled from brand design analyses across 8 distinct visual languages. A real iframe viewport supports presets, custom dimensions, rotation and a grid overlay while preserving page state. Tutorial videos feed component details and skill guidance, rather than automatically becoming page cases.

Search by task, interaction or component, open a direct case link, and return with filters and reading position intact. Preview and integration views retain drafts; copy Vue usage or an AI design brief from each detail. The overview and page cases lead into four collapsible navigation groups: general components, AI components, visual design, and motion/scenes. The current group opens automatically, and installation stays in the desktop footer. Mobile shares the same categories in a drawer. The [installation guide](https://margetrp-hub.github.io/AI-Design-System/#install) separates Vue and React APIs and supported capabilities. Button demos include Chinese, English and German labels in a narrow container.

![Interactive page cases](docs/screenshots/cases.jpg)

The [asset workshop](https://margetrp-hub.github.io/AI-Design-System/#assets) separates a centered administrator login with a four-plane scanning tunnel, the original OHLAOO five-shape particle field, and the split character login. Layouts, effects and console-form recipe styles ship for both Vue and React.

![Centered administrator login](docs/screenshots/admin-login.png)
![Five-shape particle homepage](docs/screenshots/particle-home.png)

```sh
git clone https://github.com/margetrp-hub/AI-Design-System.git
cd AI-Design-System
npm ci
npm run build:registry
npm run dev
```

Requires Node.js 22.12+. Visit `http://127.0.0.1:4318`. Built with Vite, TypeScript, Vue and scoped CSS. No Tailwind requirement. Vue uses Reka UI primitives; React has its own typed interfaces and shares the visual foundations.

Build tarballs into `dist/packs/` with `npm run pack:ui`, `npm run pack:react`, or `npm run pack:all`. Install the generated tokens, styles, effects, stream and framework `1.21.0` tarballs together (or use `npm run ui -- sync --mode <tgz|css|workspace>`), and import only the subpath/CSS layers you need (fonts are installed separately by the host on demand). Packages are not yet on the npm registry. [Integration](docs/integration.md) · [Releases](https://github.com/margetrp-hub/AI-Design-System/releases).

![Visual language composer](docs/screenshots/composer.png)

Copy `skills/ai-design-system` into your agent's skill directory and invoke `$ai-design-system`, or connect the zero-dependency native stdio **MCP Server** (`npm run ui:mcp` / `node scripts/mcp-server.mjs` — 9 tools, 3 resources and 2 prompts for Grok Build, Claude Code, Codex, Gemini CLI, Antigravity and Cursor; see [MCP Guide](docs/mcp.md)). It separates layout, visual language, palette, typography and motion, queries real APIs and live `--ui-*` tokens, and proactively optimizes consumer stylesheets and templates (`ui optimize [--fix]`):

```sh
npm run ui:mcp
npm run ui -- doctor
npm run ui -- audit apps/catalog/src/cases --raw
npm run ui -- optimize apps/catalog/src/cases --raw
npm run ui -- list --framework react --layer core
npm run ui -- find --framework vue rotary
npm run ui -- show --framework react UiDataTable
```

![Terminal design example](docs/screenshots/terminal.png)

All online AI and SSE interactions are labeled **browser simulations**. No model calls, task backend, shell commands or business data. The standalone stream package can connect to a real service in your application.

Vue and React cover responsive desktop Web, frameless Desktop WebView shells (WebView2 / Electron), and mobile H5 (`100dvh`, safe-area, coarse touch targets). Next.js SSR requires host verification; React Native and Uni-app currently receive token mappings only. [Platform boundaries](docs/platforms.md).

MIT for original code. Third-party notices remain applicable. Studio robots, furniture and scene geometry are original; no workstation-teacher drawings or code are distributed. Reference-inspired design languages are not affiliated with their reference brands. [Provenance](docs/design-absorption.md).
