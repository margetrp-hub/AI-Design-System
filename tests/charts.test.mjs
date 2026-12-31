import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  computeBarChartLayout,
  computeDotMatrixLayout,
  computeFunnelLayout,
  computeSplitArcLayout,
  computeCalendarMonthGrid,
  formatCalendarMonthTitle,
  getCalendarWeekdays,
} from "../packages/effects/index.js";
import * as ReactCharts from "../packages/react/dist/charts-entry.js";
import * as ReactDomain from "../packages/react/dist/domain-entry.js";
import * as ReactPrimitives from "../packages/react/dist/primitives-entry.js";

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
  "UiFunnelChart",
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

test("computeFunnelLayout, ranked bar sort, optical button CSS, and upgraded React admin/chart components", () => {
  const funnel = computeFunnelLayout([
    { id: "v", label: "访问", value: 120000, formattedValue: "120,000" },
    { id: "d", label: "下载", value: 78000, formattedValue: "78,000" },
    { id: "p", label: "付费", value: 4920, formattedValue: "4,920" },
  ]);
  assert.equal(funnel.stages.length, 3);
  assert.equal(funnel.stages[1].stepPct, 65);
  assert.equal(funnel.totalConversionPct, 4.1);
  assert.ok(funnel.stages[0].color.includes("color-mix"));

  const ranked = computeBarChartLayout(
    [
      { label: "搜索", value: 6400 },
      { label: "短视频", value: 14200 },
      { label: "社群", value: 2500 },
    ],
    [],
    { sort: "desc", colorMode: "monochrome" },
  );
  assert.deepEqual(
    ranked.rows.map((r) => r.label),
    ["短视频", "搜索", "社群"],
  );
  assert.ok(ranked.rows[0].bars[0].color.includes("color-mix"));

  const funnelHtml = renderToStaticMarkup(
    React.createElement(ReactCharts.UiFunnelChart, {
      title: "转化漏斗",
      stages: [
        { id: "v", label: "访问", value: 120000, formattedValue: "120,000" },
        { id: "d", label: "下载", value: 78000, formattedValue: "78,000" },
      ],
    }),
  );
  assert.ok(funnelHtml.includes("ui-funnel"));
  assert.ok(funnelHtml.includes("65%"));
  assert.ok(funnelHtml.includes("总转化 65%"));

  const dotsHtml = renderToStaticMarkup(
    React.createElement(ReactDomain.UiStepper, {
      variant: "dots",
      steps: [
        { id: "req", title: "需求", metric: "38/38", status: "done" },
        { id: "qa", title: "测试", metric: "31/47", status: "current" },
      ],
    }),
  );
  assert.ok(dotsHtml.includes('data-variant="dots"'));
  assert.ok(dotsHtml.includes("31/47"));

  const filterHtml = renderToStaticMarkup(
    React.createElement(ReactDomain.UiFilterBar, {
      matchedCount: 14,
      totalCount: 26,
      countUnit: "个空间",
      tabs: React.createElement("span", null, "全部"),
    }),
  );
  assert.ok(filterHtml.includes("ui-filter-tabs"));
  assert.ok(filterHtml.includes("ui-filter-count"));
  assert.ok(filterHtml.includes("14"));

  const tableHtml = renderToStaticMarkup(
    React.createElement(ReactPrimitives.UiDataTable, {
      caption: "订单列表",
      rowKey: "id",
      rows: [{ id: "O-1", name: "耳机", channel: "线上" }],
      columns: [
        { key: "name", label: "商品", locked: true },
        { key: "channel", label: "渠道", defaultHidden: true },
      ],
      selectable: true,
      selected: ["O-1"],
      floatingSelection: true,
      columnConfigurable: true,
      rowClickable: true,
    }),
  );
  assert.ok(tableHtml.includes("自定义列 1/2"));
  assert.ok(tableHtml.includes("ui-data-selection-float"));
  assert.ok(tableHtml.includes('data-clickable="true"'));

  const coreCss = read("packages/styles/core.css");
  assert.ok(coreCss.includes("--ui-btn-opt-shift"));
  assert.ok(coreCss.includes(".ui-media-thumb"));
  assert.ok(coreCss.includes(".ui-funnel"));
  assert.ok(coreCss.includes(".ui-col-picker"));
  assert.ok(coreCss.includes(".ui-drawer-pager"));
  assert.ok(coreCss.includes(".ui-ws-customizer"));
  assert.ok(coreCss.includes(".ui-expand-card"));
  assert.ok(coreCss.includes(".ui-dot-matrix"));

  const dm = computeDotMatrixLayout("27°");
  assert.equal(dm.rows, 7);
  assert.ok(dm.cells.some((c) => c.on));

  const dmHtml = renderToStaticMarkup(
    React.createElement(ReactDomain.UiDotMatrixNumber, {
      value: "60",
      label: "吞吐指数",
      unit: "%",
      tone: "accent",
    }),
  );
  assert.ok(dmHtml.includes("ui-dot-matrix"));
  assert.ok(dmHtml.includes("吞吐指数"));

  const wsHtml = renderToStaticMarkup(
    React.createElement(ReactDomain.UiWorkspaceCustomizer, {
      sections: [
        { id: "a", label: "核心概况", locked: true },
        { id: "b", label: "业务洞察", defaultHidden: true },
      ],
    }),
  );
  assert.ok(wsHtml.includes("自定义工作台 1/2"));

  const expHtml = renderToStaticMarkup(
    React.createElement(
      ReactDomain.UiExpandableCard,
      {
        title: "核心遥测",
        defaultExpanded: true,
        detail: React.createElement("div", null, "展开明细内容"),
      },
      React.createElement("span", null, "概要"),
    ),
  );
  assert.ok(expHtml.includes('data-expanded="true"'));
  assert.ok(expHtml.includes("展开明细内容"));
});
