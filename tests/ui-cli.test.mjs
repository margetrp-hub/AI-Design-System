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
