import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { gzipSync } from "node:zlib";
import path from "node:path";
import { root, manifestPath, inputHashes } from "./build-registry.mjs";
const args = process.argv.slice(2),
  command = args.shift(),
  output = (value) => console.log(JSON.stringify(value, null, 2));
function fail(state, message, detail, code = 2) {
  output({ state, message, ...detail });
  process.exit(code);
}
const allowed = ["find", "show", "list", "prompt", "install", "brief", "sync", "doctor", "audit"];
if (!allowed.includes(command))
  fail(
    "invalid",
    "Usage: npm run ui -- <find|show|list|prompt|install|brief> --framework <vue|react> [--layer <core|ai|effects|studio>] [--dir vendor] [--page <landing|admin|settings|ai|auth>] [--design <name>] [--raw] [query]; npm run ui -- sync --target <dir> [--mode <tgz|css>] [--framework <vue|react>] [--dry-run]; npm run ui -- audit [targetPath] [--raw]; npm run ui -- doctor",
  );
if (command === "audit") {
  const auditRawAt = args.indexOf("--raw"),
    auditRaw = auditRawAt >= 0;
  if (auditRawAt >= 0) args.splice(auditRawAt, 1);
  if (args.some((x) => x.startsWith("--"))) fail("invalid", "Unknown argument");
  if (args.length > 1) fail("invalid", "audit accepts at most one target path");
  const targetInput = args[0] ?? "apps/catalog/src/cases";
  const resolvedTarget = path.resolve(root, targetInput);
  if (!existsSync(resolvedTarget))
    fail("invalid", `Audit target does not exist: ${targetInput}`);
  const slashPath = (p) => p.replaceAll("\\", "/");
  const formatFile = (absFile) => {
    const rel = path.relative(root, absFile);
    return rel && !rel.startsWith("..") && !path.isAbsolute(rel)
      ? slashPath(rel)
      : slashPath(absFile);
  };
  const files = [];
  const walkAudit = (entryPath) => {
    const st = statSync(entryPath);
    if (st.isDirectory()) {
      for (const d of readdirSync(entryPath, { withFileTypes: true })) {
        if (["node_modules", "dist", ".git"].includes(d.name)) continue;
        walkAudit(path.join(entryPath, d.name));
      }
    } else if (/\.(vue|tsx|ts|css)$/i.test(entryPath)) {
      files.push(entryPath);
    }
  };
  walkAudit(resolvedTarget);
  files.sort((a, b) => formatFile(a).localeCompare(formatFile(b)));
  const lineRules = [
    {
      rule: "hardcoded-indigo-violet",
      regex: /#(?:6366f1|8b5cf6)\b/i,
      suggestion: "改用 var(--ui-accent) / var(--ui-accent-soft) 等主题 Token，保持多色板切换一致性。",
    },
    {
      rule: "banned-marketing-filler",
      regex:
        /\b(?:revolutionize|supercharge|world[\s-]class|effortless|cutting[\s-]edge|transform your workflow|take it to the next level|harness the power)\b/i,
      suggestion: "替换为真实具体的功能或数据描述，避免空洞营销套话。",
    },
    {
      rule: "black-font-weight",
      regex: /font-weight\s*:\s*900\b|\bfont-black\b/,
      suggestion: "建议改用 600–700 字重配合合理字号层级，保持正文与标题清晰收敛。",
    },
    {
      rule: "raw-window-alert",
      regex: /\bwindow\.alert\s*\(/,
      suggestion: "改用 useToast() 或 UiAlert / UiDialog 呈现非阻塞、可访问的状态提示。",
    },
    {
      rule: "css-transition-all",
      regex: /\btransition\s*:\s*all\b|\btransition-all\b/,
      suggestion: "显式指定需要过渡的合成器属性（如 transform、opacity），避免 transition: all 触发布局重算。",
    },
    {
      rule: "inline-hardcoded-color",
      regex:
        /(?:style\s*=\s*["'][^"']*(?:color|background(?:-color)?)\s*:\s*#(?:fff(?:fff)?|000(?:000)?)\b|(?:color|backgroundColor|background)\s*:\s*["']#(?:fff(?:fff)?|000(?:000)?)\b)/i,
      suggestion: "行内样式禁止写死纯白/纯黑颜色，请改用 var(--ui-surface) / var(--ui-text) 以支持深浅色切换。",
    },
    {
      rule: "important-ui-override",
      regex: /\.ui-[a-z0-9_-]+[^}]*!important/i,
      suggestion: "不要用 !important 强行覆盖 .ui-* 类样式，请通过 --ui-* CSS 变量或 UiTheme 属性定制。",
    },
    {
      rule: "excessive-backdrop-blur",
      regex: /backdrop-filter\s*:[^;]*blur\(\s*(?:[3-9]\d|[1-9]\d{2,})px/i,
      suggestion: "避免 30px 以上超大半径 backdrop-filter 模糊，建议改用 material=\"frosted\" 或 <=16px 模糊。",
    },
  ];
  const issues = [];
  for (const absFile of files) {
    const content = readFileSync(absFile, "utf8");
    const lines = content.split(/\r?\n/);
    const fileLabel = formatFile(absFile);
    lines.forEach((lineText, idx) => {
      for (const { rule, regex, suggestion } of lineRules) {
        if (regex.test(lineText)) {
          issues.push({
            file: fileLabel,
            line: idx + 1,
            rule,
            suggestion,
            snippet: lineText.trim().slice(0, 140),
          });
        }
      }
    });
    if (!/\brequestAnimationFrame\b/.test(content)) {
      const scrollRegex = /addEventListener\s*\(\s*['"]scroll['"]/g;
      let match;
      while ((match = scrollRegex.exec(content)) !== null) {
        const lineNum = content.slice(0, match.index).split(/\r?\n/).length;
        issues.push({
          file: fileLabel,
          line: lineNum,
          rule: "unthrottled-scroll-listener",
          suggestion: "使用 passive: true 并配合 requestAnimationFrame 合并同帧滚动读取。",
          snippet: (lines[lineNum - 1] ?? match[0]).trim().slice(0, 140),
        });
      }
    }
  }
  const state = issues.length ? "warn" : "clean";
  const displayTarget = formatFile(resolvedTarget);
  const report = {
    state,
    target: displayTarget,
    scannedFiles: files.length,
    issueCount: issues.length,
    issues,
  };
  if (auditRaw) {
    const mdLines = [
      `# OHLao Craft UI 审美门禁报告（ui audit）`,
      `- 状态：\`${state}\``,
      `- 扫描目标：\`${displayTarget}\``,
      `- 扫描文件数：${files.length}`,
      `- 发现问题数：${issues.length}`,
    ];
    if (issues.length) {
      mdLines.push("", "## 违规明细");
      for (const issue of issues) {
        mdLines.push(
          `- **[${issue.rule}]** \`${issue.file}:${issue.line}\` — \`${issue.snippet}\`（建议：${issue.suggestion}）`,
        );
      }
    }
    console.log(mdLines.join("\n"));
  } else {
    output(report);
  }
  process.exit(issues.length ? 1 : 0);
}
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
  const collectJsFiles = (dirPath) => {
    if (!existsSync(dirPath)) return [];
    const out = [];
    const walk = (p) => {
      for (const entry of readdirSync(p, { withFileTypes: true })) {
        const full = path.join(p, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (entry.name.endsWith(".js")) out.push(full);
      }
    };
    walk(dirPath);
    return out.sort();
  };
  const budgetSpecs = [
    { id: "tokens/tokens.css", files: [path.join(root, "packages/tokens/tokens.css")], maxRawBytes: 36 * 1024, maxGzipBytes: 10 * 1024 },
    { id: "styles/core.css", files: [path.join(root, "packages/styles/core.css")], maxRawBytes: 200 * 1024, maxGzipBytes: 36 * 1024 },
    { id: "styles/languages.css", files: [path.join(root, "packages/styles/languages.css")], maxRawBytes: 64 * 1024, maxGzipBytes: 14 * 1024 },
    { id: "styles/effects.css", files: [path.join(root, "packages/styles/effects.css")], maxRawBytes: 64 * 1024, maxGzipBytes: 14 * 1024 },
    { id: "styles/ai.css", files: [path.join(root, "packages/styles/ai.css")], maxRawBytes: 56 * 1024, maxGzipBytes: 12 * 1024 },
    { id: "effects/index.js", files: [path.join(root, "packages/effects/index.js")], maxRawBytes: 72 * 1024, maxGzipBytes: 20 * 1024 },
    { id: "stream/index.js", files: [path.join(root, "packages/stream/index.js")], maxRawBytes: 16 * 1024, maxGzipBytes: 6 * 1024 },
    { id: "ui/dist/*.js", files: collectJsFiles(path.join(root, "packages/ui/dist")), maxRawBytes: 512 * 1024, maxGzipBytes: 130 * 1024 },
    { id: "react/dist/**/*.js", files: collectJsFiles(path.join(root, "packages/react/dist")), maxRawBytes: 480 * 1024, maxGzipBytes: 120 * 1024 },
  ];
  const missingArtifacts = budgetSpecs
    .filter((spec) => spec.files.length === 0 || spec.files.some((f) => !existsSync(f)))
    .map((spec) => spec.id);
  if (missingArtifacts.length) {
    fail(
      "stale",
      "Missing built package artifacts for bundle budget check. Run npm run build:registry first.",
      { missingArtifacts },
      4,
    );
  }
  const budgetItems = budgetSpecs.map((spec) => {
    const buffers = spec.files.map((f) => readFileSync(f));
    const combined = Buffer.concat(buffers);
    const rawBytes = combined.byteLength;
    const gzipBytes = gzipSync(combined).byteLength;
    const withinBudget = rawBytes <= spec.maxRawBytes && gzipBytes <= spec.maxGzipBytes;
    return {
      id: spec.id,
      rawBytes,
      maxRawBytes: spec.maxRawBytes,
      gzipBytes,
      maxGzipBytes: spec.maxGzipBytes,
      withinBudget,
    };
  });
  const violations = budgetItems.filter((item) => !item.withinBudget);
  if (violations.length) {
    fail(
      "budget-exceeded",
      "Core bundle size budget exceeded.",
      { violations, items: budgetItems },
      1,
    );
  }
  output({
    state: "ready",
    components: manifest.items.filter((x) => x.kind === "component").length,
    packages: manifest.packages,
    platforms: manifest.platforms,
    optionalPacks: manifest.optionalPacks,
    bundleBudgets: {
      status: "ok",
      items: budgetItems,
    },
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
const targetAt = args.indexOf("--target"),
  targetArg = targetAt < 0 ? undefined : args[targetAt + 1];
if (targetAt >= 0) args.splice(targetAt, 2);
if (targetAt >= 0 && command !== "sync")
  fail("invalid", "--target is only supported with sync");
const modeAt = args.indexOf("--mode"),
  modeArg = modeAt < 0 ? "tgz" : args[modeAt + 1];
if (modeAt >= 0) args.splice(modeAt, 2);
if (modeAt >= 0 && command !== "sync")
  fail("invalid", "--mode is only supported with sync");
if (!["tgz", "css"].includes(modeArg))
  fail("invalid", "Sync --mode must be tgz or css.");
const dryRunAt = args.indexOf("--dry-run"),
  dryRun = dryRunAt >= 0;
if (dryRunAt >= 0) args.splice(dryRunAt, 1);
if (dryRun && command !== "sync")
  fail("invalid", "--dry-run is only supported with sync");
if (command === "sync") {
  if (!targetArg || targetArg.startsWith("--"))
    fail("invalid", "sync requires --target <dir>");
  if (args.some((x) => x.startsWith("--"))) fail("invalid", "Unknown argument");
  if (args.length) fail("invalid", "sync takes no positional query");
  const resolvedTarget = path.resolve(root, targetArg);
  if (modeArg === "css") {
    const tokensVersion = JSON.parse(
      readFileSync(path.join(root, "packages", "tokens", "package.json"), "utf8"),
    ).version;
    const stylesVersion = JSON.parse(
      readFileSync(path.join(root, "packages", "styles", "package.json"), "utf8"),
    ).version;
    const copies = [
      {
        from: path.join(root, "packages", "tokens", "tokens.css"),
        to: path.join(resolvedTarget, "tokens.css"),
        name: "tokens.css",
      },
      ...["core.css", "languages.css", "effects.css", "ai.css"].map((name) => ({
        from: path.join(root, "packages", "styles", name),
        to: path.join(resolvedTarget, name),
        name,
      })),
    ];
    const langDir = path.join(root, "packages", "styles", "languages");
    const langFiles = existsSync(langDir)
      ? readdirSync(langDir)
          .filter((f) => f.endsWith(".css"))
          .sort()
      : [];
    for (const file of langFiles) {
      copies.push({
        from: path.join(langDir, file),
        to: path.join(resolvedTarget, "languages", file),
        name: `languages/${file}`,
      });
    }
    const missing = copies.filter((c) => !existsSync(c.from)).map((c) => c.name);
    if (missing.length) {
      fail("stale", "Missing built style assets. Run npm run build:styles first.", { missing }, 4);
    }
    let commitShort = "local";
    try {
      commitShort = execFileSync("git", ["rev-parse", "--short", "HEAD"], {
        cwd: root,
        encoding: "utf8",
      }).trim();
    } catch {
      commitShort = "local";
    }
    const versionText = [
      `@ai-design-system/tokens ${tokensVersion}`,
      `@ai-design-system/styles ${stylesVersion}`,
      "License: MIT",
      `Source: https://github.com/margetrp-hub/AI-Design-System (${commitShort})`,
      `Files: tokens.css, core.css, languages.css, effects.css, ai.css`,
      "",
    ].join("\n");
    if (!dryRun) {
      mkdirSync(path.join(resolvedTarget, "languages"), { recursive: true });
      for (const item of copies) cpSync(item.from, item.to);
      writeFileSync(path.join(resolvedTarget, "VERSION.txt"), versionText, "utf8");
    }
    output({
      state: dryRun ? "dry-run" : "synced",
      mode: "css",
      version: stylesVersion,
      target: resolvedTarget,
      files: copies.map((c) => c.name),
      versionFile: "VERSION.txt",
    });
    process.exit(0);
  }
  if (!framework)
    fail("invalid", "sync --mode tgz requires --framework vue or --framework react");
  if (!["vue", "react"].includes(framework))
    fail(
      "unavailable",
      `No direct ${framework} adapter.`,
      { platform: manifest.platforms[framework] ?? null },
      3,
    );
  const pkgMeta = manifest.packages[framework];
  const version = pkgMeta.version;
  const names = ["tokens", "styles", "effects", "stream", framework === "vue" ? "ui" : "react"];
  const tarballs = names.map((name) => `ai-design-system-${name}-${version}.tgz`);
  const packsDir = path.join(root, "dist", "packs");
  const missing = tarballs.filter((file) => !existsSync(path.join(packsDir, file)));
  if (!dryRun && missing.length) {
    fail(
      "stale",
      `Missing packed tarballs in dist/packs. Run npm run pack:${framework === "vue" ? "ui" : "react"} (or pack:all) first.`,
      { missing },
      4,
    );
  }
  const existing = existsSync(resolvedTarget)
    ? readdirSync(resolvedTarget).filter((file) => /^ai-design-system-.*\.tgz$/.test(file))
    : [];
  const prefix = `./${path.relative(path.dirname(resolvedTarget), resolvedTarget).replaceAll("\\", "/") || "vendor"}/`;
  const pnpmOverrides = Object.fromEntries(
    names.map((name, idx) => [`@ai-design-system/${name}`, `file:${prefix}${tarballs[idx]}`]),
  );
  if (!dryRun) {
    mkdirSync(resolvedTarget, { recursive: true });
    for (const staleFile of existing) {
      rmSync(path.join(resolvedTarget, staleFile), { force: true });
    }
    for (const file of tarballs) {
      cpSync(path.join(packsDir, file), path.join(resolvedTarget, file));
    }
  }
  output({
    state: dryRun ? "dry-run" : "synced",
    mode: "tgz",
    framework,
    version,
    target: resolvedTarget,
    removed: existing,
    copied: tarballs,
    pnpmOverrides,
  });
  process.exit(0);
}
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
  "glass",
  "geist",
  "carbon",
  "atelier",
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
    `# OHLao Craft UI 离线包安装配方（${framework} v${version}）`,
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
    ai: "geist",
    auth: "geist",
  };
  const design = designArg ?? defaultDesignByPage[page];
  const recommendedByPage = {
    landing: ["UiTheme", "UiBackdrop", "UiCtaBand", "UiSiteFooter", "UiButton", "UiBadge", "UiMotionSurface"],
    admin: ["UiTheme", "UiStatCard", "UiFilterBar", "UiDateRangePicker", "UiDataTable", "UiPagination", "UiTabs", "UiDialog", "UiDrawer", "UiPopconfirm", "UiAlert", "UiBadge", "UiMetadataList"],
    settings: ["UiTheme", "UiSettingsSection", "UiInput", "UiSelect", "UiSwitch", "UiRadioGroup", "UiNumberInput", "UiButton", "UiAlert"],
    ai: ["UiTheme", "UiAgentShell", "UiAgentPlanBar", "UiChatMessage", "UiThinkingBlock", "UiCodeBlock", "UiSlashCommandMenu", "UiMessageFeedback", "UiApprovalCard", "UiCitationList", "UiAiComposer", "UiAiSuggestion", "UiToolActivity", "UiTaskLog"],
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
    `- 推荐样式层：${[...styleLayers].map((l) => `\`@ai-design-system/styles/${l}.css\``).join(" → ")}（Tailwind v4 宿主使用 \`${pkgMeta.layeredStyles}\`）；**6 套主力视觉语言**（\`base\` / \`geist\` / \`astryx\` / \`carbon\` / \`atelier\` / \`glass\`）均支持单语言按需引入 \`@ai-design-system/styles/languages/<name>.css\`，\`skins\` 为兼容别名层。`,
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
    `# OHLao Craft UI 组件迁移配方：${item.name} (${item.id})`,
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
