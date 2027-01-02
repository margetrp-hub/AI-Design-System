import ts from "typescript";
import { parse } from "@vue/compiler-sfc";
import { createHash } from "node:crypto";
import {
  existsSync,
  readFileSync,
  readdirSync,
  mkdirSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  usage,
  limits,
  nativeElements,
  platforms,
} from "../registry/usage.mjs";

export const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
export const manifestPath = path.join(root, "registry/manifest.json");
export const llmsPath = path.join(root, "llms.txt");
export const catalogPublicLlmsPath = path.join(root, "apps/catalog/public/llms.txt");
const slash = (value) => value.replaceAll("\\", "/");
const relative = (value) => slash(path.relative(root, value));
const read = (file) => readFileSync(path.resolve(root, file), "utf8").replaceAll("\r\n", "\n");
const json = (file) => JSON.parse(read(file));
export function inputHashes() {
  const files = [];
  function walk(dir) {
    for (const item of readdirSync(path.join(root, dir), {
      withFileTypes: true,
    })) {
      if (["node_modules", "dist"].includes(item.name)) continue;
      const file = slash(path.join(dir, item.name));
      if (file === "packages/cli") continue;
      if (item.isDirectory()) walk(file);
      else if (/\.(vue|tsx?|m?js|css|json|html|md)$/.test(file))
        files.push(file);
    }
  }
  for (const dir of ["packages", "examples", "apps/catalog/src"])
    if (existsSync(path.join(root, dir))) walk(dir);
  files.push("registry/usage.mjs", "registry/tasks.json", "scripts/build-registry.mjs");
  return Object.fromEntries(
    files
      .sort()
      .map((file) => [
        file,
        createHash("sha256").update(read(file)).digest("hex"),
      ]),
  );
}
const options = {
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  strict: true,
  skipLibCheck: true,
  jsx: ts.JsxEmit.ReactJSX,
};
const frameworkDefs = {
  vue: ["packages/ui", "packages/ui/src/index.ts"],
  react: ["packages/react", "packages/react/src/index.tsx"],
};
const flags =
  ts.TypeFormatFlags.NoTruncation |
  ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope;

export function syncCatalogArtifacts(items) {
  const components = items.filter((item) => item.kind === "component");
  const vueComponents = components
    .filter((item) => item.framework === "vue")
    .sort((a, b) => a.name.localeCompare(b.name));
  const reactComponents = components.filter((item) => item.framework === "react");

  const metaContent = [
    "// Lightweight metadata for apps/catalog (avoids bundling 535KB registry/manifest.json)",
    "export const catalogCounts = {",
    `  vue: ${vueComponents.length},`,
    `  react: ${reactComponents.length},`,
    `  total: ${components.length},`,
    "} as const;",
    "",
  ].join("\n");
  writeFileSync(path.join(root, "apps/catalog/src/catalog-meta.ts"), metaContent, "utf8");

  const sourcesLines = [
    "// Vue component source path map for CaseExamples",
    "export const vueSourceMap: Record<string, string> = {",
    ...vueComponents.map((item) => `  ${JSON.stringify(item.name)}: ${JSON.stringify(item.source)},`),
    "};",
    "",
  ];
  writeFileSync(path.join(root, "apps/catalog/src/catalog-sources.ts"), sourcesLines.join("\n"), "utf8");

  const indexEntries = [...components]
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((item) => ({
      id: item.id,
      name: item.name,
      framework: item.framework,
      layer: item.layer,
      domain:
        item.framework === "vue"
          ? path.posix.basename(path.posix.dirname(item.source))
          : path.posix.basename(item.source, ".tsx"),
      importPath: item.importPath,
      source: item.source,
      purpose: item.purpose,
      keywords: item.keywords ?? [],
      props: (item.props ?? []).map((p) => p.name),
      events: (item.events ?? []).map((e) => e.name),
    }));
  writeFileSync(
    path.join(root, "apps/catalog/src/catalog-index.json"),
    JSON.stringify(indexEntries),
    "utf8",
  );
}

const CORE_30_LLMS_NAMES = [
  "UiTheme",
  "UiAppearancePicker",
  "UiLocaleSwitcher",
  "UiPageHeader",
  "UiPanel",
  "UiButton",
  "UiInput",
  "UiTextarea",
  "UiSelect",
  "UiCheckbox",
  "UiSwitch",
  "UiRadioGroup",
  "UiNumberInput",
  "UiField",
  "UiDialog",
  "UiDrawer",
  "UiPopover",
  "UiDropdownMenu",
  "UiPopconfirm",
  "UiTooltip",
  "UiTabs",
  "UiBreadcrumbs",
  "UiPagination",
  "UiCommand",
  "UiDataTable",
  "UiBadge",
  "UiAlert",
  "UiToastProvider",
  "UiEmptyState",
  "UiSkeleton",
];

export function buildLlmsTxt(items, packages) {
  const components = items.filter((item) => item.kind === "component");
  const vueCount = components.filter((item) => item.framework === "vue").length;
  const reactCount = components.filter((item) => item.framework === "react").length;
  const version = packages?.vue?.version ?? json("package.json").version;
  const coreRows = CORE_30_LLMS_NAMES.map((name) => {
    const vueItem = components.find((c) => c.framework === "vue" && c.name === name);
    const reactItem = components.find((c) => c.framework === "react" && c.name === name);
    const purpose = (vueItem?.purpose ?? reactItem?.purpose ?? name).replace(/\|/g, "/");
    const sub = (vueItem?.importPath ?? "@ai-design-system/ui/core").split("/").pop();
    return `- \`${name}\` (\`@ai-design-system/{ui,react}/${sub}\`): ${purpose}`;
  });

  return [
    "# Craft UI",
    "",
    `> Cross-project Vue 3 & React 18/19 design system by OHLao (\`@ai-design-system/*\`, v${version}). ${components.length} verified production exports (${vueCount} Vue + ${reactCount} React), W3C DTCG tokens, 12 visual language CSS slices, 14 layout skeletons, 9 interaction standards, and a zero-dependency native stdio MCP server (\`ohlao-craft-ui\`). Separate from \`craft.ohlao.cfd\` (online desktop/agent skin-pack hub).`,
    "",
    "## Install & Layered Styles",
    "",
    "6 lockstep packages: `@ai-design-system/{tokens,styles,effects,stream,ui,react}` (`@radix-ui/react-slot` is React's sole external dependency; fonts load on demand via `@fontsource/*`).",
    "",
    "```sh",
    "npm run pack:all",
    "npm run ui -- sync --target ../my-app/vendor --mode tgz --framework react",
    "```",
    "",
    "- **Layered CSS Slices (Preferred)**: `@ai-design-system/tokens/tokens.css` -> `@ai-design-system/styles/primitives.css` (+ optional `domain.css` / `micro.css`, or backward-compatible `core.css`) -> `@ai-design-system/{styles,react,ui}/languages/shared.css` + pure-delta `languages/<design>.css` (+ optional `kinetic.css` / `desktop-shell.css` / `effects.css` / `ai.css` / `studio.css`).",
    "- **Layered JS Subpaths**: Prefer `@ai-design-system/{ui,react}/primitives` (+ `./domain`, `./charts`, `./kinetic`, `./ai`, `./effects`); `./core` stays backward-compatible. Use `pickAppearanceBundles(ids)` + `resolveAllowedThemePack(...)` to scope per-product theme quotas.",
    "- **Tailwind CSS v4**: `@import \"@ai-design-system/react/layered-core.css\";` (or `ui/layered-core.css`) + `@import \"@ai-design-system/react/languages/<design>.css\" layer(languages);` after `@import \"tailwindcss\";` (full `layered.css` stays backward-compatible).",
    "- **Root Theme**: `<UiTheme theme=\"paper\">` or `html.ui-theme` (portals inherit mode/palette/design automatically without altering `1rem`).",
    "",
    "## Rules for Agents (10 Interaction, Copy & Micro-Data Standards)",
    "",
    "1. **Self-Explanatory Copy**: Never generate narrating filler subtitles under headers/panels/forms (omit `description` unless stating non-obvious risk/limits <=60 chars). Rely on hierarchy, placeholders, `<kbd>` (`UiShortcutKey`), and 2-5 char CJK / 1-3 word verbs.",
    "2. **Progressive Disclosure**: Keep the initial stage clean; place code, raw JSON, and low-frequency options inside `UiDrawer`, `UiPopover`, or `UiAccordion` without hiding errors.",
    "3. **Spatial Continuity**: Use shared spring sliding indicators (`UiTabs`, `UiBottomNav`) and GPU-only `transform`/`opacity` or `startSafeViewTransition` (`0` CLS, preserved scroll & drafts).",
    "4. **Keyboard & Command First**: Support `/` search focus, `⌘K / Ctrl+K` executable intent commands (`UiCommand`), `Esc` layered dismissal, `:focus-visible`, and Chinese IME `Enter` safety.",
    "5. **Optimistic Updates**: Apply routine toggles, saves, archives, and resets in `0ms` locally (`<=16ms`), rolling back while preserving drafts on failure.",
    "6. **Undo Over Confirm**: Never call `window.confirm()` on reversible actions; apply immediately with an undoable `useToast()` (`UiToastProvider`, hover-paused countdown bar + `⌘Z / Ctrl+Z`). Reserve `UiPopconfirm` or `holdDuration` for irreversible destructive actions.",
    "7. **Polished Edge States**: Deliver equal craft on empty states (`UiEmptyState` typo/intent recovery), height-matched skeletons (`UiSkeleton` / `UiAsyncState`, `0` CLS), draft-preserving inline retry, and `390px` / multilingual text.",
    "8. **Context-Aware**: Persist `Vue | React` perspective, theme mode, active filters, and reading scroll anchor across views.",
    "9. **Intent-Driven**: Search and compose by user goal (`撤销`/`undo`, `键盘指令`/`快捷键`, `渐进披露`, `空状态`/`容错`, `信息重力`) via `design_find` / `ui find`.",
    "10. **Micro-Data Hierarchy & Data Hygiene**: Bind every hero KPI to a 2-4 char CJK eyebrow label above it; ban heterogeneous middot `·` soup (`middot-metadata-soup`) via L1-L4 gravity tiers and verb-anchored timestamps (`12:33 同步`); enforce single-language zero-echo (`decorative-english-status-in-zh`); hide raw hashes/UUIDs/paths/internal skin IDs & teaching filler (`bare-copy-filler`); collapse all-zero breakdowns and unify grouped numeric formats (`$41,366.60`).",
    "- **Token & Motion Discipline**: Use `--ui-*` semantic CSS variables (`--ui-canvas`, `--ui-surface`, `--ui-text`, `--ui-muted`, `--ui-border`, `--ui-accent`, `--ui-danger`) — never raw hex or `.ui-* !important`. Gate hover styles on `@media (hover: hover) and (pointer: fine)` and always provide a `prefers-reduced-motion: reduce` branch.",
    "- **Anti-AI-Slop Typography & Icon Discipline**: Use restrained `400 / 500 / 600` font weights (ban `800–900` black weights and default indigo/purple gradients), avoid decorative middots (`•`), trailing button arrows (`→`), and UI emojis; keep dense consoles sans-serif (reserve serif display headings for editorial/`paper` themes) and use one unified vector icon family site-wide (default Lucide; whole-site Phosphor/Tabler allowed on flagship brands, never mixed).",
    "",
    "## Curated Primary Themes (`<UiTheme theme=\"...\">`)",
    "",
    "- `paper` (`astryx.css` · `vermilion` · light): Warm rice-paper grain, serif display headings, tactile stamp feel.",
    "- `liquid` (`ios.css` · `ios` · light): Convex liquid-glass refraction pills and translucent floating chrome.",
    "- `frost-gold` (`glass.css` · `black-gold` · dark lock): Obsidian frosted glass with 24K champagne-gold hairline rims.",
    "- `ink` (`geist.css` · `neutral-black` · light): Sharp 1px engineering grid and zero-shadow monochrome console.",
    "- Extended packs (`#compose` / programmatic): `frost` (`glass`), `wasteland` (`carbon`), `tonal` (`material`), `atelier` (`atelier`), `pop` (`brutal`), `nexus` (`nexus`), `bento` (`bento`), `obsidian` (`obsidian`), plus neutral `design=\"base\"`.",
    "",
    "## Tier 1 — Core 30 Everyday Primitives (Default First Choice)",
    "",
    ...coreRows,
    "",
    "## Tier 2 & Tier 3 Selection Guardrail",
    "",
    "- **Tier 2 (AI & Workbench)**: `UiAgentShell`, `UiAgentPlanBar`, `UiChatMessage`, `UiThinkingBlock`, `UiApprovalCard`, `UiCitationList`, `UiAiComposer`, `UiSlashCommandMenu`, `UiTaskLog`, `UiCodeBlock`, `UiPresenceOrb`, `UiStatCard`, `UiFilterBar`, `UiDateRangePicker`, `UiSearchCommandBar`, `UiBulkActionBar`, `UiSettingsSection`, `UiMetadataList`, `UiTaskLifecycleBadge`, `UiSplitInspector`, `UiShortcutKey`, `UiAsyncState`.",
    "- **Tier 3 (Domain & Optical/Shader Lab — Explicit Request Only)**: 10 vertical domains + `UiLiquidGlassDock`, `UiDitherCanvas`, `UiProgressiveBlur`, `UiMorphPopover`, `UiRotaryDial`, `UiPullCordSwitch`, `UiStudio*`. Never place rotary dials, pull-cords, or heavy WebGL shaders in routine admin/CRUD/settings pages.",
    "",
    "## Native MCP Server & Component Markdown Specs",
    "",
    "Connect `node scripts/mcp-server.mjs` (`npm run ui:mcp`) for 9 tools (`design_doctor`, `design_brief`, `design_find`, `design_show`, `design_list`, `design_prompt`, `design_tokens`, `design_audit`, `design_optimize`), 3 core resources (`design://manifest`, `design://tokens/dtcg`, `design://contract`), and dynamic per-component Markdown specs (`design://component/react/UiButton`, `design://component/vue/UiDataTable`, or `design_show` with `markdown: true`).",
    "",
    "```sh",
    "npm run ui -- doctor",
    "npm run ui -- brief --framework react --page admin --raw",
    "npm run ui -- find --framework vue 撤销",
    "npm run ui -- show --framework react UiButton --markdown",
    "npm run ui -- prompt --framework vue UiDataTable --raw",
    "npm run ui -- audit apps/catalog/src --raw",
    "npm run ui -- optimize apps/catalog/src --raw",
    "```",
    "",
    "## Reference Index",
    "",
    "- [Design Contract](DESIGN.md)",
    "- [Layered Architecture (L0–L4)](docs/ARCHITECTURE-LAYERS.md)",
    "- [Portable AI Skill](skills/ai-design-system/SKILL.md)",
    "- [MCP Server Guide](docs/mcp.md)",
    "- [AI & CLI Guide](docs/ai.md)",
    "- [Integration Guide](docs/integration.md)",
    "- [Component Registry Manifest](registry/manifest.json)",
    "- [Task Compositions](registry/tasks.json)",
    "- [Platform Boundaries](docs/platforms.md)",
    "- [Provenance & Motion Mapping](docs/design-absorption.md)",
    "",
  ].join("\n");
}

export function buildManifest({ syncCatalog = false } = {}) {
  const items = [],
    packages = {};
  for (const [framework, [dir, entry]] of Object.entries(frameworkDefs)) {
    const pkg = json(`${dir}/package.json`),
      declaration = `${dir}/dist/index.d.ts`;
    if (!existsSync(path.join(root, declaration)))
      throw Error(`Missing ${declaration}; run npm run build:registry`);
    packages[framework] = {
      name: pkg.name,
      version: pkg.version,
      dependencies: pkg.dependencies ?? {},
      peerDependencies: pkg.peerDependencies ?? {},
      styles: `${pkg.name}/style.css`,
      layeredStyles: `${pkg.name}/layered.css`,
      styleLayers:
        framework === "vue"
          ? ["primitives.css", "domain.css", "micro.css", "core.css", "languages.css", "effects.css", "ai.css", "kinetic.css", "desktop-shell.css", "studio.css"]
          : ["primitives.css", "domain.css", "micro.css", "core.css", "languages.css", "effects.css", "ai.css", "kinetic.css", "desktop-shell.css"],
    };
    const program = ts.createProgram([path.join(root, declaration)], options),
      checker = program.getTypeChecker();
    const source = program.getSourceFile(path.join(root, declaration)),
      module = checker.getSymbolAtLocation(source);
    const textOf = (type) =>
      checker
        .typeToString(type, undefined, flags)
        .replaceAll(slash(root) + "/", "");
    const properties = (type, filter = () => true) =>
      type
        ? checker
            .getPropertiesOfType(type)
            .filter(filter)
            .map((symbol) => ({
              name: symbol.name,
              required: !(symbol.flags & ts.SymbolFlags.Optional),
              type: textOf(
                checker.getTypeOfSymbolAtLocation(
                  symbol,
                  symbol.valueDeclaration ?? symbol.declarations?.[0] ?? source,
                ),
              ),
            }))
            .sort((a, b) => a.name.localeCompare(b.name))
        : [];
    const propertyType = (type, name) => {
      const symbol = type?.getProperty(name);
      return (
        symbol &&
        checker.getTypeOfSymbolAtLocation(
          symbol,
          symbol.valueDeclaration ?? symbol.declarations?.[0] ?? source,
        )
      );
    };
    for (const exported of checker
      .getExportsOfModule(module)
      .sort((a, b) => a.name.localeCompare(b.name))) {
      const symbol =
        exported.flags & ts.SymbolFlags.Alias
          ? checker.getAliasedSymbol(exported)
          : exported;
      const name = exported.name,
        type = checker.getTypeOfSymbolAtLocation(
          symbol,
          symbol.valueDeclaration ?? symbol.declarations?.[0] ?? source,
        );
      const isValue = !!(symbol.flags & ts.SymbolFlags.Value),
        component = /^Ui[A-Z]/.test(name) && isValue;
      const declarationFile = relative(
        symbol.declarations?.[0]?.getSourceFile().fileName ??
          path.join(root, declaration),
      );
      const sourceFile = component
        ? framework === "vue"
          ? declarationFile
              .replace("/dist/", "/src/")
              .replace(/\.vue\.d\.ts$/, ".vue")
          : declarationFile
              .replace("/dist/", "/src/")
              .replace(/\.d\.ts$/, ".tsx")
        : entry;
      const layer = component
        ? framework === "vue"
          ? sourceFile.includes("/src/ai/")
            ? "ai"
            : sourceFile.includes("/src/studio/")
              ? "studio"
              : sourceFile.includes("/src/effects/") ||
                  sourceFile.includes("/src/motion/")
                ? "effects"
                : "core"
          : sourceFile.includes("/src/ai/") ||
              sourceFile.endsWith("/ai.tsx") ||
              sourceFile.endsWith("/task-log.tsx")
            ? "ai"
            : sourceFile.endsWith("/effects.tsx") ||
                sourceFile.endsWith("/showcase.tsx") ||
                sourceFile.endsWith("/optical.tsx") ||
                sourceFile.endsWith("/craft.tsx")
              ? "effects"
              : "core"
        : undefined;
      let props = [],
        events = [],
        slots = [],
        nativeProps,
        defaults = {},
        models = [];
      if (component) {
        if (!usage[name])
          throw Error(
            `Add purpose/keywords for ${framework}:${name} in registry/usage.mjs`,
          );
        if (framework === "vue") {
          const ctor = type.getConstructSignatures()[0],
            call = type.getCallSignatures()[0];
          const instance = ctor && checker.getReturnTypeOfSignature(ctor);
          const propsType = instance
            ? propertyType(instance, "$props")
            : call &&
              checker.getTypeOfSymbolAtLocation(
                call.parameters[0],
                call.parameters[0].valueDeclaration,
              );
          props = properties(
            propsType,
            (s) =>
              !["key", "ref", "ref_for", "ref_key", "class", "style"].includes(
                s.name,
              ) && !s.name.startsWith("onVnode"),
          );
          events = props
            .filter((p) => /^on[A-Z]|^onUpdate:/.test(p.name))
            .map((p) => ({
              name: p.name.startsWith("onUpdate:")
                ? "update:" + p.name.slice(9)
                : p.name.slice(2, 3).toLowerCase() + p.name.slice(3),
              type: p.type,
            }));
          props = props.filter((p) => !/^on[A-Z]|^onUpdate:/.test(p.name));
          let slotType = instance && propertyType(instance, "$slots");
          if (!slotType && call) {
            const ctx = propertyType(
              checker.getReturnTypeOfSignature(call),
              "__ctx",
            );
            if (ctx)
              slotType = propertyType(checker.getNonNullableType(ctx), "slots");
          }
          slots = properties(slotType);
          if (
            /<slot\b[^>]*:name=/.test(read(sourceFile)) &&
            slotType &&
            checker.getIndexTypeOfType(slotType, ts.IndexKind.String)
          )
            slots.push({
              name: "[dynamic name]",
              required: false,
              type: textOf(
                checker.getIndexTypeOfType(slotType, ts.IndexKind.String),
              ),
            });
          const { descriptor } = parse(read(sourceFile)),
            script = ts.createSourceFile(
              sourceFile + ".ts",
              descriptor.scriptSetup?.content ?? "",
              ts.ScriptTarget.Latest,
              true,
              ts.ScriptKind.TS,
            );
          const members = (node) =>
            node && ts.isObjectLiteralExpression(node)
              ? Object.fromEntries(
                  node.properties
                    .filter(ts.isPropertyAssignment)
                    .map((p) => [
                      p.name.getText(script).replace(/^['"]|['"]$/g, ""),
                      p.initializer.getText(script),
                    ]),
                )
              : {};
          function visit(node) {
            if (ts.isCallExpression(node)) {
              if (node.expression.getText(script) === "withDefaults")
                Object.assign(defaults, members(node.arguments[1]));
              if (node.expression.getText(script) === "defineModel") {
                const named =
                    node.arguments[0] && ts.isStringLiteral(node.arguments[0]),
                  key = named ? node.arguments[0].text : "modelValue",
                  config = members(node.arguments[named ? 1 : 0]);
                models.push({ prop: key, event: `update:${key}` });
                if (config.default !== undefined)
                  defaults[key] = config.default;
              }
            }
            ts.forEachChild(node, visit);
          }
          visit(script);
        } else {
          const call = type.getCallSignatures()[0],
            propsType = checker.getTypeOfSymbolAtLocation(
              call.parameters[0],
              call.parameters[0].valueDeclaration ?? source,
            );
          props = properties(propsType, (s) =>
            (s.declarations ?? []).some((d) =>
              relative(d.getSourceFile().fileName).startsWith(
                "packages/react/",
              ),
            ),
          );
          if (nativeElements[name])
            nativeProps = `React.ComponentPropsWithoutRef<'${nativeElements[name]}'>; native attributes are accepted; see source for owned style/keyboard behavior. Ref forwarding only on UiButton, UiInput, UiTextarea, UiSurface and UiTable.`;
        }
      }
      items.push({
        id: `${framework}:${name}`,
        framework,
        name,
        kind: component ? "component" : isValue ? "utility" : "type",
        package: pkg.name,
        version: pkg.version,
        source: sourceFile,
        declaration: declarationFile,
        ...(component
          ? {
              layer,
              importPath: `${pkg.name}/${layer}`,
              ...usage[name],
              ...(framework === "react" &&
              ["UiInput", "UiTextarea"].includes(name)
                ? {
                    purpose:
                      "原生" +
                      nativeElements[name] +
                      "样式；标签和校验由宿主提供",
                  }
                : {}),
              props,
              events,
              slots,
              defaults,
              models,
              ...(nativeProps ? { nativeProps } : {}),
              limits: limits[framework][name] ?? [],
              examples: [],
            }
          : {
              signatures: !isValue
                ? []
                : type
                    .getCallSignatures()
                    .map((s) => checker.signatureToString(s, undefined, flags)),
              purpose: name,
            }),
      });
    }
  }
  const exampleFiles = [
    "examples/vue/App.vue",
    "examples/react/App.tsx",
    "examples/react/TaskExample.tsx",
    "apps/catalog/src/ComponentExamples.vue",
    "apps/catalog/src/examples/OverviewExamples.vue",
    "apps/catalog/src/examples/FormsExamples.vue",
    "apps/catalog/src/examples/NavigationExamples.vue",
    "apps/catalog/src/examples/OverlaysExamples.vue",
    "apps/catalog/src/examples/FeedbackExamples.vue",
    "apps/catalog/src/examples/DataExamples.vue",
    "apps/catalog/src/AdditionalExamples.vue",
    "apps/catalog/src/SettingsExamples.vue",
    "apps/catalog/src/ChoiceExamples.vue",
    "apps/catalog/src/MotionExamples.vue",
    "apps/catalog/src/DesignComposer.vue",
    "apps/catalog/src/ColorExamples.vue",
    "apps/catalog/src/AssetExamples.vue",
    "apps/catalog/src/examples/OpticalExamples.vue",
    "apps/catalog/src/examples/CraftPrimitivesExamples.vue",
    "apps/catalog/src/AiExamples.vue",
    "apps/catalog/src/TaskLogExamples.vue",
    "apps/catalog/src/StudioExamples.vue",
    "apps/catalog/src/CaseExamples.vue",
    "apps/catalog/src/cases/templates/ProductCases.vue",
    "apps/catalog/src/cases/templates/WorkspaceCases.vue",
    "apps/catalog/src/cases/templates/ConsumerCases.vue",
    "apps/catalog/src/cases/templates/AiDataCases.vue",
  ];
  for (const file of exampleFiles)
    if (existsSync(path.join(root, file))) {
      const content = read(file),
        framework = file.endsWith(".tsx") ? "react" : "vue";
      for (const item of items)
        if (
          item.framework === framework &&
          item.kind === "component" &&
          new RegExp(`\\b${item.name}\\b`).test(content)
        )
          item.examples.push(file);
    }
  const optionalPacks = [];
  for (const task of json("registry/tasks.json").tasks) {
    for (const framework of task.frameworks) {
      for (const name of task.components) {
        if (!items.some(item => item.kind === "component" && item.framework === framework && item.name === name))
          throw Error(`Task ${task.id} references unavailable ${framework}:${name}`);
      }
    }
  }
  if (syncCatalog) syncCatalogArtifacts(items);
  return {
    schemaVersion: 1,
    generatedBy: "npm run build:registry",
    packages,
    platforms,
    optionalPacks,
    usageGuide: "docs/ai.md",
    inputs: inputHashes(),
    items,
  };
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    const isCheck = process.argv.includes("--check");
    const manifestObj = buildManifest({ syncCatalog: !isCheck });
    const generated = JSON.stringify(manifestObj, null, 2) + "\n";
    const generatedLlms = buildLlmsTxt(manifestObj.items, manifestObj.packages);
    if (isCheck) {
      if (
        !existsSync(manifestPath) ||
        readFileSync(manifestPath, "utf8") !== generated
      )
        throw Error(
          "Registry is stale. Run npm run build:registry, review the API changes, then run npm run check.",
        );
      if (
        !existsSync(llmsPath) ||
        readFileSync(llmsPath, "utf8").replaceAll("\r\n", "\n") !== generatedLlms ||
        !existsSync(catalogPublicLlmsPath) ||
        readFileSync(catalogPublicLlmsPath, "utf8").replaceAll("\r\n", "\n") !== generatedLlms
      )
        throw Error(
          "llms.txt or apps/catalog/public/llms.txt is stale. Run npm run build:registry.",
        );
      console.log(
        "Registry matches current exports, declarations, examples and source fingerprints.",
      );
    } else {
      mkdirSync(path.dirname(manifestPath), { recursive: true });
      writeFileSync(manifestPath, generated);
      writeFileSync(llmsPath, generatedLlms, "utf8");
      mkdirSync(path.dirname(catalogPublicLlmsPath), { recursive: true });
      writeFileSync(catalogPublicLlmsPath, generatedLlms, "utf8");
      console.log("Generated registry/manifest.json and synced llms.txt");
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
