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
const allowed = ["find", "show", "list", "prompt", "doctor"];
if (!allowed.includes(command))
  fail(
    "invalid",
    "Usage: npm run ui -- <find|show|list|prompt> --framework <vue|react> [--layer <core|ai|effects|studio>] [--raw] [query]; npm run ui -- doctor",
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
if (raw && command !== "prompt")
  fail("invalid", "--raw is only supported with prompt");
if (args.some((x) => x.startsWith("--"))) fail("invalid", "Unknown argument");
const query = args.join(" ").trim(),
  items = manifest.items.filter(
    (x) => x.framework === framework && (!layer || x.layer === layer),
  );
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
  const styleImports = [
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
    `  1. 复用宿主当前已选的 visual language 与语义 CSS tokens，禁止硬编码颜色、圆角或覆盖基础字号体系。`,
    `  2. 必须完整接入目标页面的真实状态机：empty / pending / error / recovery，禁止用定时器模拟业务终态。`,
    `  3. 保持键盘导航、可见焦点环与 \`prefers-reduced-motion\` 降级可用。`,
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
