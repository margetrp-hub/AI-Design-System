import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { root, manifestPath, inputHashes } from "./build-registry.mjs";
const args = process.argv.slice(2),
  command = args.shift(),
  output = (value) => console.log(JSON.stringify(value, null, 2));
function fail(state, message, detail, code = 2) {
  output({ state, message, ...detail });
  process.exit(code);
}
const allowed = ["find", "show", "list", "prompt", "install", "brief", "doctor"];
if (!allowed.includes(command))
  fail(
    "invalid",
    "Usage: npm run ui -- <find|show|list|prompt|install|brief> --framework <vue|react> [--layer <core|ai|effects|studio>] [--dir vendor] [--page <landing|admin|settings|ai|auth>] [--design <name>] [--raw] [query]; npm run ui -- doctor",
  );
if (!existsSync(manifestPath))
  fail("stale", "Missing registry. Run npm run build:registry.", undefined, 4);
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
const current = inputHashes(),
  changed = [
    ...new Set([...Object.keys(current), ...Object.keys(manifest.inputs)]),
  ].filter((file) => current[file] !== manifest.inputs[file]);
if (changed.length)
  fail(
    "stale",
    "Source changed. Run npm run build:registry, then retry.",
    { changed },
    4,
  );
if (command === "doctor") {
  if (args.length) fail("invalid", "doctor takes no arguments");
  output({
    state: "ready",
    components: manifest.items.filter((x) => x.kind === "component").length,
    packages: manifest.packages,
    platforms: manifest.platforms,
    optionalPacks: manifest.optionalPacks,
  });
  process.exit(0);
}
const at = args.indexOf("--framework"),
  framework = at < 0 ? undefined : args[at + 1];
if (at >= 0) args.splice(at, 2);
const layerAt = args.indexOf("--layer"),
  layer = layerAt < 0 ? undefined : args[layerAt + 1];
if (layerAt >= 0) args.splice(layerAt, 2);
if (layer && !["core", "ai", "effects", "studio"].includes(layer))
  fail("invalid", "Layer must be one of: core, ai, effects, studio.");
if (!framework)
  fail("invalid", "Specify --framework vue or --framework react; APIs differ.");
if (!["vue", "react"].includes(framework))
  fail(
    "unavailable",
    `No direct ${framework} adapter.`,
    { platform: manifest.platforms[framework] ?? null },
    3,
  );
const rawAt = args.indexOf("--raw"),
  raw = rawAt >= 0;
if (rawAt >= 0) args.splice(rawAt, 1);
if (raw && !["prompt", "install", "brief"].includes(command))
  fail("invalid", "--raw is only supported with prompt, install, or brief");
const dirAt = args.indexOf("--dir"),
  dirArg = dirAt < 0 ? "vendor" : args[dirAt + 1];
if (dirAt >= 0) args.splice(dirAt, 2);
if (dirAt >= 0 && command !== "install")
  fail("invalid", "--dir is only supported with install");
if (!dirArg || dirArg.startsWith("--"))
  fail("invalid", "--dir requires a directory path");
const pageAt = args.indexOf("--page"),
  pageArg = pageAt < 0 ? undefined : args[pageAt + 1];
if (pageAt >= 0) args.splice(pageAt, 2);
if (pageAt >= 0 && command !== "brief")
  fail("invalid", "--page is only supported with brief");
const validPages = ["landing", "admin", "settings", "ai", "auth"];
if (pageArg !== undefined && !validPages.includes(pageArg))
  fail("invalid", `Page must be one of: ${validPages.join(", ")}.`);
const designAt = args.indexOf("--design"),
  designArg = designAt < 0 ? undefined : args[designAt + 1];
if (designAt >= 0) args.splice(designAt, 2);
if (designAt >= 0 && command !== "brief")
  fail("invalid", "--design is only supported with brief");
const validDesigns = [
  "base",
  "brutalist",
  "industrial",
  "glass",
  "editorial",
  "soft",
  "kinetic",
  "geist",
  "carbon",
  "spectrum",
  "atelier",
  "material",
  "astryx",
];
if (designArg !== undefined && !validDesigns.includes(designArg))
  fail("invalid", `Design must be one of: ${validDesigns.join(", ")}.`);
if (args.some((x) => x.startsWith("--"))) fail("invalid", "Unknown argument");
const query = args.join(" ").trim(),
  items = manifest.items.filter(
    (x) => x.framework === framework && (!layer || x.layer === layer),
  );
if (command === "install") {
  if (query) fail("invalid", "install takes no query");
  const pkgMeta = manifest.packages[framework];
  const version = pkgMeta.version;
  const cleanDir = dirArg.replaceAll("\\", "/").replace(/\/+$/, "") || ".";
  const prefix = cleanDir === "." ? "./" : `${cleanDir}/`;
  const names = ["tokens", "styles", "effects", "stream", framework === "vue" ? "ui" : "react"];
  const tarballs = names.map((name) => `ai-design-system-${name}-${version}.tgz`);
  const pnpmOverrides = Object.fromEntries(
    names.map((name, idx) => [`@ai-design-system/${name}`, `file:${prefix}${tarballs[idx]}`]),
  );
  const pkgPrefix = pkgMeta.name;
  const styleImports = {
    standard: [
      `${pkgPrefix}/tokens.css`,
      `${pkgPrefix}/core.css`,
      `${pkgPrefix}/languages.css`,
    ],
    layered: `${pkgPrefix}/layered.css`,
  };
  const npmCommand = `npm install ${tarballs.map((f) => `${prefix}${f}`).join(" ")}`;
  const promptText = [
    `# AI-Design-System 离线包安装配方（${framework} v${version}）`,
    `- tarballs 目录：\`${cleanDir}\``,
    `- npm 一键安装：\`${npmCommand}\``,
    `- pnpm 必填配置（避免解析远程 npm 404，需同时写入 \`dependencies\` 与 \`pnpm.overrides\`）：`,
    "```json",
    JSON.stringify({ dependencies: pnpmOverrides, pnpm: { overrides: pnpmOverrides } }, null, 2),
    "```",
    `- 样式导入：`,
    `  - 标准顺序：${styleImports.standard.map((s) => `\`${s}\``).join(" → ")}`,
    `  - Tailwind CSS v4 推荐单行入口（置于 \`@import "tailwindcss";\` 之后）：\`@import "${styleImports.layered}";\``,
    `  - 说明：\`html.ui-theme\` 不覆写根元素 \`1rem\`，Portal 在无 \`<UiTheme>\` 包裹时会自动继承 \`<html>\` 暗黑/配色属性。`,
  ].join("\n");
  if (raw) console.log(promptText);
  else
    output({
      state: "matched",
      framework,
      package: pkgMeta,
      dir: cleanDir,
      tarballs,
      npmCommand,
      pnpmOverrides,
      styleImports,
      prompt: promptText,
    });
  process.exit(0);
}
if (command === "list") {
  if (query) fail("invalid", "list takes no query");
  output({
    state: "matched",
    framework,
    ...(layer ? { layer } : {}),
    items: items
      .filter((x) => x.kind === "component")
      .map(({ id, name, layer: itemLayer, importPath, purpose }) => ({
        id,
        name,
        layer: itemLayer,
        importPath,
        purpose,
      })),
  });
  process.exit(0);
}
if (command === "brief") {
  if (query) fail("invalid", "brief takes no positional query; use --page and --design");
  const page = pageArg ?? "landing";
  const defaultDesignByPage = {
    landing: "atelier",
    admin: "base",
    settings: "astryx",
    ai: "kinetic",
    auth: "geist",
  };
  const design = designArg ?? defaultDesignByPage[page];
  const recommendedByPage = {
    landing: ["UiTheme", "UiBackdrop", "UiCtaBand", "UiSiteFooter", "UiButton", "UiBadge", "UiMotionSurface"],
    admin: ["UiTheme", "UiDataTable", "UiPagination", "UiTabs", "UiDialog", "UiDrawer", "UiPopconfirm", "UiAlert", "UiBadge", "UiMetadataList"],
    settings: ["UiTheme", "UiSettingsSection", "UiInput", "UiSelect", "UiSwitch", "UiRadioGroup", "UiNumberInput", "UiButton", "UiAlert"],
    ai: ["UiTheme", "UiAiComposer", "UiAiSuggestion", "UiToolActivity", "UiTaskLog", "UiBadge", "UiAlert", "UiButton"],
    auth: ["UiTheme", "UiAuthLayout", "UiBackdrop", "UiAuthCharacters", "UiGlowBorder", "UiInput", "UiButton", "UiAlert"],
  };
  const components = recommendedByPage[page]
    .map((name) => items.find((x) => x.kind === "component" && x.name === name))
    .filter(Boolean)
    .map(({ id, name, layer: itemLayer, importPath, purpose }) => ({
      id,
      name,
      layer: itemLayer,
      importPath,
      purpose,
    }));
  const pkgMeta = manifest.packages[framework];
  const styleLayers = new Set(["core", "languages"]);
  for (const c of components) {
    if (c.layer && ["effects", "ai", "studio"].includes(c.layer)) styleLayers.add(c.layer);
  }
  const referenceLock = {
    primaryDirection: `${design} visual language (${page} skeleton)`,
    preserve: [
      "60-80% neutral surfaces / 10-20% text hierarchy / 5-10% purposeful accent",
      "Fixed icon steps (16/24/32/40px), 4/8px spacing grid, concentric inner radius (--ui-inner-radius)",
      "Typography balance on display headings (.ui-text-balance) and 65ch readable prose (.ui-text-pretty)",
    ],
    borrowOnly: page === "landing"
      ? ["CTA conversion framing (CTA Gallery) and structured multi-column footer (Footer Design)"]
      : ["Focused reference traits without averaging conflicting directions"],
    roleRules: [
      "CTA accent stays on primary actions and focus indicators — never flood large card/section backgrounds with CTA accent",
      "Left accent stripes only encode explicit status, priority, or active selection — never decorative",
      "Maximum 2 colors per component; preserve semantic success/warning/danger pairings",
    ],
    reject: [
      "Default indigo/violet (#6366f1/#8b5cf6) unless brand-required",
      "Wrapping non-interactive text blocks in redundant bordered cards",
      "Unjustified dark-mode or warm-ivory calm-editorial serif autopilot",
      "Emoji as UI icons (use Lucide or clean vector primitives)",
      "Averaging conflicting references into a safe muddy middle or faking photos with CSS blobs",
    ],
  };
  const antiAiSlopChecklist = [
    "已禁用无品牌依据的默认紫蓝渐变（#6366f1/#8b5cf6）与暗黑/奶油衬线套壳",
    "已清理纯装饰性冗余卡片边框，非交互内容改用分栏、分隔线与留白",
    "已守住 Token 角色边界（CTA 强调色仅用于主动作，左侧彩条仅表达真实状态）",
    "所有图标使用 Lucide/矢量图标并遵循 16/24/32/40px 容器档位，禁止用 emoji 代替图标",
    "标题应用 text-wrap: balance，正文限宽 65ch，所有交互焦点保留 :focus-visible",
    "空/加载/错误/恢复与 prefers-reduced-motion 均按真实服务状态实现",
  ];
  const decisionLedgerColumns = ["Decision", "Source", "Source rule / role", "Why"];
  const briefLines = [
    `# DESIGN.md · ${page.toUpperCase()} 设计简报（${framework} · ${design} · v${pkgMeta.version}）`,
    ``,
    `## 1. Reference Lock（参考锁定）`,
    `- **Primary Direction**：\`${referenceLock.primaryDirection}\``,
    `- **Preserve**：${referenceLock.preserve.join("；")}`,
    `- **Borrow Only**：${referenceLock.borrowOnly.join("；")}`,
    `- **Token Role Rules**：${referenceLock.roleRules.join("；")}`,
    `- **Reject（反均值化与反 AI 味）**：${referenceLock.reject.join("；")}`,
    ``,
    `## 2. 推荐复用组件（${framework} 真实导出 · 共 ${components.length} 项）`,
    ...components.map((c) => `- \`${c.name}\` (\`${c.importPath}\`, layer: \`${c.layer}\`) — ${c.purpose}`),
    ``,
    `## 3. 样式接入层`,
    `- 推荐样式层：${[...styleLayers].map((l) => `\`@ai-design-system/styles/${l}.css\``).join(" → ")}（Tailwind v4 宿主使用 \`${pkgMeta.layeredStyles}\`）`,
    ``,
    `## 4. Decision Ledger（设计决策台账模板）`,
    `| ${decisionLedgerColumns.join(" | ")} |`,
    `| --- | --- | --- | --- |`,
    `| 色彩与表面角色 | ${design} tokens | 60/30/10 中性/层级/强调分离 | 保持信息主次与明暗对比度 >= 4.5:1 |`,
    ``,
    `## 5. Anti-AI-Slop 交付门禁`,
    ...antiAiSlopChecklist.map((item) => `- [ ] ${item}`),
  ];
  const prompt = briefLines.join("\n");
  if (raw) console.log(prompt);
  else
    output({
      state: "matched",
      framework,
      package: pkgMeta,
      page,
      design,
      referenceLock,
      antiAiSlopChecklist,
      decisionLedgerColumns,
      styleLayers: [...styleLayers],
      components,
      prompt,
    });
  process.exit(0);
}
if (!query) fail("invalid", `${command} needs a query`);
if (command === "show" || command === "prompt") {
  const item = items.find((x) => x.name === query || x.id === query);
  if (!item)
    fail(
      "unavailable",
      `${framework}:${query} is not exported.`,
      {
        related: manifest.items
          .filter((x) => x.name === query)
          .map((x) => x.id),
      },
      3,
    );
  if (command === "show") {
    output({ state: "matched", package: manifest.packages[framework], item });
    process.exit(0);
  }
  const pkgPrefix = framework === "vue" ? "@ai-design-system/ui" : "@ai-design-system/react";
  const styleImports = [
    "@ai-design-system/tokens/tokens.css",
    "@ai-design-system/styles/core.css",
    "@ai-design-system/styles/languages.css",
  ];
  if (item.layer && ["ai", "effects", "studio"].includes(item.layer))
    styleImports.push(`@ai-design-system/styles/${item.layer}.css`);
  const importPath = item.importPath ?? item.package;
  const lines = [
    `# AI-Design-System 组件迁移配方：${item.name} (${item.id})`,
    `- 适用框架：${framework}（包：${item.package} v${item.version}）`,
    `- 用途：${item.purpose ?? item.name}`,
    `- 组件导入：\`import { ${item.name} } from '${importPath}'\``,
    `- 样式层导入：${styleImports.map((s) => `\`${s}\``).join("、")}`,
    `- 真实 API 摘要（严禁编造未导出属性）：`,
  ];
  if (item.kind === "component") {
    const propsText = item.props?.length
      ? item.props
          .map(
            (p) =>
              `\`${p.name}${p.required ? "" : "?"}: ${p.type}\``,
          )
          .join("；")
      : "无";
    lines.push(`  - Props：${propsText}`);
    if (item.models?.length)
      lines.push(
        `  - v-model：${item.models.map((m) => `\`${m.prop}\` / \`${m.event}\``).join("、")}`,
      );
    if (item.events?.length)
      lines.push(
        `  - Events：${item.events.map((e) => `\`${e.name}\``).join("、")}`,
      );
    if (item.slots?.length)
      lines.push(
        `  - Slots：${item.slots.map((s) => `\`${s.name}\``).join("、")}`,
      );
    if (item.nativeProps) lines.push(`  - 原生透传：${item.nativeProps}`);
    lines.push(
      `  - 已知边界（limits）：${item.limits?.length ? item.limits.join("；") : "无特殊限制"}`,
    );
    if (item.examples?.length)
      lines.push(
        `  - 参考示例：${item.examples.map((e) => `\`${e}\``).join("、")}`,
      );
  } else {
    lines.push(
      `  - 导出签名：${item.signatures?.length ? item.signatures.join("；") : item.kind}`,
    );
  }
  lines.push(
    `- 迁移与主题自适应约束：`,
    `  1. 先探测宿主现有框架、样式入口与 UiTheme 配置，复用宿主已选 visual language 与语义 CSS tokens，按前景/背景及状态角色检查对比度，禁止硬编码颜色、圆角或覆盖基础字号；若宿主使用 Tailwind CSS v4，可直接导入 \`${pkgPrefix}/layered.css\` 保留 utilities 优先级，挂在 \`html.ui-theme\` 时不会篡改 \`1rem\`。`,
    `  2. 遵循固定图标容器档位（16/24/32/40px）、4/8px 间距网格、同心圆角（max(0px, outerRadius - padding)）与行内图标对齐首行文字中心。`,
    `  3. 多语言长译文采用按钮自适应增宽、操作栏折行或 block 按钮增高，禁止缩小字号硬塞；完整接入 empty / pending / error / recovery 状态机并保持键盘导航与 prefers-reduced-motion 可用。`,
    `  4. 遵守 Token 角色保护与反 AI 味检查：60/30/10 分布、单组件至多 2 色、CTA 强调色禁铺大背景、左侧彩条仅表达真实状态，标题保持 text-wrap: balance 与 :focus-visible。`,
  );
  const prompt = lines.join("\n");
  if (raw) console.log(prompt);
  else
    output({
      state: "matched",
      framework,
      package: manifest.packages[framework],
      id: item.id,
      name: item.name,
      layer: item.layer ?? null,
      importPath,
      styleImports,
      prompt,
    });
  process.exit(0);
}
const words = query.toLowerCase().split(/\s+/),
  matches = items.filter(
    (item) =>
      item.kind === "component" &&
      words.every((word) =>
        [item.name, item.purpose, item.layer ?? "", ...item.keywords]
          .join(" ")
          .toLowerCase()
          .includes(word),
      ),
  );
if (!matches.length)
  fail(
    "unavailable",
    "No matching component. Try another term or inspect the framework list.",
    { framework, ...(layer ? { layer } : {}), query },
    3,
  );
output({
  state: "matched",
  framework,
  ...(layer ? { layer } : {}),
  items: matches.map(({ id, name, layer: itemLayer, importPath, purpose, source, examples, limits }) => ({
    id,
    name,
    layer: itemLayer,
    importPath,
    purpose,
    source,
    examples,
    limits,
  })),
});
