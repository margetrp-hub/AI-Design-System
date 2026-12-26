import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
const CHARTS = ["UiSankeyChart","UiHeatmapCalendar","UiBeeswarmChart","UiSlopeChart","UiBulletChart","UiTreemapChart","UiRiverChart","UiRoseChart"];
test("eight chart components export on Vue + React with micro-interactions", () => {
  const vue = read("packages/ui/src/charts.ts");
  const react = read("packages/react/src/charts-entry.ts");
  for (const n of CHARTS) { assert.ok(vue.includes(n), `Vue ${n}`); assert.ok(react.includes(n), `React ${n}`); }
  const core = read("packages/styles/core.css");
  for (const cls of [".ui-chart-series-0",".ui-chart-tooltip",".ui-chart-dimmed",".ui-chart-highlighted",".ui-chart-locked",".ui-chart-crosshair",".ui-chart-draw",".ui-chart-heat-4"]) {
    assert.ok(core.includes(cls), `core.css missing ${cls}`);
  }
  // zero hardcoded colors in chart components
  const files = CHARTS.map(n=>`packages/ui/src/data/${n}.vue`).concat(["packages/react/src/data/charts.tsx","packages/styles/src/charts.css"]);
  for (const f of files) {
    assert.ok(!/#[0-9a-fA-F]{3,8}\b|rgba?\(/.test(read(f)), `${f} has hardcoded color`);
  }
});
