import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  KINETIC_SPRING_PRESETS,
  computeDumbbellLayout,
  computeBottomNavOrbitSlot,
  computeKineticRingLayout,
  computeSpreadRibbonLayout,
  computeWaffleMatrixLayout,
  computeWaterfallLayout,
  monotoneCubicPath,
  sampleSmoothSeries,
} from "../packages/effects/index.js";
import {
  QUIET_LUXURY_PALETTES,
  buildQuietLuxuryGradient,
  getContrastRatio,
  getQuietLuxuryPalette,
  toQuietLuxuryCssVars,
} from "../packages/tokens/runtime.js";
import {
  UiActionTriageCard,
  UiCraftCard,
  UiKineticRing,
  UiLiveSpreadChart,
  UiMagneticWaffle,
  UiMetricBentoCard,
  UiReleasePipelineCard,
  UiRollingNumber,
  UiStackedDeckCard,
  UiTactileDumbbell,
  UiWaterfallBridge,
  UiBottomNav,
  BOTTOM_NAV_KINETIC_VARIANTS,
} from "../packages/react/dist/index.js";

test("kinetic effects: monotoneCubicPath & sampleSmoothSeries produce smooth deterministic outputs", () => {
  const pts = [
    { x: 0, y: 10 },
    { x: 20, y: 40 },
    { x: 40, y: 15 },
    { x: 60, y: 30 },
  ];
  const fwd = monotoneCubicPath(pts);
  const rev = monotoneCubicPath([...pts].reverse());
  assert.ok(fwd.startsWith("M 0.00 10.00 C "));
  assert.ok(!fwd.includes("NaN") && !rev.includes("NaN"));
  assert.equal(KINETIC_SPRING_PRESETS.gelatin.durationMs, 460);
  const mid = sampleSmoothSeries([10, 30, 20, 50], 1.5);
  assert.ok(mid >= 15 && mid <= 35);
});

test("kinetic effects: spread ribbon, dumbbell, ring, waffle (sum=100), and waterfall layouts", () => {
  const spread = computeSpreadRibbonLayout([
    { label: "12-01", primary: 112, secondary: 84 },
    { label: "12-02", primary: 106, secondary: 119 },
    { label: "12-03", primary: 154, secondary: 102 },
  ]);
  assert.equal(spread.points.length, 3);
  assert.ok(spread.bandPath.includes("Z"));
  assert.ok(spread.aboveSecondaryClip.includes("Z"));

  // Dense 60-point time series: terminal tick must not collide with penultimate tick
  const densePts = Array.from({ length: 61 }, (_, i) => ({
    label: `${String(14 + Math.floor(i / 12)).padStart(2, "0")}:${String((i % 12) * 5).padStart(2, "0")}`,
    primary: (i % 7) * 0.05,
    secondary: 0.01,
  }));
  const denseSpread = computeSpreadRibbonLayout(densePts, { width: 760, height: 240 });
  assert.equal(denseSpread.xTicks[0].index, 0);
  assert.equal(denseSpread.xTicks[denseSpread.xTicks.length - 1].index, densePts.length - 1);
  for (let i = 1; i < denseSpread.xTicks.length; i += 1) {
    assert.ok(
      denseSpread.xTicks[i].x - denseSpread.xTicks[i - 1].x >= 56,
      `Expected non-colliding X ticks, got gap ${denseSpread.xTicks[i].x - denseSpread.xTicks[i - 1].x}`,
    );
  }

  const db = computeDumbbellLayout([
    { label: "麻豆", actual: 65.84, baseline: 48.12 },
    { label: "SIX", actual: 35.13, baseline: 40.24 },
  ]);
  assert.equal(db.rows[0].inverted, false);
  assert.equal(db.rows[1].inverted, true);
  assert.ok(db.ticks.length >= 2);

  const ring = computeKineticRingLayout([
    { label: "A", value: 75 },
    { label: "B", value: 25 },
  ]);
  assert.equal(ring.total, 100);
  assert.equal(Math.round(ring.arcs[0].pct), 75);

  const waffle = computeWaffleMatrixLayout([
    { label: "客户", value: 104.3978 },
    { label: "管理员", value: 14.2293 },
    { label: "测试", value: 1.11 },
  ]);
  assert.equal(waffle.cells.length, 100);

  const wf = computeWaterfallLayout([
    { label: "在线", value: 30 },
    { label: "CDK", value: 20 },
    { label: "充值", value: -90 },
    { label: "净流", value: -40, isTotal: true },
  ]);
  assert.equal(wf.bars.length, 4);
  assert.equal(wf.connectors.length, 3);
});

test("kinetic React components render cleanly under SSR with semantic attributes", () => {
  const html = renderToStaticMarkup(
    React.createElement(
      "div",
      null,
      React.createElement(UiRollingNumber, { value: "$104.40" }),
      React.createElement(UiCraftCard, { surface: "gelatin", feel: "gelatin" }, "Card"),
      React.createElement(UiMetricBentoCard, {
        label: "今日收入",
        value: "$104.40",
        delta: "+12.4%",
        sparkline: [60, 80, 104.4],
        formula: "按量计费合计",
      }),
      React.createElement(UiStackedDeckCard, {
        title: "自建号池",
        items: [{ title: "CPA #1", value: "+41.2%" }],
      }),
      React.createElement(UiActionTriageCard, {
        title: "SIX 成本倒挂",
        actionLabel: "一键降权",
      }),
      React.createElement(UiLiveSpreadChart, {
        points: [
          { label: "12-01", primary: 112, secondary: 84 },
          { label: "12-02", primary: 106, secondary: 119 },
        ],
      }),
      React.createElement(UiTactileDumbbell, {
        items: [{ label: "SIX", actual: 35.13, baseline: 40.24 }],
      }),
      React.createElement(UiKineticRing, {
        slices: [{ label: "利润", value: 505 }, { label: "成本", value: 1407 }],
      }),
      React.createElement(UiMagneticWaffle, {
        slices: [{ label: "客户", value: 88 }, { label: "管理员", value: 12 }],
      }),
      React.createElement(UiWaterfallBridge, {
        steps: [{ label: "入账", value: 50 }, { label: "充值", value: -90 }, { label: "结余", value: -40, isTotal: true }],
      }),
    ),
  );
  assert.ok(html.includes('data-surface="gelatin"'));
  assert.ok(html.includes('data-feel="gelatin"'));
  assert.ok(html.includes("ui-rolling-num"));
  assert.ok(html.includes("ui-spread-svg"));
  assert.ok(html.includes("ui-dumbbell"));
  assert.ok(html.includes("ui-kring"));
  assert.ok(html.includes("ui-waffle-grid"));
  assert.ok(html.includes("ui-waterfall-svg"));
});

test("kinetic CSS contract: card :hover rules never resize (scale) or jump (translateY) cards", () => {
  const css = fs.readFileSync(path.resolve("packages/styles/kinetic.css"), "utf8");
  const cardHoverRules = [...css.matchAll(/\.ui-craft-card[^{]*:hover[^{]*\{([^}]*)\}/g)];
  assert.ok(cardHoverRules.length >= 2, "expected interactive hover rules for UiCraftCard");
  for (const [fullRule, body] of cardHoverRules) {
    assert.ok(!/scale\s*\(/i.test(body), `Card hover rule must not scale card size: ${fullRule}`);
    assert.ok(!/translateY\s*\(/i.test(body), `Card hover rule must not shift card position: ${fullRule}`);
  }
});

test("kinetic CSS contract: all 12 design languages have distinct kinetic material signatures", () => {
  const css = fs.readFileSync(path.resolve("packages/styles/kinetic.css"), "utf8");
  for (const design of [
    "astryx",
    "ios",
    "glass",
    "geist",
    "carbon",
    "material",
    "atelier",
    "brutal",
    "nexus",
    "bento",
    "obsidian",
    "base",
  ]) {
    assert.ok(
      css.includes(`[data-ui-design="${design}"]`),
      `Expected kinetic.css to define material signature for design="${design}"`,
    );
  }
});

test("Quiet Luxury 10 palettes: valid 4-stop light->dark contrast, gradient & CSS vars helpers", () => {
  assert.equal(QUIET_LUXURY_PALETTES.length, 10);
  for (const p of QUIET_LUXURY_PALETTES) {
    assert.equal(p.stops.length, 4);
    for (const hex of p.stops) {
      assert.match(hex, /^#[0-9A-F]{6}$/i);
    }
    assert.ok(
      getContrastRatio(p.surface, p.ink) >= 8,
      `Expected strong surface-to-ink contrast for ${p.id}`,
    );
    assert.equal(getQuietLuxuryPalette(p.id).name, p.name);
    assert.ok(buildQuietLuxuryGradient(p.id).includes(p.surface));
    assert.ok(buildQuietLuxuryGradient(p.id, { variant: "dark", angle: 180 }).startsWith("linear-gradient(180deg,"));
    const vars = toQuietLuxuryCssVars(p.id);
    assert.equal(vars["--ui-ql-ink"], p.ink);
  }
  assert.throws(() => getQuietLuxuryPalette("non-existent"), TypeError);
  const effectsCss = fs.readFileSync(path.resolve("packages/styles/effects.css"), "utf8");
  assert.ok(effectsCss.includes(".ui-ribbed-refraction"));
  assert.ok(effectsCss.includes(".ui-quiet-luxury-card"));
});

test("UiReleasePipelineCard renders running and completed morph states cleanly under SSR", () => {
  const runningHtml = renderToStaticMarkup(
    React.createElement(UiReleasePipelineCard, {
      title: "Release v2.9.0",
      subtitle: "checkout-api",
      steps: [
        { id: "install", label: "Install", status: "completed", duration: "15.0s" },
        { id: "build", label: "Build", status: "completed", duration: "22.0s" },
        { id: "test", label: "Test", status: "completed", duration: "28.0s" },
        { id: "scan", label: "Scan", status: "running", activeLabel: "Security scan", activeDuration: "3.8s" },
        { id: "deploy", label: "Deploy", status: "pending" },
      ],
      environments: ["Staging", "Production"],
      environment: "Staging",
      alertCount: 1,
      quietLuxury: "cashmere-sand",
    }),
  );
  assert.ok(runningHtml.includes("Step 4/5"));
  assert.ok(runningHtml.includes("Security scan"));
  assert.ok(runningHtml.includes("3.8s"));
  assert.ok(runningHtml.includes("Cancel"));
  assert.ok(runningHtml.includes("--ui-ql-surface:#F6F1E9"));

  const completedHtml = renderToStaticMarkup(
    React.createElement(UiReleasePipelineCard, {
      title: "Release v2.9.0",
      subtitle: "checkout-api",
      steps: [
        { id: "install", label: "Install", status: "completed", duration: "15.0s" },
        { id: "build", label: "Build", status: "completed", duration: "22.0s" },
        { id: "test", label: "Test", status: "completed", duration: "28.0s" },
        { id: "scan", label: "Scan", status: "completed", duration: "17.0s" },
        { id: "deploy", label: "Deploy", status: "completed", duration: "20.0s" },
      ],
      summaryTitle: "Live on staging",
      summaryMetrics: [
        { label: "Duration", value: "1:42", mono: true },
        { label: "Tests", value: "1,284 passed" },
        { label: "Bundle", value: "412 kB", mono: true },
        { label: "URL", value: "staging.checkout.dev", href: "https://staging.checkout.dev", mono: true },
      ],
      environments: ["Staging", "Production"],
      environment: "Staging",
    }),
  );
  assert.ok(completedHtml.includes("Released"));
  assert.ok(completedHtml.includes("Live on staging"));
  assert.ok(completedHtml.includes("1,284 passed"));
  assert.ok(completedHtml.includes("staging.checkout.dev"));
  assert.ok(completedHtml.includes("Reset"));
});

test("UiBottomNav 10 kinetic motion variants render cleanly under SSR and ship in kinetic.css", () => {
  assert.equal(BOTTOM_NAV_KINETIC_VARIANTS.length, 10);
  const items = [
    { id: "home", label: "首页" },
    { id: "discover", label: "发现" },
    { id: "message", label: "消息", badge: "3" },
    { id: "fav", label: "收藏" },
    { id: "mine", label: "我的" },
  ];
  const expectedNeedles = {
    "expand-pill": 'data-variant="expand-pill"',
    "notch-island": "ui-bn-notch-svg",
    "elastic-line": "ui-bn-elastic-pill",
    "frosted-lens": "ui-bn-lens",
    "flip-tile": "ui-bn-flip-card",
    "orbit-center": "ui-bn-orbit-dots",
    "drawer-bookmark": "ui-bn-drawer-pocket",
    "spotlight": "ui-bn-spot-cone",
    "split-island": "ui-bn-split-track",
    "ink-metaball": "ui-bn-goo-stage",
  };
  const kineticCss = fs.readFileSync(path.resolve("packages/styles/kinetic.css"), "utf8");
  for (const meta of BOTTOM_NAV_KINETIC_VARIANTS) {
    const html = renderToStaticMarkup(
      React.createElement(UiBottomNav, {
        items,
        value: "message",
        variant: meta.id,
      }),
    );
    assert.ok(html.includes('data-kinetic="true"'), `Expected data-kinetic on ${meta.id}`);
    assert.ok(
      html.includes(expectedNeedles[meta.id]),
      `Expected ${expectedNeedles[meta.id]} in SSR output for ${meta.id}`,
    );
    assert.ok(
      kineticCss.includes(`[data-variant="${meta.id}"]`),
      `Expected kinetic.css selector for ${meta.id}`,
    );
  }
  assert.match(
    kineticCss,
    /:where\(\[data-ui-mode="dark"\],\[data-theme="dark"\],\.dark\)\s+\.ui-bottom-nav\[data-variant="frosted-lens"\]\s+\.ui-bn-lens/,
    "Expected dark-mode frosted-lens override to tame specular white rim",
  );
  assert.ok(
    kineticCss.includes(".ui-bottom-nav-scrim::before") && kineticCss.includes("--ui-bn-scrim-mask:linear-gradient"),
    "Expected progressive edge blur & fade scrim utility (.ui-bottom-nav-scrim) in kinetic.css",
  );
});

test("kinetic effects: computeBottomNavOrbitSlot centers the active item and wraps cyclically", () => {
  const slotsFor = (activeIndex, count) =>
    Array.from({ length: count }, (_, index) => computeBottomNavOrbitSlot(index, activeIndex, count));

  // Odd count: active item lands on the center slot, neighbours fan out in order.
  assert.deepEqual(slotsFor(2, 5), [
    { slot: 0, dist: 2, centerSlot: 2 },
    { slot: 1, dist: 1, centerSlot: 2 },
    { slot: 2, dist: 0, centerSlot: 2 },
    { slot: 3, dist: 1, centerSlot: 2 },
    { slot: 4, dist: 2, centerSlot: 2 },
  ]);

  // Active at the head: earlier slots wrap around to the tail of the orbit.
  assert.deepEqual(
    slotsFor(0, 5).map(({ slot, dist }) => [slot, dist]),
    [[2, 0], [3, 1], [4, 2], [0, 2], [1, 1]],
  );

  // Active at the tail: the head items wrap to the leading slots.
  assert.deepEqual(
    slotsFor(4, 5).map(({ slot, dist }) => [slot, dist]),
    [[3, 1], [4, 2], [0, 2], [1, 1], [2, 0]],
  );

  // Even count: centerSlot sits left of middle, slots stay a permutation.
  assert.deepEqual(
    slotsFor(0, 4).map(({ slot, dist, centerSlot }) => [slot, dist, centerSlot]),
    [[1, 0, 1], [2, 1, 1], [3, 2, 1], [0, 1, 1]],
  );
  for (const count of [2, 3, 4, 5, 6, 7]) {
    for (let active = 0; active < count; active += 1) {
      const slots = slotsFor(active, count).map(({ slot }) => slot);
      assert.deepEqual(
        [...slots].sort((a, b) => a - b),
        Array.from({ length: count }, (_, i) => i),
        `slots must be a permutation for count=${count} active=${active}`,
      );
      assert.equal(computeBottomNavOrbitSlot(active, active, count).dist, 0);
    }
  }

  // Degenerate counts collapse to a single centered slot.
  assert.deepEqual(computeBottomNavOrbitSlot(0, 0, 1), { slot: 0, dist: 0, centerSlot: 0 });
  assert.deepEqual(computeBottomNavOrbitSlot(0, 0, 0), { slot: 0, dist: 0, centerSlot: 0 });

  // dist is capped at 2 however far around the orbit an item sits.
  assert.deepEqual(computeBottomNavOrbitSlot(4, 0, 9), { slot: 8, dist: 2, centerSlot: 4 });
});
