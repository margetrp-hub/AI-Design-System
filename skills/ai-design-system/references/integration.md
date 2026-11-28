# Integration and ownership

Locate the checkout or installed package first. Package names are @ai-design-system/ui (Vue), /react, /tokens, /styles, /effects and /stream. Current distribution is locally built or release tgz files, not a promised npm-registry publication.

Build with `npm run build:registry`. For Vue run `npm run pack:ui`, for React `pack:react`, or `pack:all` (outputs land in `dist/packs/`); install `tokens/styles/effects/stream` and the selected framework `0.7.0` tarballs together. Import layered subpaths (`@ai-design-system/ui/core`, `@ai-design-system/react/core`) and layered CSS (`core.css`, `languages.css`, `effects.css`, `ai.css`, `studio.css`, or full `style.css`) once. Core UI packages do not bundle fonts; install only the `@fontsource/*` families your host uses.

Use the source-generated registry before writing props. Vue and React are not identical on every API: React `0.7.0` now covers 32 components including `UiBadge`, `UiPanel`, `UiAlert`, `UiEmptyState`, `UiField`, `UiSelect`, `UiCheckbox`, `UiSwitch`, `UiRadioGroup`, `UiTabs`, `UiDialog`, `UiDrawer`, `UiPagination`, and `UiDataTable`, while `UiInput`/`UiTextarea` also support bare controlled `value/onChange`. React still lacks `UiLayout`, liquid-refraction `UiLens`, and studio components (`UiStudio*`). Use an existing host primitive or implement an authorized adapter instead of inventing support.

When absorbing an external component, preview the interaction and read its actual installation, dependencies, API and license. Map it to an existing primitive or composition before adding another runtime. A React/StyleX or React/Tailwind example is not a Vue component; framework-specific effects and accessibility behavior require deliberate adaptation. Run the result in the consuming page with real content. A beautiful demo, component count or installation command alone does not prove suitability.

Keep components, page compositions and themes distinct. Query a small relevant set, inspect the selected API, then implement and verify; do not load an entire catalog as a prompt or install a tool solely because a video recommends it. Public catalog copy, examples and AI guidance should describe the same supported exports and versions. Reconcile stale claims at their original owner.

Theme attributes must reach teleported/body-portalled content. Page canvas remains the consumer's responsibility. Preserve an existing application's wrapper entry points and adapt internally; do not introduce another competing global reset, token owner or modal lifecycle.

Next.js requires client/server and hydration testing. Electron uses the actual renderer framework; IPC, native menus and filesystem access are outside this package. Uni-app and React Native can map token values, but require native controls, layout, events, accessibility, safe areas and keyboard handling. DOM components are not native support.

Use examples/vue and examples/react as real package consumers. npm run check:packages installs tarballs in isolation and compares their files before building. Normal checks are npm run check and affected browser tests. New components need source exports, purpose/keywords, runnable examples and a rebuilt registry.

For real SSE, readSse/openSse parse bytes and expose event IDs; EOF alone is not success. The optional task session follows the protocol in packages/stream/README.md. Demo fetcher injection is separate from production fetch and never needs to be copied into business code.
