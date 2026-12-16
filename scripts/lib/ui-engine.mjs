import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { gzipSync } from "node:zlib";
import path from "node:path";
import { root, manifestPath, inputHashes } from "../build-registry.mjs";

export const VALID_FRAMEWORKS = ["vue", "react"];
export const VALID_LAYERS = ["core", "ai", "effects", "studio"];
export const VALID_PAGES = ["landing", "admin", "settings", "ai", "auth"];
export const VALID_DESIGNS = [
  "base",
  "ios",
  "material",
  "glass",
  "geist",
  "carbon",
  "atelier",
  "astryx",
  "brutal",
  "nexus",
  "bento",
  "obsidian",
];
export const VALID_SYNC_MODES = ["tgz", "css", "workspace"];

export function okResult(payload, rawText = undefined, exitCode = 0) {
  return rawText !== undefined
    ? { exitCode, payload, rawText }
    : { exitCode, payload };
}

export function failResult(state, message, detail = undefined, exitCode = 2) {
  return {
    exitCode,
    payload: {
      state,
      message,
      ...(detail && typeof detail === "object" ? detail : {}),
    },
  };
}

export const slashPath = (p) => p.replaceAll("\\", "/");

export function formatRepoPath(absFile) {
  const rel = path.relative(root, absFile);
  return rel && !rel.startsWith("..") && !path.isAbsolute(rel)
    ? slashPath(rel)
    : slashPath(absFile);
}

export function collectTargetFiles(resolvedTarget, extPattern = /\.(vue|tsx|ts|css)$/i) {
  const files = [];
  const walk = (entryPath) => {
    const st = statSync(entryPath);
    if (st.isDirectory()) {
      for (const d of readdirSync(entryPath, { withFileTypes: true })) {
        if (["node_modules", "dist", ".git"].includes(d.name)) continue;
        walk(path.join(entryPath, d.name));
      }
    } else if (extPattern.test(entryPath)) {
      files.push(entryPath);
    }
  };
  walk(resolvedTarget);
  files.sort((a, b) => formatRepoPath(a).localeCompare(formatRepoPath(b)));
  return files;
}

export function loadFreshManifest() {
  if (!existsSync(manifestPath)) {
    return {
      error: failResult("stale", "Missing registry. Run npm run build:registry.", undefined, 4),
    };
  }
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  const current = inputHashes();
  const changed = [...new Set([...Object.keys(current), ...Object.keys(manifest.inputs)])].filter(
    (file) => current[file] !== manifest.inputs[file],
  );
  if (changed.length) {
    return {
      error: failResult("stale", "Source changed. Run npm run build:registry, then retry.", { changed }, 4),
    };
  }
  return { manifest };
}

function validateFramework(manifest, framework, missingMsg = "Specify --framework vue or --framework react; APIs differ.") {
  if (!framework) {
    return failResult("invalid", missingMsg);
  }
  if (!VALID_FRAMEWORKS.includes(framework)) {
    return failResult(
      "unavailable",
      `No direct ${framework} adapter.`,
      { platform: manifest.platforms[framework] ?? null },
      3,
    );
  }
  return null;
}

function validateLayer(layer) {
  if (layer && !VALID_LAYERS.includes(layer)) {
    return failResult("invalid", "Layer must be one of: core, ai, effects, studio.");
  }
  return null;
}

const AUDIT_LINE_RULES = [
  {
    rule: "hardcoded-indigo-violet",
    priority: "medium",
    category: "aesthetics",
    regex: /#(?:6366f1|8b5cf6)\b/i,
    suggestion: "改用 var(--ui-accent) / var(--ui-accent-soft) 等主题 Token，保持多色板切换一致性。",
    expectedBenefit: "消除无品牌依据的默认紫蓝硬编码，确保 11 套调色板无缝切换。",
    fixable: false,
  },
  {
    rule: "banned-marketing-filler",
    priority: "low",
    category: "aesthetics",
    regex:
      /\b(?:revolutionize|supercharge|world[\s-]class|effortless|cutting[\s-]edge|transform your workflow|take it to the next level|harness the power)\b/i,
    suggestion: "替换为真实具体的功能或数据描述，避免空洞营销套话。",
    expectedBenefit: "提升界面文案真实感与专业可信度。",
    fixable: false,
  },
  {
    rule: "black-font-weight",
    priority: "medium",
    category: "aesthetics",
    regex: /font-weight\s*:\s*900\b|\bfont-black\b/,
    suggestion: "建议改用 600–700 字重配合合理字号层级，保持正文与标题清晰收敛。",
    expectedBenefit: "收敛标题字重层级，避免 CJK/拉丁字体过粗发虚。",
    fixable: true,
  },
  {
    rule: "raw-window-alert",
    priority: "medium",
    category: "aesthetics",
    regex: /\bwindow\.alert\s*\(/,
    suggestion: "改用 useToast() 或 UiAlert / UiDialog 呈现非阻塞、可访问的状态提示。",
    expectedBenefit: "消除阻塞式浏览器原生弹窗，保持键盘焦点与无障碍体验。",
    fixable: false,
  },
  {
    rule: "css-transition-all",
    priority: "high",
    category: "performance",
    regex: /\btransition\s*:\s*all\b|\btransition-all\b/,
    suggestion: "显式指定需要过渡的合成器属性（如 color, background-color, border-color, transform, opacity），避免 transition: all 触发布局重算。",
    expectedBenefit: "避免布局与绘制属性全量过渡，降低主线程重排开销与 INP 抖动。",
    fixable: true,
  },
  {
    rule: "inline-hardcoded-color",
    priority: "high",
    category: "theme",
    regex:
      /(?:style\s*=\s*["'][^"']*(?:color|background(?:-color)?)\s*:\s*#(?:fff(?:fff)?|000(?:000)?)\b|(?:color|backgroundColor|background)\s*:\s*["']#(?:fff(?:fff)?|000(?:000)?)\b)/i,
    suggestion: "行内样式禁止写死纯白/纯黑颜色，请改用 var(--ui-surface) / var(--ui-text) 以支持深浅色切换。",
    expectedBenefit: "避免深色/高对比主题下出现文字隐身或刺眼纯白块。",
    fixable: false,
  },
  {
    rule: "important-ui-override",
    priority: "medium",
    category: "theme",
    regex: /\.ui-[a-z0-9_-]+[^}]*!important/i,
    suggestion: "不要用 !important 强行覆盖 .ui-* 类样式，请通过 --ui-* CSS 变量或 UiTheme 属性定制。",
    expectedBenefit: "恢复样式层叠优先级与主题动态切换能力。",
    fixable: false,
  },
  {
    rule: "excessive-backdrop-blur",
    priority: "high",
    category: "performance",
    regex: /backdrop-filter\s*:[^;]*blur\(\s*(?:[3-9]\d|[1-9]\d{2,})px/i,
    suggestion: "避免 30px 以上超大半径 backdrop-filter 模糊，建议改用 material=\"frosted\" 或 <=16px 模糊。",
    expectedBenefit: "显著降低 GPU 离屏合成与大面积模糊渲染耗时。",
    fixable: true,
  },
  {
    rule: "theme-token-override-risk",
    priority: "high",
    category: "theme",
    regex: /--ui-[a-z0-9-]+\s*:[^;]*!important/i,
    suggestion: "禁止用 !important 强行覆盖 --ui-* Token 变量，请通过 UiTheme 或 --ui-palette / --ui-mode 切换，避免破坏多配色与深色模式。",
    expectedBenefit: "消除强权重覆写导致的多配色失效与深色可读性崩塌。",
    fixable: false,
  },
];

const OPTIMIZE_EXTRA_LINE_RULES = [
  {
    rule: "hardcoded-ui-token-override",
    priority: "high",
    category: "theme",
    regex: /--ui-(?:canvas|surface|raised|soft|text|muted|border|accent|on-accent)\s*:\s*(?:#[0-9a-f]{3,8}|rgba?\s*\()/i,
    suggestion: "禁止在消费端用固定色值覆写基础 --ui-* 变量，请通过 UiTheme 或 --ui-palette / --ui-mode 切换，避免破坏多配色与深色模式。",
    expectedBenefit: "消除后加载 CSS 覆盖导致的多配色失效与深色可读性崩塌。",
    fixable: false,
    skipDemoCaseScope: true,
  },
  {
    rule: "full-bundle-style-import",
    priority: "high",
    category: "performance",
    regex: /@ai-design-system\/(?:ui|react)\/style\.css|@ai-design-system\/styles\/(?:style|languages)\.css/,
    suggestion:
      "全量样式入口会打包全部视觉语言。宿主若使用 Tailwind v4 建议改用 @ai-design-system/<ui|react>/layered.css，或按需引入 core.css + 单语言切片 @ai-design-system/styles/languages/<name>.css。",
    expectedBenefit: "减少 60%–80% 未使用视觉语言 CSS 体积，并避免 Tailwind v4 层叠冲突。",
    fixable: false,
  },
  {
    rule: "container-opacity-dimming",
    priority: "medium",
    category: "aesthetics",
    regex: /(?:card|panel|row|list|item|container|section)[^{};]*\{[^}]*opacity\s*:\s*0?\.[3-7]\d*|style\s*=\s*["'][^"']*opacity\s*:\s*0?\.[3-7]\d*|\bopacity-(?:40|50|60|70)\b/i,
    suggestion: "非禁用态容器避免直接设置 0.3–0.7 不透明度来弱化文本，请改用 var(--ui-muted) 与 var(--ui-soft) 区分信息层级。",
    expectedBenefit: "防止整体透明度折损对比度，确保正文与辅助文字均满足 WCAG AA (>=4.5:1)。",
    fixable: false,
  },
  {
    rule: "linear-ui-transition",
    priority: "medium",
    category: "aesthetics",
    regex: /\btransition\s*:[^;\n]*\blinear\b/i,
    excludeRegex: /\b(?:progress|marquee|spin|wave|orb|ticker|linear-gradient|animation)\b/i,
    suggestion: "UI 交互过渡避免使用机械匀速 linear 缓动，请改用 var(--ui-ease-out) 与 <=200ms 时长（进度条/跑马灯/旋转加载器等连续动画除外）。",
    expectedBenefit: "消除机械生硬的匀速感，对齐自然起停加速减速韵律。",
    fixable: true,
  },
];

function scanLinesAndScroll(files, lineRules) {
  const issues = [];
  for (const absFile of files) {
    const content = readFileSync(absFile, "utf8");
    const lines = content.split(/\r?\n/);
    const fileLabel = formatRepoPath(absFile);
    let inDemoCaseBlock = false;
    let demoCaseDepth = 0;
    lines.forEach((lineText, idx) => {
      if (!inDemoCaseBlock && /\[data-case\s*=/.test(lineText) && lineText.includes("{")) {
        inDemoCaseBlock = true;
        demoCaseDepth = 0;
      }
      if (inDemoCaseBlock) {
        const opens = (lineText.match(/\{/g) ?? []).length;
        const closes = (lineText.match(/\}/g) ?? []).length;
        demoCaseDepth += opens - closes;
      }
      for (const spec of lineRules) {
        if (spec.skipDemoCaseScope && inDemoCaseBlock) continue;
        if (spec.excludeRegex && spec.excludeRegex.test(lineText)) continue;
        if (spec.regex.test(lineText)) {
          issues.push({
            file: fileLabel,
            line: idx + 1,
            rule: spec.rule,
            priority: spec.priority,
            category: spec.category,
            suggestion: spec.suggestion,
            expectedBenefit: spec.expectedBenefit,
            fixable: spec.fixable,
            snippet: lineText.trim().slice(0, 140),
          });
        }
      }
      if (inDemoCaseBlock && demoCaseDepth <= 0) {
        inDemoCaseBlock = false;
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
          priority: "high",
          category: "performance",
          suggestion: "使用 passive: true 并配合 requestAnimationFrame 合并同帧滚动读取。",
          expectedBenefit: "消除未节流滚动监听对主线程帧率的阻塞。",
          fixable: false,
          snippet: (lines[lineNum - 1] ?? match[0]).trim().slice(0, 140),
        });
      }
    }
  }
  return issues;
}

export function runAudit({ targetPath = "apps/catalog/src/cases" } = {}) {
  const resolvedTarget = path.resolve(root, targetPath);
  if (!existsSync(resolvedTarget)) {
    return failResult("invalid", `Audit target does not exist: ${targetPath}`);
  }
  const files = collectTargetFiles(resolvedTarget);
  const rawFindings = scanLinesAndScroll(files, AUDIT_LINE_RULES);
  const issues = rawFindings.map(({ file, line, rule, suggestion, snippet }) => ({
    file,
    line,
    rule,
    suggestion,
    snippet,
  }));
  const state = issues.length ? "warn" : "clean";
  const displayTarget = formatRepoPath(resolvedTarget);
  const report = {
    state,
    target: displayTarget,
    scannedFiles: files.length,
    issueCount: issues.length,
    issues,
  };
  const mdLines = [
    "# OHLao Craft UI 审美门禁报告（ui audit）",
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
  return okResult(report, mdLines.join("\n"), issues.length ? 1 : 0);
}

const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };
const SAFE_TRANSITION_PROPS = "color, background-color, border-color, transform, opacity";

function applySafeLineFixes(lineText) {
  let next = lineText;
  const lineChanges = [];

  if (/font-weight\s*:\s*900\b/.test(next)) {
    const replaced = next.replace(/font-weight\s*:\s*900\b/g, "font-weight: 700");
    if (replaced !== next) {
      lineChanges.push({ rule: "black-font-weight", before: next.trim(), after: replaced.trim() });
      next = replaced;
    }
  }
  if (/\bfont-black\b/.test(next)) {
    const replaced = next.replace(/\bfont-black\b/g, "font-bold");
    if (replaced !== next) {
      lineChanges.push({ rule: "black-font-weight", before: next.trim(), after: replaced.trim() });
      next = replaced;
    }
  }
  if (/\btransition\s*:\s*all\b/.test(next)) {
    const replaced = next.replace(
      /\btransition\s*:\s*all\b(\s+[^;}\n]*)?/g,
      (_full, rest) => {
        const timing = rest ? rest.trim() : "";
        if (!timing) {
          return `transition: ${SAFE_TRANSITION_PROPS}`;
        }
        return `transition: ${SAFE_TRANSITION_PROPS.split(", ")
          .map((prop) => `${prop} ${timing}`)
          .join(", ")}`;
      },
    );
    if (replaced !== next) {
      lineChanges.push({ rule: "css-transition-all", before: next.trim(), after: replaced.trim() });
      next = replaced;
    }
  }
  if (/\btransition-all\b/.test(next)) {
    const replaced = next.replace(
      /\btransition-all\b/g,
      "transition-[color,background-color,border-color,transform,opacity]",
    );
    if (replaced !== next) {
      lineChanges.push({ rule: "css-transition-all", before: next.trim(), after: replaced.trim() });
      next = replaced;
    }
  }
  if (/backdrop-filter\s*:[^;]*blur\(\s*(?:[3-9]\d|[1-9]\d{2,})px/i.test(next)) {
    const replaced = next.replace(
      /(backdrop-filter\s*:[^;]*blur\(\s*)(?:[3-9]\d|[1-9]\d{2,})px/gi,
      "$116px",
    );
    if (replaced !== next) {
      lineChanges.push({ rule: "excessive-backdrop-blur", before: next.trim(), after: replaced.trim() });
      next = replaced;
    }
  }
  if (
    /\btransition\s*:[^;\n]*\blinear\b/i.test(next) &&
    !/\b(?:progress|marquee|spin|wave|orb|ticker|linear-gradient|animation)\b/i.test(next)
  ) {
    const replaced = next.replace(
      /(\btransition\s*:[^;\n]*?)\blinear\b/gi,
      (_full, prefix) =>
        /\d+(?:ms|s)\b/i.test(prefix)
          ? `${prefix}var(--ui-ease-out)`
          : `${prefix}180ms var(--ui-ease-out)`,
    );
    if (replaced !== next) {
      lineChanges.push({ rule: "linear-ui-transition", before: next.trim(), after: replaced.trim() });
      next = replaced;
    }
  }

  return { next, lineChanges };
}

function applySafeFileFixes(absFile) {
  const original = readFileSync(absFile, "utf8");
  const eol = original.includes("\r\n") ? "\r\n" : "\n";
  const lines = original.split(/\r?\n/);
  const changes = [];
  const nextLines = lines.map((lineText, idx) => {
    const { next, lineChanges } = applySafeLineFixes(lineText);
    for (const change of lineChanges) {
      changes.push({ line: idx + 1, ...change });
    }
    return next;
  });
  if (!changes.length) return null;
  writeFileSync(absFile, nextLines.join(eol), "utf8");
  return {
    file: formatRepoPath(absFile),
    changes,
  };
}

export function runOptimize({ targetPath = "apps/catalog/src/cases", fix = false } = {}) {
  const resolvedTarget = path.resolve(root, targetPath);
  if (!existsSync(resolvedTarget)) {
    return failResult("invalid", `Optimize target does not exist: ${targetPath}`);
  }
  const files = collectTargetFiles(resolvedTarget);
  const optimizeRules = [...OPTIMIZE_EXTRA_LINE_RULES, ...AUDIT_LINE_RULES];
  const modifiedFiles = [];
  if (fix) {
    for (const absFile of files) {
      const result = applySafeFileFixes(absFile);
      if (result) modifiedFiles.push(result);
    }
  }

  const suggestions = scanLinesAndScroll(files, optimizeRules).sort(
    (a, b) =>
      (PRIORITY_RANK[a.priority] ?? 9) - (PRIORITY_RANK[b.priority] ?? 9) ||
      a.file.localeCompare(b.file) ||
      a.line - b.line,
  );
  const fixedCount = modifiedFiles.reduce((sum, item) => sum + item.changes.length, 0);
  const summary = {
    high: suggestions.filter((s) => s.priority === "high").length,
    medium: suggestions.filter((s) => s.priority === "medium").length,
    low: suggestions.filter((s) => s.priority === "low").length,
    fixable: suggestions.filter((s) => s.fixable).length,
  };
  const expectedBenefits = [...new Set(suggestions.map((s) => s.expectedBenefit))];
  const state = fixedCount > 0 ? "fixed" : suggestions.length > 0 ? "advised" : "clean";
  const displayTarget = formatRepoPath(resolvedTarget);
  const report = {
    state,
    target: displayTarget,
    fix: Boolean(fix),
    scannedFiles: files.length,
    suggestionCount: suggestions.length,
    fixableCount: summary.fixable,
    fixedCount,
    summary,
    expectedBenefits,
    modifiedFiles,
    suggestions,
  };

  const mdLines = [
    "# OHLao Craft UI 主动优化报告（ui optimize）",
    `- 状态：\`${state}\``,
    `- 扫描目标：\`${displayTarget}\``,
    `- 扫描文件数：${files.length}`,
    `- 待优化建议：${suggestions.length}（高：${summary.high} / 中：${summary.medium} / 低：${summary.low}，可安全自动修复：${summary.fixable}）`,
    `- 已自动修复：${fixedCount} 项（涉及 ${modifiedFiles.length} 个文件）`,
  ];
  if (modifiedFiles.length) {
    mdLines.push("", "## 已应用安全重写清单");
    for (const mod of modifiedFiles) {
      for (const ch of mod.changes) {
        mdLines.push(`- \`${mod.file}:${ch.line}\` [${ch.rule}] \`${ch.before}\` → \`${ch.after}\``);
      }
    }
  }
  if (suggestions.length) {
    mdLines.push("", "## 优化建议（按影响优先级排序）");
    for (const item of suggestions) {
      const fixTag = item.fixable ? " · 可 `--fix`" : "";
      mdLines.push(
        `- **[${item.priority.toUpperCase()} · ${item.category}${fixTag}]** \`${item.file}:${item.line}\` (\`${item.rule}\`) — ${item.suggestion}｜预期收益：${item.expectedBenefit}`,
      );
    }
  }

  return okResult(report, mdLines.join("\n"), 0);
}

export function runDoctor() {
  const { manifest, error } = loadFreshManifest();
  if (error) return error;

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
    return failResult(
      "stale",
      "Missing built package artifacts for bundle budget check. Run npm run build:registry first.",
      { missingArtifacts },
      4,
    );
  }

  const budgetItems = budgetSpecs.map((spec) => {
    const combined = Buffer.concat(spec.files.map((f) => readFileSync(f)));
    const rawBytes = combined.byteLength;
    const gzipBytes = gzipSync(combined).byteLength;
    return {
      id: spec.id,
      rawBytes,
      maxRawBytes: spec.maxRawBytes,
      gzipBytes,
      maxGzipBytes: spec.maxGzipBytes,
      withinBudget: rawBytes <= spec.maxRawBytes && gzipBytes <= spec.maxGzipBytes,
    };
  });

  const violations = budgetItems.filter((item) => !item.withinBudget);
  if (violations.length) {
    return failResult(
      "budget-exceeded",
      "Core bundle size budget exceeded.",
      { violations, items: budgetItems },
      1,
    );
  }

  return okResult({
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
}

export function runSync({ target, mode = "tgz", framework, dryRun = false } = {}) {
  const { manifest, error } = loadFreshManifest();
  if (error) return error;

  if (!VALID_SYNC_MODES.includes(mode)) {
    return failResult("invalid", "Sync --mode must be tgz, css, or workspace.");
  }
  if (!target || String(target).startsWith("--")) {
    return failResult("invalid", "sync requires --target <dir>");
  }

  const resolvedTarget = path.resolve(root, target);
  if (mode === "css") {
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
      {
        from: path.join(root, "packages", "tokens", "appearance-presets.js"),
        to: path.join(resolvedTarget, "appearance-presets.js"),
        name: "appearance-presets.js",
      },
      ...["core.css", "languages.css", "effects.css", "ai.css"].map((name) => ({
        from: path.join(root, "packages", "styles", name),
        to: path.join(resolvedTarget, name),
        name,
      })),
    ];
    const langDir = path.join(root, "packages", "styles", "languages");
    const langFiles = existsSync(langDir)
      ? readdirSync(langDir).filter((f) => f.endsWith(".css")).sort()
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
      return failResult("stale", "Missing built style assets. Run npm run build:styles first.", { missing }, 4);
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
      "Files: tokens.css, appearance-presets.js, core.css, languages.css, effects.css, ai.css",
      "",
    ].join("\n");
    if (!dryRun) {
      mkdirSync(path.join(resolvedTarget, "languages"), { recursive: true });
      for (const item of copies) cpSync(item.from, item.to);
      writeFileSync(path.join(resolvedTarget, "VERSION.txt"), versionText, "utf8");
    }
    return okResult({
      state: dryRun ? "dry-run" : "synced",
      mode: "css",
      version: stylesVersion,
      target: resolvedTarget,
      files: copies.map((c) => c.name),
      versionFile: "VERSION.txt",
    });
  }

  if (mode === "workspace") {
    if (framework !== undefined) {
      const fwError = validateFramework(manifest, framework, "sync --mode workspace accepts --framework vue or --framework react");
      if (fwError) return fwError;
    }
    const pkgNames = [
      "tokens",
      "styles",
      "effects",
      "stream",
      ...(framework === "vue" ? ["ui"] : framework === "react" ? ["react"] : ["ui", "react"]),
    ];
    const rootVersion = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8")).version;
    const syncedPackages = [];
    const missingEntries = [];
    for (const pkgName of pkgNames) {
      const srcDir = path.join(root, "packages", pkgName);
      const pkgJsonPath = path.join(srcDir, "package.json");
      if (!existsSync(pkgJsonPath)) {
        missingEntries.push(`packages/${pkgName}/package.json`);
        continue;
      }
      const pkgJson = JSON.parse(readFileSync(pkgJsonPath, "utf8"));
      const fileEntries = Array.isArray(pkgJson.files) ? pkgJson.files : [];
      const resolvedEntries = ["package.json", ...fileEntries];
      for (const entry of resolvedEntries) {
        const cleanEntry = entry.replace(/\/+$/, "");
        const absEntry = path.join(srcDir, cleanEntry);
        if (!existsSync(absEntry)) {
          missingEntries.push(`packages/${pkgName}/${cleanEntry}`);
        }
      }
      syncedPackages.push({
        name: pkgJson.name,
        dir: pkgName,
        version: pkgJson.version,
        entries: resolvedEntries,
        srcDir,
      });
    }
    if (!dryRun && missingEntries.length) {
      return failResult(
        "stale",
        "Missing built package artifacts for workspace sync. Run npm run build:styles, build:ui, and build:react first.",
        { missing: missingEntries },
        4,
      );
    }
    if (!dryRun) {
      mkdirSync(resolvedTarget, { recursive: true });
      for (const pkg of syncedPackages) {
        const destDir = path.join(resolvedTarget, pkg.dir);
        rmSync(destDir, { recursive: true, force: true });
        mkdirSync(destDir, { recursive: true });
        for (const entry of pkg.entries) {
          const cleanEntry = entry.replace(/\/+$/, "");
          const from = path.join(pkg.srcDir, cleanEntry);
          const to = path.join(destDir, cleanEntry);
          if (!existsSync(from)) continue;
          mkdirSync(path.dirname(to), { recursive: true });
          cpSync(from, to, { recursive: true });
        }
      }
    }
    return okResult({
      state: dryRun ? "dry-run" : "synced",
      mode: "workspace",
      framework: framework ?? "all",
      version: rootVersion,
      target: resolvedTarget,
      packages: syncedPackages.map(({ name, dir, version }) => ({ name, dir, version })),
    });
  }

  const fwError = validateFramework(manifest, framework, "sync --mode tgz requires --framework vue or --framework react");
  if (fwError) return fwError;

  const pkgMeta = manifest.packages[framework];
  const version = pkgMeta.version;
  const names = ["tokens", "styles", "effects", "stream", framework === "vue" ? "ui" : "react"];
  const tarballs = names.map((name) => `ai-design-system-${name}-${version}.tgz`);
  const packsDir = path.join(root, "dist", "packs");
  const missing = tarballs.filter((file) => !existsSync(path.join(packsDir, file)));
  if (!dryRun && missing.length) {
    return failResult(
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
  return okResult({
    state: dryRun ? "dry-run" : "synced",
    mode: "tgz",
    framework,
    version,
    target: resolvedTarget,
    removed: existing,
    copied: tarballs,
    pnpmOverrides,
  });
}

export function runInstall({ framework, dir = "vendor" } = {}) {
  const { manifest, error } = loadFreshManifest();
  if (error) return error;
  const fwError = validateFramework(manifest, framework);
  if (fwError) return fwError;
  if (!dir || String(dir).startsWith("--")) {
    return failResult("invalid", "--dir requires a directory path");
  }

  const pkgMeta = manifest.packages[framework];
  const version = pkgMeta.version;
  const cleanDir = dir.replaceAll("\\", "/").replace(/\/+$/, "") || ".";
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
    "- 样式导入：",
    `  - 标准顺序：${styleImports.standard.map((s) => `\`${s}\``).join(" → ")}`,
    `  - Tailwind CSS v4 推荐单行入口（置于 \`@import "tailwindcss";\` 之后）：\`@import "${styleImports.layered}";\``,
    "  - 说明：`html.ui-theme` 不覆写根元素 `1rem`，Portal 在无 `<UiTheme>` 包裹时会自动继承 `<html>` 暗黑/配色属性。",
  ].join("\n");

  return okResult(
    {
      state: "matched",
      framework,
      package: pkgMeta,
      dir: cleanDir,
      tarballs,
      npmCommand,
      pnpmOverrides,
      styleImports,
      prompt: promptText,
    },
    promptText,
  );
}

export function runList({ framework, layer } = {}) {
  const { manifest, error } = loadFreshManifest();
  if (error) return error;
  const fwError = validateFramework(manifest, framework);
  if (fwError) return fwError;
  const layerError = validateLayer(layer);
  if (layerError) return layerError;

  const items = manifest.items.filter(
    (x) => x.framework === framework && (!layer || x.layer === layer),
  );
  return okResult({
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
}

export function runBrief({ framework, page = "landing", design } = {}) {
  const { manifest, error } = loadFreshManifest();
  if (error) return error;
  const fwError = validateFramework(manifest, framework);
  if (fwError) return fwError;
  if (!VALID_PAGES.includes(page)) {
    return failResult("invalid", `Page must be one of: ${VALID_PAGES.join(", ")}.`);
  }
  if (design !== undefined && !VALID_DESIGNS.includes(design)) {
    return failResult("invalid", `Design must be one of: ${VALID_DESIGNS.join(", ")}.`);
  }

  const items = manifest.items.filter((x) => x.framework === framework);
  const defaultDesignByPage = {
    landing: "atelier",
    admin: "base",
    settings: "astryx",
    ai: "geist",
    auth: "geist",
  };
  const resolvedDesign = design ?? defaultDesignByPage[page];
  const recommendedByPage = {
    landing: ["UiTheme", "UiLocaleSwitcher", "UiBackdrop", "UiCtaBand", "UiSiteFooter", "UiButton", "UiBadge", "UiMotionSurface"],
    admin: ["UiTheme", "UiStatCard", "UiFilterBar", "UiDateRangePicker", "UiDataTable", "UiPagination", "UiTabs", "UiDialog", "UiDrawer", "UiPopconfirm", "UiAlert", "UiBadge", "UiMetadataList", "UiTaskLifecycleBadge"],
    settings: ["UiTheme", "UiLocaleSwitcher", "UiSettingsSection", "UiInput", "UiSelect", "UiSwitch", "UiRadioGroup", "UiNumberInput", "UiButton", "UiAlert", "UiTaskLifecycleBadge"],
    ai: ["UiTheme", "UiPresenceOrb", "UiVoicePicker", "UiVoiceCallBar", "UiAgentShell", "UiAgentPlanBar", "UiChatMessage", "UiThinkingBlock", "UiCodeBlock", "UiSlashCommandMenu", "UiMessageFeedback", "UiApprovalCard", "UiCitationList", "UiAiComposer", "UiAiSuggestion", "UiToolActivity", "UiTaskLog"],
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
    primaryDirection: `${resolvedDesign} visual language (${page} skeleton)`,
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
  const systemCraftGuidelinesByPage = {
    admin: [
      "正式系统感首屏契约：首屏必须回答当前风险/待处理项与下一步安全动作，不为视觉填充堆砌等大统计卡。",
      "8 态任务生命周期：使用 `UiTaskLifecycleBadge` 显性呈现 `ready / queued / running / succeeded / failed / unknown / manual / interrupted`，`unknown / manual / interrupted` 禁止隐藏且须附带对账/接管/恢复入口。",
      "可解释空态与证据降级：空状态说明具体原因（未配置/未同步/筛选为空/接口异常）与下一步；raw JSON、payload、trace 退居详情抽屉，操作按钮紧贴所属对象。",
      "配置测活与发布回滚：端点/数据源配置支持连通性测试与错误详情；发布类对象明示当前生效版本、候选范围与回滚点；中文 IME 选字 Enter 不误提交，返回列表保留原筛选与页码。",
    ],
    settings: [
      "正式配置与分段秩序：高内聚配置采用 `UiSettingsSection` 两端对齐 + 连续分隔组，配置保存提供连通性测试与失败保留草稿。",
      "日夜配对与护眼字阶：通过 `resolveSystemThemePair()` 独立保存浅色与深色预设组合，护眼偏大字档保持表格高可读且不撑破三栏布局。",
      "操作与状态反馈：使用 `UiTaskLifecycleBadge` 与 `useToast()` 反馈保存/验证结果，不插入推挤布局的顶部状态条。",
    ],
    ai: [
      "AI 实时在场与五级提示阶梯：以 `UiPresenceOrb` 表达 `idle / connecting / listening / thinking / speaking / disconnected` 态；严格按 `Tooltip → Toast → Alert → Popconfirm → Dialog/Drawer` 分级反馈。",
      "桌面伴侣与窄栏防跳高度：窄栏多选统一用等宽分段控件（`UiRadioGroup variant=\"segment\"`），绝不靠动态拼入前缀符号改变宽度；禁止 UI 装饰性 Emoji。",
      "中文输入安全与流式锁定：中文 IME 选字期间 Enter 不触发提交；长流式输出通过 `autoFollow` 靠近底部自动跟随并保留回到底部入口。",
    ],
    landing: [
      "转化诚实度：卖点、费率与指标声明严格对齐真实后端能力；媒体占位使用 `.ui-media-slot`。",
      "跨媒介排版：`core.css` 对普通正文启用 `text-autospace: normal`（代码/等宽数字自动豁免），保持 65ch 阅读宽度与移动端 390px 首屏动作可达。",
    ],
    auth: [
      "聚焦登录骨架：认证区在 390px 与 1440px 均须保证主提交按钮处于首屏可达区域，不让装饰视觉或媒体区挤出提交与协议入口。",
      "降级与防误触：遵循 `prefers-reduced-motion` 关闭背景位移动画，中文选字与错误保留输入框已有账号草稿。",
    ],
  };
  const visualGrammarByPage = {
    admin: [
      "主搭「用块不用框」(`.ui-surface-block`) +「等宽数字」(`tabular-nums`) +「完整状态零挤偏」(`.ui-lock-inline` 锁宽)。",
      "自适应策略：外层包裹 `.ui-adaptive-container`，多栏指标用 `.ui-adaptive-grid` / `.ui-adaptive-split` 自动响应 360px–1536px。",
    ],
    settings: [
      "主搭「用块不用框」(`.ui-surface-block` 连续分段) +「完整状态」(`hover/active/focus-visible` + 锁宽防跳) + `<=200ms var(--ui-ease-out)` 缓动。",
      "自适应策略：借助 `resolveViewportProfile(width)` 在 `sm/xs` 下收敛为单栏、`comfortable/compact` 自动调校。",
    ],
    landing: [
      "主搭「3.8x 大字阶比」(`.ui-display-metric`) +「呼吸感负空间」(`.ui-breath-stack` / `.ui-breath-pad`) + `<=200ms var(--ui-ease-out)` 缓动。",
      "光学精修：播放三角加 `.ui-optical-play` (+2px)，图标基线微调加 `.ui-optical-icon` (-1.5px)，92% 中性灰配合单个强调色。",
    ],
    ai: [
      "主搭「用块不用框」(`.ui-surface-block`) +「光学对齐」(`.ui-optical-icon`) +「滚动区渐隐边界」(`.ui-scroll-fade-bar`)。",
      "液态玻璃 4 纪律：仅在顶栏/浮窗/悬浮胶囊 (`UiCanvasToolbar`/`UiVoiceCallBar`) 启用 `material=\"liquid\" interactive`，严禁在大块正文、高密度表格或低对比背景滥用。",
    ],
    auth: [
      "主搭「3.8x 字阶比」+「高呼吸负空间」(`.ui-breath-pad`) +「完整焦点与加载防抖」。",
      "自适应策略：390px 与 1440px 下首屏保持主动作可达，外层使用 `.ui-adaptive-container` 守住流式边距。",
    ],
  };
  const visualGrammar = visualGrammarByPage[page] ?? visualGrammarByPage.landing;
  const adaptiveGuide = [
    "视口断点与容器令牌：`tokens.json` 提供 `xs(360)/sm(640)/md(768)/lg(1024)/xl(1280)/2xl(1536)` 断点与 `compact(320)/narrow(480)/panel(640)/wide(960)/max-prose(65ch)` 容器档位；CSS `@container ui-adaptive` 会在 `<=640px` 自动降维。",
    "JS/MCP 适配：调用 `resolveViewportProfile(width)` 或 MCP `design_tokens(viewportWidth)` 获取当前视口的列数、密度与间距建议。",
  ];
  const systemCraftGuidelines = systemCraftGuidelinesByPage[page] ?? systemCraftGuidelinesByPage.landing;
  const briefLines = [
    `# DESIGN.md · ${page.toUpperCase()} 设计简报（${framework} · ${resolvedDesign} · v${pkgMeta.version}）`,
    "",
    "## 1. Reference Lock（参考锁定）",
    `- **Primary Direction**：\`${referenceLock.primaryDirection}\``,
    `- **Preserve**：${referenceLock.preserve.join("；")}`,
    `- **Borrow Only**：${referenceLock.borrowOnly.join("；")}`,
    `- **Token Role Rules**：${referenceLock.roleRules.join("；")}`,
    `- **Reject（反均值化与反 AI 味）**：${referenceLock.reject.join("；")}`,
    "",
    `## 2. 推荐复用组件（${framework} 真实导出 · 共 ${components.length} 项）`,
    ...components.map((c) => `- \`${c.name}\` (\`${c.importPath}\`, layer: \`${c.layer}\`) — ${c.purpose}`),
    "",
    "## 3. 样式接入层",
    `- 推荐样式层：${[...styleLayers].map((l) => `\`@ai-design-system/styles/${l}.css\``).join(" → ")}（Tailwind v4 宿主使用 \`${pkgMeta.layeredStyles}\`）；**12 套主力视觉语言**（\`base\` / \`ios\` / \`material\` / \`glass\` / \`geist\` / \`astryx\` / \`carbon\` / \`atelier\` / \`brutal\` / \`nexus\` / \`bento\` / \`obsidian\`）均支持单语言按需引入 \`@ai-design-system/styles/languages/<name>.css\`，\`skins\` 为兼容别名层。`,
    "",
    "## 4. Decision Ledger（设计决策台账模板）",
    `| ${decisionLedgerColumns.join(" | ")} |`,
    "| --- | --- | --- | --- |",
    `| 色彩与表面角色 | ${resolvedDesign} tokens | 60/30/10 中性/层级/强调分离 | 保持信息主次与明暗对比度 >= 4.5:1 |`,
    "",
    "## 5. Anti-AI-Slop 交付门禁",
    ...antiAiSlopChecklist.map((item) => `- [ ] ${item}`),
    "",
    `## 6. 正式系统感与交互契约（${page} 场景约束）`,
    ...systemCraftGuidelines.map((item) => `- ${item}`),
    "",
    `## 7. 像素级视觉词搭配、液态玻璃纪律与全尺寸自适应`,
    ...visualGrammar.map((item) => `- ${item}`),
    ...adaptiveGuide.map((item) => `- ${item}`),
  ];
  const prompt = briefLines.join("\n");
  return okResult(
    {
      state: "matched",
      framework,
      package: pkgMeta,
      page,
      design: resolvedDesign,
      referenceLock,
      antiAiSlopChecklist,
      systemCraftGuidelines,
      visualGrammar,
      adaptiveGuide,
      decisionLedgerColumns,
      styleLayers: [...styleLayers],
      components,
      prompt,
    },
    prompt,
  );
}

function resolveScopedItem(manifest, framework, layer, query, commandName) {
  const fwError = validateFramework(manifest, framework);
  if (fwError) return { error: fwError };
  const layerError = validateLayer(layer);
  if (layerError) return { error: layerError };
  if (!query || !String(query).trim()) {
    return { error: failResult("invalid", `${commandName} needs a query`) };
  }
  const cleanQuery = String(query).trim();
  const items = manifest.items.filter(
    (x) => x.framework === framework && (!layer || x.layer === layer),
  );
  const item = items.find((x) => x.name === cleanQuery || x.id === cleanQuery);
  if (!item) {
    return {
      error: failResult(
        "unavailable",
        `${framework}:${cleanQuery} is not exported.`,
        { related: manifest.items.filter((x) => x.name === cleanQuery).map((x) => x.id) },
        3,
      ),
    };
  }
  return { item };
}

export function runShow({ framework, layer, query } = {}) {
  const { manifest, error } = loadFreshManifest();
  if (error) return error;
  const resolved = resolveScopedItem(manifest, framework, layer, query, "show");
  if (resolved.error) return resolved.error;
  return okResult({
    state: "matched",
    package: manifest.packages[framework],
    item: resolved.item,
  });
}

export function runPrompt({ framework, layer, query } = {}) {
  const { manifest, error } = loadFreshManifest();
  if (error) return error;
  const resolved = resolveScopedItem(manifest, framework, layer, query, "prompt");
  if (resolved.error) return resolved.error;
  const { item } = resolved;

  const pkgPrefix = framework === "vue" ? "@ai-design-system/ui" : "@ai-design-system/react";
  const styleImports = [
    "@ai-design-system/tokens/tokens.css",
    "@ai-design-system/styles/core.css",
    "@ai-design-system/styles/languages.css",
  ];
  if (item.layer && ["ai", "effects", "studio"].includes(item.layer)) {
    styleImports.push(`@ai-design-system/styles/${item.layer}.css`);
  }
  const importPath = item.importPath ?? item.package;
  const lines = [
    `# OHLao Craft UI 组件迁移配方：${item.name} (${item.id})`,
    `- 适用框架：${framework}（包：${item.package} v${item.version}）`,
    `- 用途：${item.purpose ?? item.name}`,
    `- 组件导入：\`import { ${item.name} } from '${importPath}'\``,
    `- 样式层导入：${styleImports.map((s) => `\`${s}\``).join("、")}`,
    "- 真实 API 摘要（严禁编造未导出属性）：",
  ];
  if (item.kind === "component") {
    const propsText = item.props?.length
      ? item.props.map((p) => `\`${p.name}${p.required ? "" : "?"}: ${p.type}\``).join("；")
      : "无";
    lines.push(`  - Props：${propsText}`);
    if (item.models?.length) {
      lines.push(`  - v-model：${item.models.map((m) => `\`${m.prop}\` / \`${m.event}\``).join("、")}`);
    }
    if (item.events?.length) {
      lines.push(`  - Events：${item.events.map((e) => `\`${e.name}\``).join("、")}`);
    }
    if (item.slots?.length) {
      lines.push(`  - Slots：${item.slots.map((s) => `\`${s.name}\``).join("、")}`);
    }
    if (item.nativeProps) lines.push(`  - 原生透传：${item.nativeProps}`);
    lines.push(`  - 已知边界（limits）：${item.limits?.length ? item.limits.join("；") : "无特殊限制"}`);
    if (item.examples?.length) {
      lines.push(`  - 参考示例：${item.examples.map((e) => `\`${e}\``).join("、")}`);
    }
  } else {
    lines.push(`  - 导出签名：${item.signatures?.length ? item.signatures.join("；") : item.kind}`);
  }
  lines.push(
    "- 迁移与主题自适应约束：",
    `  1. 先探测宿主现有框架、样式入口与 UiTheme 配置，复用宿主已选 visual language 与语义 CSS tokens，按前景/背景及状态角色检查对比度，禁止硬编码颜色、圆角或覆盖基础字号；若宿主使用 Tailwind CSS v4，可直接导入 \`${pkgPrefix}/layered.css\` 保留 utilities 优先级，挂在 \`html.ui-theme\` 时不会篡改 \`1rem\`。`,
    "  2. 遵循固定图标容器档位（16/24/32/40px）、4/8px 间距网格、同心圆角（max(0px, outerRadius - padding)）与行内图标对齐首行文字中心。",
    "  3. 多语言长译文采用按钮自适应增宽、操作栏折行或 block 按钮增高，禁止缩小字号硬塞；完整接入 empty / pending / error / recovery 状态机并保持键盘导航与 prefers-reduced-motion 可用。",
    "  4. 遵守 Token 角色保护与反 AI 味检查：60/30/10 分布、单组件至多 2 色、CTA 强调色禁铺大背景、左侧彩条仅表达真实状态，标题保持 text-wrap: balance 与 :focus-visible。",
  );
  const prompt = lines.join("\n");
  return okResult(
    {
      state: "matched",
      framework,
      package: manifest.packages[framework],
      id: item.id,
      name: item.name,
      layer: item.layer ?? null,
      importPath,
      styleImports,
      prompt,
    },
    prompt,
  );
}

export function runFind({ framework, layer, query } = {}) {
  const { manifest, error } = loadFreshManifest();
  if (error) return error;
  const fwError = validateFramework(manifest, framework);
  if (fwError) return fwError;
  const layerError = validateLayer(layer);
  if (layerError) return layerError;
  if (!query || !String(query).trim()) {
    return failResult("invalid", "find needs a query");
  }

  const cleanQuery = String(query).trim();
  const items = manifest.items.filter(
    (x) => x.framework === framework && (!layer || x.layer === layer),
  );
  const words = cleanQuery.toLowerCase().split(/\s+/);
  const matches = items.filter(
    (item) =>
      item.kind === "component" &&
      words.every((word) =>
        [item.name, item.purpose, item.layer ?? "", ...item.keywords]
          .join(" ")
          .toLowerCase()
          .includes(word),
      ),
  );
  if (!matches.length) {
    return failResult(
      "unavailable",
      "No matching component. Try another term or inspect the framework list.",
      { framework, ...(layer ? { layer } : {}), query: cleanQuery },
      3,
    );
  }
  return okResult({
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
}
