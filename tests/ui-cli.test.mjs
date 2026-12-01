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
  assert.match(res.stdout, /^# AI-Design-System 组件迁移配方：UiTaskLog \(vue:UiTaskLog\)/);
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

test("ui doctor reports 107 components and v0.8.0 keywords cover popconfirm and 16-motion terms", () => {
  const doc = runUi(["doctor"]);
  assert.equal(doc.status, 0, doc.stderr);
  const doctorData = JSON.parse(doc.stdout);
  assert.equal(doctorData.state, "ready");
  assert.equal(doctorData.components, 107);
  assert.equal(doctorData.packages.vue.version, "0.8.0");
  assert.equal(doctorData.packages.react.version, "0.8.0");

  const pop = runUi(["find", "--framework", "react", "popconfirm"]);
  assert.equal(pop.status, 0, pop.stderr);
  assert.ok(JSON.parse(pop.stdout).items.some((i) => i.id === "react:UiPopconfirm"));

  const glow = runUi(["find", "--framework", "vue", "border-beam"]);
  assert.equal(glow.status, 0, glow.stderr);
  assert.ok(JSON.parse(glow.stdout).items.some((i) => i.id === "vue:UiGlowBorder"));

  const recipe = runUi(["prompt", "--framework", "react", "UiPopconfirm", "--raw"]);
  assert.equal(recipe.status, 0, recipe.stderr);
  assert.match(recipe.stdout, /import \{ UiPopconfirm \} from '@ai-design-system\/react\/core'/);
  assert.match(recipe.stdout, /16\/24\/32\/40px/);
  assert.match(recipe.stdout, /@ai-design-system\/react\/layered\.css/);

  const installReact = runUi(["install", "--framework", "react"]);
  assert.equal(installReact.status, 0, installReact.stderr);
  const reactInstallData = JSON.parse(installReact.stdout);
  assert.equal(reactInstallData.state, "matched");
  assert.equal(reactInstallData.pnpmOverrides["@ai-design-system/react"], "file:vendor/ai-design-system-react-0.8.0.tgz");
  assert.equal(reactInstallData.pnpmOverrides["@ai-design-system/tokens"], "file:vendor/ai-design-system-tokens-0.8.0.tgz");
  assert.equal(reactInstallData.pnpmOverrides["@ai-design-system/styles"], "file:vendor/ai-design-system-styles-0.8.0.tgz");
  assert.equal(reactInstallData.pnpmOverrides["@ai-design-system/effects"], "file:vendor/ai-design-system-effects-0.8.0.tgz");
  assert.equal(reactInstallData.pnpmOverrides["@ai-design-system/stream"], "file:vendor/ai-design-system-stream-0.8.0.tgz");
  assert.equal(reactInstallData.styleImports.layered, "@ai-design-system/react/layered.css");

  const installVue = runUi(["install", "--framework", "vue", "--dir", "vendor", "--raw"]);
  assert.equal(installVue.status, 0, installVue.stderr);
  assert.match(installVue.stdout, /@ai-design-system\/ui\/layered\.css/);
  assert.match(installVue.stdout, /pnpm\.overrides/);
});
