import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  computeSplitArcLayout,
  computeCalendarMonthGrid,
  formatCalendarMonthTitle,
  getCalendarWeekdays,
} from "../packages/effects/index.js";
import * as ReactCharts from "../packages/react/dist/charts-entry.js";
import * as ReactDomain from "../packages/react/dist/domain-entry.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
const CHARTS = [
  "UiSankeyChart",
  "UiHeatmapCalendar",
  "UiBeeswarmChart",
  "UiSlopeChart",
  "UiBulletChart",
  "UiTreemapChart",
  "UiRiverChart",
  "UiRoseChart",
  "UiSplitArcChart",
];

test("chart components export on Vue + React with micro-interactions and zero hardcoded colors", () => {
  const vue = read("packages/ui/src/charts.ts");
  const react = read("packages/react/src/charts-entry.ts");
  for (const n of CHARTS) {
    assert.ok(vue.includes(n), `Vue ${n}`);
    assert.ok(react.includes(n), `React ${n}`);
  }
  const core = read("packages/styles/core.css");
  for (const cls of [
    ".ui-chart-series-0",
    ".ui-chart-tooltip",
    ".ui-chart-dimmed",
    ".ui-chart-highlighted",
    ".ui-chart-locked",
    ".ui-chart-crosshair",
    ".ui-chart-draw",
    ".ui-chart-heat-4",
    ".ui-split-arc",
    ".ui-split-arc-tray",
    ".ui-calendar-legend",
  ]) {
    assert.ok(core.includes(cls), `core.css missing ${cls}`);
  }
  const files = CHARTS.map((n) => `packages/ui/src/data/${n}.vue`).concat([
    "packages/ui/src/workbench/UiCalendarMonth.vue",
    "packages/react/src/data/charts.tsx",
    "packages/styles/src/charts.css",
    "packages/styles/src/workbench.css",
  ]);
  for (const f of files) {
    assert.ok(!/#[0-9a-fA-F]{3,8}\b|rgba?\(/.test(read(f)), `${f} has hardcoded color`);
  }
});

test("computeSplitArcLayout computes symmetric dual L->R split arcs, auto tones, and zero-fill safety", () => {
  const dual = computeSplitArcLayout(
    [
      { id: "5h", label: "5h", value: 7, tone: "auto", meta: "1h 29m" },
      { id: "7d", label: "7d", value: 85, tone: "auto", meta: "6d 20h" },
    ],
    { gapDeg: 22, thresholdMode: "remaining" },
  );
  assert.equal(dual.arcs.length, 2);
  // Top arc sweeps clockwise from -79° to +79°
  assert.equal(dual.arcs[0].startDeg, -79);
  assert.equal(dual.arcs[0].endDeg, 79);
  assert.equal(dual.arcs[0].tone, "danger");
  assert.equal(dual.arcs[0].displayValue, "7%");
  assert.equal(dual.arcs[0].hasFill, true);
  assert.ok(dual.arcs[0].dashOffset > dual.arcs[0].arcLength * 0.9);
  // Bottom arc sweeps counter-clockwise from 259° to 101° (left-to-right across 6 o'clock)
  assert.equal(dual.arcs[1].startDeg, 259);
  assert.equal(dual.arcs[1].endDeg, 101);
  assert.equal(dual.arcs[1].tone, "success");
  assert.equal(dual.arcs[1].displayValue, "85%");
  assert.ok(dual.arcs[1].dashOffset < dual.arcs[1].arcLength * 0.2);

  // Zero-value arc hides fill stroke so rounded cap does not draw stray dot
  const zero = computeSplitArcLayout([{ label: "empty", value: 0, tone: "info" }]);
  assert.equal(zero.arcs[0].hasFill, false);
  assert.equal(zero.arcs[0].displayValue, "0%");

  // 3-arc split divides 360° evenly
  const tri = computeSplitArcLayout([
    { label: "A", value: 30 },
    { label: "B", value: 60 },
    { label: "C", value: 90 },
  ]);
  assert.equal(tri.arcs.length, 3);
  assert.ok(tri.arcs.every((a) => Math.abs(a.spanDeg - 98) < 0.01));
});

test("computeCalendarMonthGrid builds compact 5-row schedule grids and localized headers", () => {
  const dec = computeCalendarMonthGrid(2026, 12, { weekStartsOn: 1, fixedWeeks: false });
  assert.equal(dec.rows, 5);
  assert.equal(dec.cells.length, 35);
  assert.equal(dec.cells[0].iso, "2026-11-30");
  assert.equal(dec.cells[0].outside, true);
  assert.equal(dec.cells[1].iso, "2026-12-01");
  assert.equal(dec.cells[1].outside, false);
  assert.equal(dec.cells[33].iso, "2027-01-02");
  assert.equal(dec.cells[33].outside, true);

  const fixed = computeCalendarMonthGrid(2026, 12, { weekStartsOn: 1, fixedWeeks: true });
  assert.equal(fixed.rows, 6);
  assert.equal(fixed.cells.length, 42);

  assert.equal(formatCalendarMonthTitle(2026, 12, "en"), "December 2026");
  assert.equal(formatCalendarMonthTitle(2026, 12, "zh"), "2026 年 12 月");
  assert.deepEqual(getCalendarWeekdays("en", 1), ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]);
  assert.deepEqual(getCalendarWeekdays("en", 0)[0], "Sun");
});

test("React UiSplitArcChart and upgraded UiCalendarMonth schedule mode render SSR cleanly", () => {
  const ringHtml = renderToStaticMarkup(
    React.createElement(ReactCharts.UiSplitArcChart, {
      title: "Codex",
      arcs: [
        { id: "5h", label: "5h", value: 7, tone: "auto", meta: "1h 29m" },
        { id: "7d", label: "7d", value: 85, tone: "auto", meta: "6d 20h" },
      ],
      centerValue: "85%",
    }),
  );
  assert.ok(ringHtml.includes("ui-split-arc"));
  assert.ok(ringHtml.includes("Codex"));
  assert.ok(ringHtml.includes("1h 29m"));
  assert.ok(ringHtml.includes("6d 20h"));
  assert.ok(ringHtml.includes("ui-split-arc-inner"));

  const calHtml = renderToStaticMarkup(
    React.createElement(ReactDomain.UiCalendarMonth, {
      variant: "schedule",
      locale: "en",
      year: 2026,
      month: 12,
      today: "2026-12-26",
      subtitle: "7-day resets",
      showNavigation: false,
      marks: [
        { date: "2026-12-27", label: "Antigravity", meta: "12/27 10:46", tone: "info", series: "antigravity" },
        { date: "2027-01-02", label: "Codex", meta: "1/2 10:52", tone: "success", series: "codex" },
      ],
      legend: [
        { id: "codex", series: "codex", label: "Codex", meta: "1/2 10:52", tone: "success", date: "2027-01-02" },
        { id: "antigravity", series: "antigravity", label: "Antigravity", meta: "12/27 10:46", tone: "info", date: "2026-12-27" },
      ],
    }),
  );
  assert.ok(calHtml.includes('data-variant="schedule"'));
  assert.ok(calHtml.includes("December 2026"));
  assert.ok(calHtml.includes("7-day resets"));
  assert.ok(calHtml.includes('data-today="true"'));
  assert.ok(calHtml.includes('data-outside="true"'));
  assert.ok(calHtml.includes('data-has-mark="true"'));
  assert.ok(calHtml.includes("ui-calendar-legend"));
  assert.ok(calHtml.includes("1/2 10:52"));
});
