import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const uiScript = path.join(root, "scripts", "ui.mjs");
const rootPkgVersion = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8")).version;

function runUi(args) {
  return spawnSync(process.execPath, [uiScript, ...args], {
    cwd: root,
    encoding: "utf8",
  });
}

test("ui prompt returns structured recipe JSON for react:UiDataTable", () => {
  const res = runUi(["prompt", "--framework", "react", "UiDataTable"]);
  assert.equal(res.status, 0, res.stderr);
  const data = JSON.parse(res.stdout);
  assert.equal(data.state, "matched");
  assert.equal(data.id, "react:UiDataTable");
  assert.equal(data.importPath, "@ai-design-system/react/core");
  assert.deepEqual(data.styleImports, [
    "@ai-design-system/tokens/tokens.css",
    "@ai-design-system/styles/core.css",
    "@ai-design-system/styles/languages.css",
  ]);
  assert.match(data.prompt, /import \{ UiDataTable \} from '@ai-design-system\/react\/core'/);
  assert.match(data.prompt, /visual language/);
});

test("ui prompt --raw prints plain markdown recipe with ai layer css", () => {
  const res = runUi(["prompt", "--framework", "vue", "UiTaskLog", "--raw"]);
  assert.equal(res.status, 0, res.stderr);
  assert.match(res.stdout, /^# Craft UI 组件迁移配方：UiTaskLog \(vue:UiTaskLog\)/);
  assert.match(res.stdout, /@ai-design-system\/styles\/ai\.css/);
  assert.match(res.stdout, /empty \/ pending \/ error \/ recovery/);
});

test("ui prompt exits with code 3 when component is unavailable for target framework", () => {
  const res = runUi(["prompt", "--framework", "react", "UiMarquee"]);
  assert.equal(res.status, 3);
  const data = JSON.parse(res.stdout);
  assert.equal(data.state, "unavailable");
  assert.ok(Array.isArray(data.related));
  assert.ok(data.related.includes("vue:UiMarquee"));
});

test("ui doctor reports 610 components, bundle size budgets, and keywords cover absorbed cross-project, studio/workshop, editorial data-viz, kinetic cards, desktop islands & microinteraction primitives", () => {
  const doc = runUi(["doctor"]);
  assert.equal(doc.status, 0, doc.stderr);
  const doctorData = JSON.parse(doc.stdout);
  assert.equal(doctorData.state, "ready");
  assert.equal(doctorData.components, 610);
  assert.equal(doctorData.packages.vue.version, rootPkgVersion);
  assert.equal(doctorData.packages.react.version, rootPkgVersion);
  assert.equal(doctorData.bundleBudgets.status, "ok");
  assert.ok(Array.isArray(doctorData.bundleBudgets.items) && doctorData.bundleBudgets.items.length >= 9);

  const dither = runUi(["find", "--framework", "react", "dither"]);
  assert.equal(dither.status, 0, dither.stderr);
  assert.ok(JSON.parse(dither.stdout).items.some((i) => i.id === "react:UiDitherCanvas"));

  const rotary = runUi(["find", "--framework", "vue", "rotary"]);
  assert.equal(rotary.status, 0, rotary.stderr);
  assert.ok(JSON.parse(rotary.stdout).items.some((i) => i.id === "vue:UiRotaryDial"));

  const tagline = runUi(["find", "--framework", "react", "tagline"]);
  assert.equal(tagline.status, 0, tagline.stderr);
  assert.ok(JSON.parse(tagline.stdout).items.some((i) => i.id === "react:UiTaglineReveal"));

  const appearance = runUi(["find", "--framework", "react", "appearance"]);
  assert.equal(appearance.status, 0, appearance.stderr);
  assert.ok(JSON.parse(appearance.stdout).items.some((i) => i.id === "react:UiAppearancePicker"));

  const critique = runUi(["find", "--framework", "react", "auto-tune"]);
  assert.equal(critique.status, 0, critique.stderr);
  assert.ok(JSON.parse(critique.stdout).items.some((i) => i.id === "react:UiCritiqueCard"));

  const previewBanner = runUi(["find", "--framework", "vue", "tryon"]);
  assert.equal(previewBanner.status, 0, previewBanner.stderr);
  assert.ok(JSON.parse(previewBanner.stdout).items.some((i) => i.id === "vue:UiPreviewBanner"));

  const tokenEditor = runUi(["find", "--framework", "react", "tweakcn"]);
  assert.equal(tokenEditor.status, 0, tokenEditor.stderr);
  assert.ok(JSON.parse(tokenEditor.stdout).items.some((i) => i.id === "react:UiThemeTokenEditor"));

  const bullet = runUi(["find", "--framework", "react", "bullet-chart"]);
  assert.equal(bullet.status, 0, bullet.stderr);
  assert.ok(JSON.parse(bullet.stdout).items.some((i) => i.id === "react:UiBulletBar"));

  const propBar = runUi(["find", "--framework", "vue", "donut-replacement"]);
  assert.equal(propBar.status, 0, propBar.stderr);
  assert.ok(JSON.parse(propBar.stdout).items.some((i) => i.id === "vue:UiProportionBar"));

  const barChart = runUi(["find", "--framework", "vue", "histogram"]);
  assert.equal(barChart.status, 0, barChart.stderr);
  assert.ok(JSON.parse(barChart.stdout).items.some((i) => i.id === "vue:UiMetricBarChart"));

  const trendChart = runUi(["find", "--framework", "react", "trend-chart"]);
  assert.equal(trendChart.status, 0, trendChart.stderr);
  assert.ok(JSON.parse(trendChart.stdout).items.some((i) => i.id === "react:UiTrendChart"));

  const expandable = runUi(["find", "--framework", "react", "expandable"]);
  assert.equal(expandable.status, 0, expandable.stderr);
  assert.ok(JSON.parse(expandable.stdout).items.some((i) => i.id === "react:UiExpandableSearch"));

  const pop = runUi(["find", "--framework", "react", "popconfirm"]);
  assert.equal(pop.status, 0, pop.stderr);
  assert.ok(JSON.parse(pop.stdout).items.some((i) => i.id === "react:UiPopconfirm"));

  const cta = runUi(["find", "--framework", "react", "cta"]);
  assert.equal(cta.status, 0, cta.stderr);
  assert.ok(JSON.parse(cta.stdout).items.some((i) => i.id === "react:UiCtaBand"));

  const footer = runUi(["find", "--framework", "vue", "footer"]);
  assert.equal(footer.status, 0, footer.stderr);
  assert.ok(JSON.parse(footer.stdout).items.some((i) => i.id === "vue:UiSiteFooter"));

  const agent = runUi(["find", "--framework", "react", "agent"]);
  assert.equal(agent.status, 0, agent.stderr);
  assert.ok(JSON.parse(agent.stdout).items.some((i) => i.id === "react:UiAgentShell"));

  const nav = runUi(["find", "--framework", "vue", "bottom"]);
  assert.equal(nav.status, 0, nav.stderr);
  assert.ok(JSON.parse(nav.stdout).items.some((i) => i.id === "vue:UiBottomNav"));

  const code = runUi(["find", "--framework", "react", "code"]);
  assert.equal(code.status, 0, code.stderr);
  assert.ok(JSON.parse(code.stdout).items.some((i) => i.id === "react:UiCodeBlock"));

  const optical = runUi(["find", "--framework", "vue", "webgl2"]);
  assert.equal(optical.status, 0, optical.stderr);
  assert.ok(JSON.parse(optical.stdout).items.some((i) => i.id === "vue:UiLiquidGlassDock"));

  const chart = runUi(["find", "--framework", "vue", "chart"]);
  assert.equal(chart.status, 0, chart.stderr);
  assert.ok(JSON.parse(chart.stdout).items.some((i) => i.id === "vue:UiChartCard"));

  const cmd = runUi(["find", "--framework", "react", "command"]);
  assert.equal(cmd.status, 0, cmd.stderr);
  assert.ok(JSON.parse(cmd.stdout).items.some((i) => i.id === "react:UiCommand"));

  const shader = runUi(["find", "--framework", "react", "fluted-glass"]);
  assert.equal(shader.status, 0, shader.stderr);
  assert.ok(JSON.parse(shader.stdout).items.some((i) => i.id === "react:UiBackdrop"));

  const glow = runUi(["find", "--framework", "vue", "border-beam"]);
  assert.equal(glow.status, 0, glow.stderr);
  assert.ok(JSON.parse(glow.stdout).items.some((i) => i.id === "vue:UiGlowBorder"));

  const recipe = runUi(["prompt", "--framework", "react", "UiPopconfirm", "--raw"]);
  assert.equal(recipe.status, 0, recipe.stderr);
  assert.match(recipe.stdout, /import \{ UiPopconfirm \} from '@ai-design-system\/react\/core'/);
  assert.match(recipe.stdout, /16\/24\/32\/40px/);
  assert.match(recipe.stdout, /@ai-design-system\/react\/layered\.css/);
  assert.match(recipe.stdout, /60\/30\/10/);

  const briefJson = runUi(["brief", "--framework", "react", "--page", "landing"]);
  assert.equal(briefJson.status, 0, briefJson.stderr);
  const briefData = JSON.parse(briefJson.stdout);
  assert.equal(briefData.state, "matched");
  assert.equal(briefData.page, "landing");
  assert.equal(briefData.design, "atelier");
  assert.ok(briefData.components.some((c) => c.name === "UiCtaBand"));
  assert.ok(briefData.components.some((c) => c.name === "UiSiteFooter"));
  assert.ok(briefData.antiAiSlopChecklist.length >= 5);

  const briefAi = runUi(["brief", "--framework", "react", "--page", "ai"]);
  assert.equal(briefAi.status, 0, briefAi.stderr);
  const briefAiData = JSON.parse(briefAi.stdout);
  assert.equal(briefAiData.design, "geist");
  assert.ok(briefAiData.components.some((c) => c.name === "UiAgentShell"));
  assert.ok(briefAiData.components.some((c) => c.name === "UiAgentPlanBar"));
  assert.ok(briefAiData.components.some((c) => c.name === "UiCodeBlock"));
  assert.ok(briefAiData.components.some((c) => c.name === "UiApprovalCard"));
  assert.ok(briefAiData.components.some((c) => c.name === "UiCitationList"));

  const briefRaw = runUi(["brief", "--framework", "vue", "--page", "admin", "--design", "geist", "--raw"]);
  assert.equal(briefRaw.status, 0, briefRaw.stderr);
  assert.ok(briefRaw.stdout.includes(`# DESIGN.md · ADMIN 设计简报（vue · geist · v${rootPkgVersion}）`));
  assert.match(briefRaw.stdout, /12 套主力视觉语言/);

  for (const extraDesign of ["brutal", "nexus", "bento", "obsidian"]) {
    const res = runUi(["brief", "--framework", "react", "--page", "admin", "--design", extraDesign]);
    assert.equal(res.status, 0, `${extraDesign}: ${res.stderr}`);
    assert.equal(JSON.parse(res.stdout).design, extraDesign);
  }
  assert.match(briefRaw.stdout, /Reference Lock/);
  assert.match(briefRaw.stdout, /Decision Ledger/);
  assert.match(briefRaw.stdout, /正式系统感与交互契约/);
  assert.match(briefRaw.stdout, /像素级视觉词搭配/);
  assert.match(briefRaw.stdout, /UiTaskLifecycleBadge/);

  const voiceFind = runUi(["find", "--framework", "react", "UiVoicePicker"]);
  assert.equal(voiceFind.status, 0, voiceFind.stderr);
  assert.ok(JSON.parse(voiceFind.stdout).items.some((i) => i.id === "react:UiVoicePicker"));

  const localeFind = runUi(["find", "--framework", "vue", "i18n"]);
  assert.equal(localeFind.status, 0, localeFind.stderr);
  assert.ok(JSON.parse(localeFind.stdout).items.some((i) => i.id === "vue:UiLocaleSwitcher"));

  const installReact = runUi(["install", "--framework", "react"]);
  assert.equal(installReact.status, 0, installReact.stderr);
  const reactInstallData = JSON.parse(installReact.stdout);
  assert.equal(reactInstallData.state, "matched");
  assert.equal(reactInstallData.pnpmOverrides["@ai-design-system/react"], `file:vendor/ai-design-system-react-${rootPkgVersion}.tgz`);
  assert.equal(reactInstallData.pnpmOverrides["@ai-design-system/tokens"], `file:vendor/ai-design-system-tokens-${rootPkgVersion}.tgz`);
  assert.equal(reactInstallData.pnpmOverrides["@ai-design-system/styles"], `file:vendor/ai-design-system-styles-${rootPkgVersion}.tgz`);
  assert.equal(reactInstallData.pnpmOverrides["@ai-design-system/effects"], `file:vendor/ai-design-system-effects-${rootPkgVersion}.tgz`);
  assert.equal(reactInstallData.pnpmOverrides["@ai-design-system/stream"], `file:vendor/ai-design-system-stream-${rootPkgVersion}.tgz`);
  assert.equal(reactInstallData.styleImports.layered, "@ai-design-system/react/layered.css");

  const installVue = runUi(["install", "--framework", "vue", "--dir", "vendor", "--raw"]);
  assert.equal(installVue.status, 0, installVue.stderr);
  assert.match(installVue.stdout, /@ai-design-system\/ui\/layered\.css/);
  assert.match(installVue.stdout, /pnpm\.overrides/);

  const syncTgz = runUi(["sync", "--framework", "react", "--mode", "tgz", "--target", "./tmp-sync-check", "--dry-run"]);
  assert.equal(syncTgz.status, 0, syncTgz.stderr);
  const syncTgzData = JSON.parse(syncTgz.stdout);
  assert.equal(syncTgzData.state, "dry-run");
  assert.equal(syncTgzData.mode, "tgz");
  assert.equal(syncTgzData.version, rootPkgVersion);
  assert.equal(syncTgzData.copied.length, 5);

  const syncCss = runUi(["sync", "--mode", "css", "--target", "./tmp-sync-css", "--dry-run"]);
  assert.equal(syncCss.status, 0, syncCss.stderr);
  const syncCssData = JSON.parse(syncCss.stdout);
  assert.equal(syncCssData.state, "dry-run");
  assert.equal(syncCssData.mode, "css");
  assert.equal(syncCssData.version, rootPkgVersion);
  assert.ok(syncCssData.files.includes("appearance-presets.js"));
  assert.ok(syncCssData.files.includes("ai.css"));
  assert.ok(syncCssData.files.includes("languages/astryx.css"));
  assert.ok(syncCssData.files.includes("languages/brutal.css"));
  assert.ok(syncCssData.files.includes("languages/nexus.css"));
  assert.ok(syncCssData.files.includes("languages/ios.css"));
  assert.ok(syncCssData.files.includes("languages/material.css"));
  assert.ok(syncCssData.files.includes("languages/bento.css"));
  assert.ok(syncCssData.files.includes("languages/obsidian.css"));

  const syncWs = runUi(["sync", "--mode", "workspace", "--framework", "react", "--target", "./tmp-sync-ws", "--dry-run"]);
  assert.equal(syncWs.status, 0, syncWs.stderr);
  const syncWsData = JSON.parse(syncWs.stdout);
  assert.equal(syncWsData.state, "dry-run");
  assert.equal(syncWsData.mode, "workspace");
  assert.equal(syncWsData.version, rootPkgVersion);
  assert.equal(syncWsData.packages.length, 5);
  assert.ok(syncWsData.packages.some((p) => p.dir === "react"));

  const tmpWsRoot = mkdtempSync(path.join(os.tmpdir(), "ohlao-ui-sync-ws-"));
  try {
    const wsTarget = path.join(tmpWsRoot, "vendor", "ai-design-system");
    const syncWsLive = runUi(["sync", "--mode", "workspace", "--framework", "react", "--target", wsTarget]);
    assert.equal(syncWsLive.status, 0, syncWsLive.stderr);
    const syncWsLiveData = JSON.parse(syncWsLive.stdout);
    assert.equal(syncWsLiveData.state, "synced");
    assert.equal(syncWsLiveData.packages.length, 5);
    assert.ok(existsSync(path.join(wsTarget, "styles", "core.css")));
    assert.ok(existsSync(path.join(wsTarget, "styles", "languages", "ios.css")));
    assert.ok(existsSync(path.join(wsTarget, "effects", "studio-3d.js")));
    assert.ok(existsSync(path.join(wsTarget, "effects", "index.d.ts")));
    assert.ok(existsSync(path.join(wsTarget, "react", "layered.css")));
  } finally {
    rmSync(tmpWsRoot, { recursive: true, force: true });
  }
});

test("ui audit exits 0 on clean files and exits 1 with structured issues on AI-slop violations", () => {
  const tmpRoot = mkdtempSync(path.join(os.tmpdir(), "ohlao-ui-audit-"));
  try {
    const cleanDir = path.join(tmpRoot, "clean");
    mkdirSync(cleanDir, { recursive: true });
    writeFileSync(
      path.join(cleanDir, "CleanCase.vue"),
      [
        "<script setup lang=\"ts\">",
        "const onScroll = () => requestAnimationFrame(() => {});",
        "window.addEventListener('scroll', onScroll, { passive: true });",
        "</script>",
        "<template><section class=\"hero\"><h2>Ship faster with precision</h2></section></template>",
        "<style scoped>.hero { color: var(--ui-text); font-weight: 600; }</style>",
      ].join("\n"),
      "utf8",
    );

    const cleanRes = runUi(["audit", cleanDir]);
    assert.equal(cleanRes.status, 0, cleanRes.stderr);
    const cleanData = JSON.parse(cleanRes.stdout);
    assert.equal(cleanData.state, "clean");
    assert.equal(cleanData.scannedFiles, 1);
    assert.equal(cleanData.issueCount, 0);
    assert.deepEqual(cleanData.issues, []);

    const cleanRaw = runUi(["audit", cleanDir, "--raw"]);
    assert.equal(cleanRaw.status, 0, cleanRaw.stderr);
    assert.match(cleanRaw.stdout, /# Craft UI 审美门禁报告（ui audit）/);
    assert.match(cleanRaw.stdout, /状态：`clean`/);

    const dirtyDir = path.join(tmpRoot, "dirty");
    mkdirSync(dirtyDir, { recursive: true });
    writeFileSync(
      path.join(dirtyDir, "SlopSample.tsx"),
      [
        "export function SlopSample() {",
        "  window.addEventListener('scroll', () => {});",
        "  window.alert('saved');",
        "  if (window.confirm('Delete item?')) {}",
        "  return (",
        "    <div description=\"在此页面您可以查看并管理当前工作区下的所有成员权限、API 密钥配额以及审计日志记录。\" className=\"font-black\" style={{ background: '#6366f1', color: '#ffffff', borderColor: '#8b5cf6' }}>",
        "      Revolutionize your world class product with effortless AI",
        "    </div>",
        "  );",
        "}",
      ].join("\n"),
      "utf8",
    );
    writeFileSync(
      path.join(dirtyDir, "slop.css"),
      ".hero-title { font-weight: 900; color: #8b5cf6; transition: all 200ms ease; backdrop-filter: blur(48px); }\n.ui-button { color: #000 !important; }\n.custom-override { --ui-surface: #ffffff !important; }\n",
      "utf8",
    );

    const dirtyRes = runUi(["audit", dirtyDir]);
    assert.equal(dirtyRes.status, 1, dirtyRes.stderr);
    const dirtyData = JSON.parse(dirtyRes.stdout);
    assert.equal(dirtyData.state, "warn");
    assert.equal(dirtyData.scannedFiles, 2);
    assert.ok(dirtyData.issueCount >= 11);
    const hitRules = new Set(dirtyData.issues.map((i) => i.rule));
    assert.ok(hitRules.has("hardcoded-indigo-violet"));
    assert.ok(hitRules.has("banned-marketing-filler"));
    assert.ok(hitRules.has("black-font-weight"));
    assert.ok(hitRules.has("raw-window-alert"));
    assert.ok(hitRules.has("raw-window-confirm"));
    assert.ok(hitRules.has("verbose-explanatory-copy"));
    assert.ok(hitRules.has("unthrottled-scroll-listener"));
    assert.ok(hitRules.has("css-transition-all"));
    assert.ok(hitRules.has("inline-hardcoded-color"));
    assert.ok(hitRules.has("important-ui-override"));
    assert.ok(hitRules.has("excessive-backdrop-blur"));
    assert.ok(hitRules.has("theme-token-override-risk"));
    assert.ok(dirtyData.issues.every((i) => typeof i.suggestion === "string" && i.suggestion.length > 0));

    const dirtyRaw = runUi(["audit", dirtyDir, "--raw"]);
    assert.equal(dirtyRaw.status, 1, dirtyRaw.stderr);
    assert.match(dirtyRaw.stdout, /状态：`warn`/);
    assert.match(dirtyRaw.stdout, /\[hardcoded-indigo-violet\]/);
    assert.match(dirtyRaw.stdout, /建议：/);
  } finally {
    rmSync(tmpRoot, { recursive: true, force: true });
  }
});

test("bump-version.mjs --check verifies root and all 7 workspace packages are aligned", () => {
  const bumpScript = path.join(root, "scripts", "bump-version.mjs");
  const res = spawnSync(process.execPath, [bumpScript, "--check"], {
    cwd: root,
    encoding: "utf8",
  });
  assert.equal(res.status, 0, res.stderr);
  const data = JSON.parse(res.stdout);
  assert.equal(data.state, "consistent");
  assert.equal(data.version, rootPkgVersion);
  assert.equal(data.packages.length, 7);
  assert.ok(data.internalDependenciesChecked >= 9);

  // Strict SemVer 2.0.0 leading-zero guard for cross-year CalVer (YY.MDD.N):
  // reject 27.0101.1 (breaks npm & node-semver) while accepting 27.101.1 and 27.1001.1.
  const badRes = spawnSync(process.execPath, [bumpScript, "27.0101.1", "--dry-run"], {
    cwd: root,
    encoding: "utf8",
  });
  assert.equal(badRes.status, 2);
  assert.match(badRes.stdout, /leading zeros/i);

  for (const goodVer of ["27.101.1", "27.930.1", "27.1001.1"]) {
    const okRes = spawnSync(process.execPath, [bumpScript, goodVer, "--dry-run"], {
      cwd: root,
      encoding: "utf8",
    });
    assert.equal(okRes.status, 0, `${goodVer} should be accepted: ${okRes.stdout} ${okRes.stderr}`);
  }
});

test("core.css includes native-controls.css browser polish & pseudo-elements", () => {
  const coreCss = readFileSync(path.join(root, "packages", "styles", "core.css"), "utf8");
  for (const needle of [
    "color-scheme: dark;",
    ":-webkit-autofill",
    "appearance: base-select;",
    "::-webkit-search-cancel-button",
    "::-webkit-inner-spin-button",
    "::-webkit-slider-thumb",
    "::-webkit-calendar-picker-indicator",
    "::-webkit-resizer",
    "::-webkit-details-marker",
    "::selection",
    "caret-color: var(--ui-accent);",
  ]) {
    assert.ok(coreCss.includes(needle), `Missing ${needle} in packages/styles/core.css`);
  }
});

test("ui optimize prioritizes consumer performance/theme/aesthetic suggestions and safely applies --fix in temp dir", () => {
  const tmpRoot = mkdtempSync(path.join(os.tmpdir(), "ohlao-ui-optimize-"));
  try {
    const appDir = path.join(tmpRoot, "app");
    mkdirSync(appDir, { recursive: true });
    const vueFile = path.join(appDir, "SamplePage.vue");
    const cssFile = path.join(appDir, "sample.css");

    writeFileSync(
      vueFile,
      [
        "<script setup lang=\"ts\">",
        "import '@ai-design-system/ui/style.css';",
        "window.addEventListener('scroll', () => {});",
        "if (window.confirm('Reset settings?')) {}",
        "</script>",
        "<template><section description=\"Manage, configure, and review all workspace members, billing quotas, and audit policies from this centralized control panel.\"><h1 class=\"font-black from-indigo-500\" style=\"color: #ffffff\">Revolutionize workflow</h1><button>✨ 开始体验 →</button><p>钱包余额 · 缓存 74% · 1月2日 12:33</p><span>点击编辑配置</span></section></template>",
      ].join("\n"),
      "utf8",
    );
    writeFileSync(
      cssFile,
      [
        ".card { font-weight: 900; transition: all 200ms ease; backdrop-filter: blur(48px); }",
        ".badge { transition: all; }",
        ".fade { transition: opacity 250ms linear; }",
        ".spin-indicator { transition: transform 1s linear; }",
        ".ui-button { color: #000 !important; }",
        ".panel { opacity: 0.5; --ui-surface: #ffffff; }",
      ].join("\n"),
      "utf8",
    );

    const previewRes = runUi(["optimize", appDir]);
    assert.equal(previewRes.status, 0, previewRes.stderr);
    const previewData = JSON.parse(previewRes.stdout);
    assert.equal(previewData.state, "advised");
    assert.equal(previewData.scannedFiles, 2);
    assert.equal(previewData.fixedCount, 0);
    assert.ok(previewData.summary.high >= 5);
    assert.ok(previewData.summary.fixable >= 4);
    const rules = new Set(previewData.suggestions.map((s) => s.rule));
    assert.ok(rules.has("full-bundle-style-import"));
    assert.ok(rules.has("inline-hardcoded-color"));
    assert.ok(rules.has("css-transition-all"));
    assert.ok(rules.has("black-font-weight"));
    assert.ok(rules.has("excessive-backdrop-blur"));
    assert.ok(rules.has("important-ui-override"));
    assert.ok(rules.has("unthrottled-scroll-listener"));
    assert.ok(rules.has("banned-marketing-filler"));
    assert.ok(rules.has("raw-window-confirm"));
    assert.ok(rules.has("verbose-explanatory-copy"));
    assert.ok(rules.has("container-opacity-dimming"));
    assert.ok(rules.has("hardcoded-ui-token-override"));
    assert.ok(rules.has("linear-ui-transition"));
    assert.ok(rules.has("hardcoded-indigo-violet"));
    assert.ok(rules.has("decorative-ui-glyphs"));
    assert.ok(rules.has("middot-metadata-soup"));
    assert.ok(rules.has("bare-copy-filler"));
    const linearHits = previewData.suggestions.filter((s) => s.rule === "linear-ui-transition");
    assert.equal(linearHits.length, 1, "continuous spin-indicator should be excluded from linear-ui-transition");
    assert.ok(previewData.expectedBenefits.length >= 4);
    // High-priority suggestions precede low-priority ones
    const priorities = previewData.suggestions.map((s) => s.priority);
    const firstLow = priorities.indexOf("low");
    const lastHigh = priorities.lastIndexOf("high");
    assert.ok(firstLow > lastHigh, "high priority suggestions must appear before low priority ones");

    const rawPreview = runUi(["optimize", appDir, "--raw"]);
    assert.equal(rawPreview.status, 0, rawPreview.stderr);
    assert.match(rawPreview.stdout, /# Craft UI 主动优化报告（ui optimize）/);
    assert.match(rawPreview.stdout, /layered\.css/);
    assert.match(rawPreview.stdout, /预期收益：/);

    const fixRes = runUi(["optimize", appDir, "--fix"]);
    assert.equal(fixRes.status, 0, fixRes.stderr);
    const fixData = JSON.parse(fixRes.stdout);
    assert.equal(fixData.state, "fixed");
    assert.ok(fixData.fixedCount >= 5);
    assert.equal(fixData.modifiedFiles.length, 2);

    const updatedVue = readFileSync(vueFile, "utf8");
    const updatedCss = readFileSync(cssFile, "utf8");
    assert.ok(!updatedVue.includes("font-black"));
    assert.ok(updatedVue.includes("font-semibold"));
    assert.ok(updatedVue.includes("color: #ffffff"), "unsafe inline color rewrite should not happen");
    assert.ok(updatedCss.includes("font-weight: 600"));
    assert.ok(!updatedCss.includes("font-weight: 900"));
    assert.ok(!updatedCss.includes("transition: all"));
    assert.ok(updatedCss.includes("transition: color, background-color, border-color, transform, opacity;"));
    assert.ok(updatedCss.includes("color 200ms ease, background-color 200ms ease, border-color 200ms ease, transform 200ms ease, opacity 200ms ease"));
    assert.ok(updatedCss.includes("blur(16px)"));
    assert.ok(updatedCss.includes(".fade { transition: opacity 250ms var(--ui-ease-out); }"));
    assert.ok(updatedCss.includes(".spin-indicator { transition: transform 1s linear; }"), "spin indicator transition should not be altered");
    assert.ok(updatedCss.includes(".ui-button { color: #000 !important; }"), "unsafe !important override stays untouched");

    const cleanTargetDir = path.join(tmpRoot, "clean");
    mkdirSync(cleanTargetDir, { recursive: true });
    writeFileSync(
      path.join(cleanTargetDir, "Clean.css"),
      ".card { color: var(--ui-text); font-weight: 600; transition: transform 150ms ease; }\n",
      "utf8",
    );
    const cleanOptRes = runUi(["optimize", cleanTargetDir]);
    assert.equal(cleanOptRes.status, 0, cleanOptRes.stderr);
    assert.equal(JSON.parse(cleanOptRes.stdout).state, "clean");
  } finally {
    rmSync(tmpRoot, { recursive: true, force: true });
  }
});

test("ui doctor, list, find, brief, and prompt enforce the 3-tier theme & component priority and 6 motion reference mappings", async () => {
  const engine = await import("../scripts/lib/ui-engine.mjs");

  const docRes = runUi(["doctor"]);
  assert.equal(docRes.status, 0, docRes.stderr);
  const docData = JSON.parse(docRes.stdout);
  assert.ok(docData.priorityHierarchy);
  assert.deepEqual(
    docData.priorityHierarchy.curatedMainThemes.map((t) => t.pack),
    ["paper", "liquid", "frost-gold", "ink"],
  );
  assert.equal(docData.priorityHierarchy.tiers.length, 3);
  assert.equal(docData.priorityHierarchy.tiers[0].tier, "tier1");
  assert.equal(docData.priorityHierarchy.tiers[0].components.length, 30);
  assert.equal(docData.priorityHierarchy.tiers[0].count, 60);
  assert.match(docData.priorityHierarchy.tiers[2].guardrail, /UiRotaryDial/);

  const listRes = engine.runList({ framework: "react", layer: "core" });
  assert.equal(listRes.exitCode, 0);
  const listData = listRes.payload;
  assert.equal(listData.state, "matched");
  assert.ok(listData.recommendedSummary);
  assert.equal(listData.recommendedSummary.tierCounts.tier1, 30);
  assert.ok(listData.recommendedSummary.tier1Mainline.includes("UiButton"));
  assert.ok(listData.recommendedSummary.tier1Mainline.includes("UiDataTable"));
  assert.ok(listData.recommendedSummary.tier1Mainline.includes("UiAppearancePicker"));
  assert.equal(listData.items[0].tier, "tier1");
  const lastTier1Idx = listData.items.map((x) => x.tier).lastIndexOf("tier1");
  const firstTier3Idx = listData.items.map((x) => x.tier).indexOf("tier3");
  assert.ok(lastTier1Idx < firstTier3Idx, "tier1 mainline components must precede tier3 domain components");

  const findBtn = engine.runFind({ framework: "react", query: "button" });
  assert.equal(findBtn.exitCode, 0);
  const findBtnItems = findBtn.payload.items;
  const uiBtnIdx = findBtnItems.findIndex((x) => x.name === "UiButton");
  const morphBtnIdx = findBtnItems.findIndex((x) => x.name === "UiLiquidMorphButton");
  assert.ok(uiBtnIdx >= 0);
  if (morphBtnIdx >= 0) {
    assert.ok(uiBtnIdx < morphBtnIdx, "Tier 1 UiButton should rank ahead of Tier 3 shader button");
  }

  const briefAdmin = engine.runBrief({ framework: "vue", page: "admin" });
  assert.equal(briefAdmin.exitCode, 0);
  const briefAdminData = briefAdmin.payload;
  assert.ok(briefAdminData.priorityHierarchy);
  assert.ok(briefAdminData.components.some((c) => c.name === "UiAppearancePicker" && c.tier === "tier1"));
  assert.ok(briefAdminData.components.some((c) => c.name === "UiFilterBar" && c.tier === "tier2"));
  assert.match(briefAdminData.prompt, /默认第一层（4 套精选主风格 \+ Core 30 日常主力组件）/);

  const tier3Prompt = engine.runPrompt({ framework: "vue", query: "UiRotaryDial" });
  assert.equal(tier3Prompt.exitCode, 0);
  const tier3Data = tier3Prompt.payload;
  assert.equal(tier3Data.tier, "tier3");
  assert.match(tier3Data.prompt, /第三层选型克制纪律/);

  // 6 external motion reference libraries map directly to existing Craft UI components
  const cliMotionCheck = runUi(["find", "--framework", "react", "animate-ui sliding-highlight"]);
  assert.equal(cliMotionCheck.status, 0, cliMotionCheck.stderr);
  assert.ok(JSON.parse(cliMotionCheck.stdout).items.some((x) => x.name === "UiTabs"));

  const motionQueries = [
    ["react", "uiarc undo-toast", "UiToastProvider"],
    ["vue", "uiarc hold-to-confirm", "UiButton"],
    ["react", "uiarc expanding-search", "UiExpandableSearch"],
    ["react", "animate-ui 复制打勾", "UiCopyButton"],
    ["vue", "reactbits decrypted-text", "UiTextScramble"],
    ["react", "reactbits scroll-reveal-text", "UiTaglineReveal"],
    ["vue", "motion-primitives morphing-popover", "UiMorphPopover"],
    ["react", "cult-ui dynamic-island", "UiDynamicIsland"],
    ["react", "aceternity focus-cards", "UiFocusCards"],
    ["react", "libraries.dev thinking-orbs", "UiPresenceOrb"],
    ["react", "libraries.dev liquid-metal", "UiLiquidMorphButton"],
    ["react", "libraries.dev magnet-tracking", "UiMagneticField"],
    ["react", "number-flow", "UiSlotCounter"],
    ["vue", "bklit spark-area", "UiSparkAreaChart"],
    ["react", "sileo spring-toast", "UiToastProvider"],
    ["vue", "tablecn midday", "UiDataTable"],
    ["react", "tweakcn dialkit", "UiAppearancePicker"],
    ["vue", "torph morph-text", "UiMorphText"],
    ["react", "json-render generative-ui", "UiGenerativeView"],
    ["vue", "streamdown", "UiChatMessage"],
    ["react", "three.js blender webgpu", "UiBackdrop"],
  ];
  for (const [fw, q, expectedName] of motionQueries) {
    const res = engine.runFind({ framework: fw, query: q });
    assert.equal(res.exitCode, 0, `${fw} "${q}": ${JSON.stringify(res.payload)}`);
    assert.ok(
      res.payload.items.some((x) => x.name === expectedName),
      `Expected ${expectedName} in find results for "${q}", got: ${res.payload.items.map((x) => x.name).join(", ")}`,
    );
  }
  assert.ok(briefAdminData.externalMotionGuidance);
  assert.equal(briefAdminData.externalMotionGuidance.sources.length, 15);
  assert.match(briefAdminData.prompt, /15 大外部组件\/动效参考直用映射/);

  // Pure per-component Markdown spec (ui show --markdown) & synced llms.txt
  const showMdRes = runUi(["show", "--framework", "react", "UiButton", "--markdown"]);
  assert.equal(showMdRes.status, 0, showMdRes.stderr);
  assert.match(showMdRes.stdout, /^# UiButton \(`react:UiButton`\)/);
  assert.match(showMdRes.stdout, /## API Reference/);
  assert.match(showMdRes.stdout, /--ui-accent/);
  assert.match(showMdRes.stdout, /prefers-reduced-motion/);
  assert.match(showMdRes.stdout, /:focus-visible/);

  const rootLlms = readFileSync(path.join(root, "llms.txt"), "utf8").replaceAll("\r\n", "\n");
  const publicLlms = readFileSync(path.join(root, "apps", "catalog", "public", "llms.txt"), "utf8").replaceAll("\r\n", "\n");
  assert.equal(rootLlms, publicLlms, "root llms.txt and apps/catalog/public/llms.txt must match");
  assert.match(rootLlms, /## Rules for Agents \(10 Interaction, Copy & Micro-Data Standards\)/);
  assert.match(rootLlms, /## Tier 1 — Core 30 Everyday Primitives/);
  assert.match(rootLlms, /UiToastProvider/);
  assert.match(rootLlms, /--markdown/);

  // 10 Interaction & Micro-Data Standards contract in brief + intent-driven find mappings
  assert.ok(Array.isArray(briefAdminData.interactionStandards));
  assert.equal(briefAdminData.interactionStandards.length, 10);
  assert.deepEqual(
    briefAdminData.interactionStandards.map((s) => s.id),
    [
      "self-explanatory",
      "progressive-disclosure",
      "spatial-continuity",
      "keyboard-command-first",
      "optimistic-ui",
      "undo-over-confirm",
      "polished-edge-states",
      "context-aware",
      "intent-driven",
      "micro-data-hierarchy",
    ],
  );
  assert.match(briefAdminData.prompt, /十大交互、文案与信息架构标准契约/);
  assert.match(briefAdminData.prompt, /撤销优于确认/);
  assert.match(briefAdminData.prompt, /信息重力、数值编码与标签徽章纪律/);

  const intentChecks = [
    ["vue", "撤销", ["UiToastProvider"]],
    ["react", "undo", ["UiToastProvider"]],
    ["vue", "键盘指令", ["UiCommand", "UiShortcutKey"]],
    ["react", "快捷键", ["UiCommand", "UiShortcutKey"]],
    ["vue", "渐进披露", ["UiDrawer", "UiPopover", "UiAccordion"]],
    ["react", "渐进披露", ["UiDrawer", "UiPopover", "UiAccordion"]],
    ["vue", "空状态", ["UiEmptyState", "UiAsyncState"]],
    ["react", "容错", ["UiEmptyState", "UiAsyncState"]],
    ["vue", "空间连续性", ["UiTabs"]],
    ["react", "上下文感知", ["UiAppearancePicker"]],
    ["react", "信息重力", ["UiStatCard", "UiMetadataList"]],
  ];
  for (const [fw, q, requiredNames] of intentChecks) {
    const res = engine.runFind({ framework: fw, query: q });
    assert.equal(res.exitCode, 0, `${fw} intent "${q}": ${JSON.stringify(res.payload)}`);
    const foundNames = res.payload.items.map((x) => x.name);
    for (const reqName of requiredNames) {
      assert.ok(
        foundNames.includes(reqName),
        `Expected ${reqName} when searching intent "${q}" (${fw}), got: ${foundNames.join(", ")}`,
      );
    }
  }
});

test("ui audit --downstream flags local design-token overrides, reverse radius bindings, duplicate spotlights, and dark white borders", () => {
  const tmpDir = mkdtempSync(path.join(os.tmpdir(), "ohlao-downstream-audit-"));
  try {
    const dirtyFile = path.join(tmpDir, "drift.css");
    writeFileSync(
      dirtyFile,
      [
        "html.ui-theme[data-ui-design='ios'] { --ui-radius: 8px; --ui-panel-radius: 16px; }",
        ":root { --ui-radius-control: var(--radius-control); }",
        ".card::after { background: radial-gradient(12rem circle at var(--ops-mx, 50%) var(--ops-my, 50%), #fff, transparent); }",
        ".dark .panel { border: 1px solid rgba(255, 255, 255, 0.72); }",
      ].join("\n"),
    );
    const dirtyRes = runUi(["audit", dirtyFile, "--downstream"]);
    assert.equal(dirtyRes.status, 1);
    const dirtyData = JSON.parse(dirtyRes.stdout);
    const rules = new Set(dirtyData.issues.map((i) => i.rule));
    assert.ok(rules.has("downstream-design-token-override"), `Missing design override: ${[...rules]}`);
    assert.ok(rules.has("downstream-reverse-ui-token"), `Missing reverse token: ${[...rules]}`);
    assert.ok(rules.has("downstream-duplicate-spotlight"), `Missing duplicate spotlight: ${[...rules]}`);
    assert.ok(rules.has("downstream-dark-white-border"), `Missing dark white border: ${[...rules]}`);

    const cleanFile = path.join(tmpDir, "clean.css");
    writeFileSync(
      cleanFile,
      [
        ".app-card { border-radius: var(--ui-panel-radius); border: 1px solid var(--ui-frame); }",
        ".app-control { border-radius: var(--ui-radius-control-capped); }",
      ].join("\n"),
    );
    const cleanRes = runUi(["audit", cleanFile, "--downstream"]);
    assert.equal(cleanRes.status, 0, cleanRes.stdout);
    assert.equal(JSON.parse(cleanRes.stdout).state, "clean");
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("ui audit --downstream catches undefined --ui-warn*, clipped dialogs, low-z toasts, and hover button vertical shifts without false positives", () => {
  const tmpDir = mkdtempSync(path.join(os.tmpdir(), "ohlao-p0-guardrails-"));
  try {
    const dirtyCss = path.join(tmpDir, "pitfalls.css");
    writeFileSync(
      dirtyCss,
      [
        ".warn-banner { color: var(--ui-warn); background: var(--ui-warn-soft); }",
        ".custom-modal.ui-dialog { overflow: hidden; }",
        ".custom-modal.ui-dialog > .ui-dialog-body { overflow-y: auto; }",
        ".toast-host { position: fixed; top: 16px; right: 16px; z-index: 65; }",
        ".action-btn:hover { transform: translateY(-1.5px); }",
      ].join("\n"),
    );
    const dirtyRes = runUi(["audit", dirtyCss, "--downstream"]);
    assert.equal(dirtyRes.status, 1, dirtyRes.stdout);
    const dirtyRules = new Set(JSON.parse(dirtyRes.stdout).issues.map((i) => i.rule));
    assert.ok(dirtyRules.has("undefined-ui-warn-token"), `Missing undefined-ui-warn-token: ${[...dirtyRules]}`);
    assert.ok(dirtyRules.has("dialog-overflow-hidden-clip"), `Missing dialog-overflow-hidden-clip: ${[...dirtyRules]}`);
    assert.ok(dirtyRules.has("toast-below-overlay-z"), `Missing toast-below-overlay-z: ${[...dirtyRules]}`);
    assert.ok(dirtyRules.has("hover-button-vertical-shift"), `Missing hover-button-vertical-shift: ${[...dirtyRules]}`);

    const unpairedClipCss = path.join(tmpDir, "unpaired-clip.css");
    writeFileSync(unpairedClipCss, ".bare-modal.ui-dialog { max-height: 90vh; overflow: hidden; }\n");
    const unpairedRes = runUi(["audit", unpairedClipCss, "--downstream"]);
    assert.equal(unpairedRes.status, 1, unpairedRes.stdout);
    assert.ok(
      JSON.parse(unpairedRes.stdout).issues.some((i) => i.rule === "dialog-overflow-hidden-clip"),
      "Expected unpaired .ui-dialog overflow:hidden to be flagged",
    );

    const cleanCss = path.join(tmpDir, "healthy.css");
    writeFileSync(
      cleanCss,
      [
        ".warn-banner { color: var(--ui-warning); background: var(--ui-warning-soft); border-color: var(--ui-warning-border); }",
        ".ui-dialog.drawer-shell { display: flex; flex-direction: column; overflow: hidden; }",
        ".drawer-scroll-body { flex: 1; min-height: 0; overflow-y: auto; }",
        ".toast-host { position: fixed; top: 46px; right: 16px; z-index: var(--ui-z-toast, 2400); }",
        ".toast-badge { z-index: 1; }",
        ".icon-btn:hover { background: var(--ui-soft); transform: translateY(-50%); }",
        ".send-btn:hover svg { transform: translateY(-1.5px); }",
        ".action-btn:active { transform: scale(0.97); }",
      ].join("\n"),
    );
    const cleanRes = runUi(["audit", cleanCss, "--downstream"]);
    assert.equal(cleanRes.status, 0, cleanRes.stdout);
    assert.equal(JSON.parse(cleanRes.stdout).state, "clean");
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("UiStepper dots variant aligns connector line and compensates non-metric markers on one horizontal axis", () => {
  const domainCss = readFileSync(path.join(root, "packages/styles/domain.css"), "utf8");
  const coreCss = readFileSync(path.join(root, "packages/styles/core.css"), "utf8");
  for (const [label, css] of [["domain.css", domainCss], ["core.css", coreCss]]) {
    assert.match(
      css,
      /\.ui-stepper\[data-variant=["']?dots["']?\]:has\(\.ui-stepper-metric\)\s*\.ui-stepper-step::before/,
      `${label} must align all dot connectors on one axis when any step displays a metric`,
    );
    assert.match(
      css,
      /\.ui-stepper\[data-variant=["']?dots["']?\]:has\(\.ui-stepper-metric\)\s*\.ui-stepper-step:not\(:has\(\.ui-stepper-metric\)\)\s*\.ui-stepper-marker/,
      `${label} must reserve metric height on non-metric steps to eliminate staircase jogs`,
    );
  }
});

test("ui audit enforces 10th Iron Law (middot-metadata-soup, bare-copy-filler, decorative-english-status-in-zh) without false positives on peer pairs or protocol nouns", () => {
  const tmpDir = mkdtempSync(path.join(os.tmpdir(), "ohlao-rule10-audit-"));
  try {
    const dirtyTsx = path.join(tmpDir, "DirtyCard.tsx");
    writeFileSync(
      dirtyTsx,
      [
        "export function DirtyCard() {",
        "  return (",
        "    <div>",
        "      <span>ACTIVE</span>",
        "      <span>{ok ? 'NATIVE CHANNEL' : 'STANDBY'}</span>",
        "      <p>钱包余额 · 缓存命中 74% · 1月2日 12:33</p>",
        "      <small>点击编辑配置</small>",
        "      <span>craft-material-light</span>",
        "    </div>",
        "  );",
        "}",
      ].join("\n"),
    );
    const dirtyRes = runUi(["audit", dirtyTsx]);
    assert.equal(dirtyRes.status, 1);
    const dirtyRules = new Set(JSON.parse(dirtyRes.stdout).issues.map((i) => i.rule));
    assert.ok(dirtyRules.has("decorative-english-status-in-zh"), "should catch ACTIVE/STANDBY/NATIVE CHANNEL");
    assert.ok(dirtyRules.has("middot-metadata-soup"), "should catch multi-middot heterogeneous soup");
    assert.ok(dirtyRules.has("bare-copy-filler"), "should catch instructional filler and exposed skin IDs");

    const cleanTsx = path.join(tmpDir, "CleanCard.tsx");
    writeFileSync(
      cleanTsx,
      [
        "type ChannelState = 'ACTIVE' | 'STANDBY';",
        "export function CleanCard({ state }: { state: ChannelState }) {",
        "  const label = state === 'ACTIVE' ? '运行中' : '待机';",
        "  return (",
        "    <div>",
        "      <span>可用余额</span>",
        "      <strong>$41,366.60</strong>",
        "      <span>中文 · 14px</span>",
        "      <span>PRO</span>",
        "      <span>MCP</span>",
        "      <span>{label}</span>",
        "      <time>12:33 同步</time>",
        "    </div>",
        "  );",
        "}",
      ].join("\n"),
    );
    const cleanRes = runUi(["audit", cleanTsx]);
    assert.equal(cleanRes.status, 0, cleanRes.stdout);
    assert.equal(JSON.parse(cleanRes.stdout).state, "clean");
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
});
