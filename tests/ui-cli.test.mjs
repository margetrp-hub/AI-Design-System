import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const uiScript = path.join(root, "scripts", "ui.mjs");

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
  assert.match(res.stdout, /^# OHLao Craft UI 组件迁移配方：UiTaskLog \(vue:UiTaskLog\)/);
  assert.match(res.stdout, /@ai-design-system\/styles\/ai\.css/);
  assert.match(res.stdout, /empty \/ pending \/ error \/ recovery/);
});

test("ui prompt exits with code 3 when component is unavailable for target framework", () => {
  const res = runUi(["prompt", "--framework", "react", "UiLayout"]);
  assert.equal(res.status, 3);
  const data = JSON.parse(res.stdout);
  assert.equal(data.state, "unavailable");
  assert.ok(Array.isArray(data.related));
  assert.ok(data.related.includes("vue:UiLayout"));
});

test("ui doctor reports 415 components and v1.6.1 keywords cover optical glass, appearance picker, navbar, focus cards, expandable search, media, and sync", () => {
  const doc = runUi(["doctor"]);
  assert.equal(doc.status, 0, doc.stderr);
  const doctorData = JSON.parse(doc.stdout);
  assert.equal(doctorData.state, "ready");
  assert.equal(doctorData.components, 415);
  assert.equal(doctorData.packages.vue.version, "1.6.1");
  assert.equal(doctorData.packages.react.version, "1.6.1");

  const appearance = runUi(["find", "--framework", "react", "appearance"]);
  assert.equal(appearance.status, 0, appearance.stderr);
  assert.ok(JSON.parse(appearance.stdout).items.some((i) => i.id === "react:UiAppearancePicker"));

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
  assert.match(briefRaw.stdout, /# DESIGN\.md · ADMIN 设计简报（vue · geist · v1\.6\.1）/);
  assert.match(briefRaw.stdout, /Reference Lock/);
  assert.match(briefRaw.stdout, /Decision Ledger/);

  const installReact = runUi(["install", "--framework", "react"]);
  assert.equal(installReact.status, 0, installReact.stderr);
  const reactInstallData = JSON.parse(installReact.stdout);
  assert.equal(reactInstallData.state, "matched");
  assert.equal(reactInstallData.pnpmOverrides["@ai-design-system/react"], "file:vendor/ai-design-system-react-1.6.1.tgz");
  assert.equal(reactInstallData.pnpmOverrides["@ai-design-system/tokens"], "file:vendor/ai-design-system-tokens-1.6.1.tgz");
  assert.equal(reactInstallData.pnpmOverrides["@ai-design-system/styles"], "file:vendor/ai-design-system-styles-1.6.1.tgz");
  assert.equal(reactInstallData.pnpmOverrides["@ai-design-system/effects"], "file:vendor/ai-design-system-effects-1.6.1.tgz");
  assert.equal(reactInstallData.pnpmOverrides["@ai-design-system/stream"], "file:vendor/ai-design-system-stream-1.6.1.tgz");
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
  assert.equal(syncTgzData.version, "1.6.1");
  assert.equal(syncTgzData.copied.length, 5);

  const syncCss = runUi(["sync", "--mode", "css", "--target", "./tmp-sync-css", "--dry-run"]);
  assert.equal(syncCss.status, 0, syncCss.stderr);
  const syncCssData = JSON.parse(syncCss.stdout);
  assert.equal(syncCssData.state, "dry-run");
  assert.equal(syncCssData.mode, "css");
  assert.equal(syncCssData.version, "1.6.1");
  assert.ok(syncCssData.files.includes("ai.css"));
  assert.ok(syncCssData.files.includes("languages/astryx.css"));
});
