import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as ReactCore from "../packages/react/dist/core.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(path.join(root, p), "utf8");

test("tactile hardware craft CSS ships in core.css for all 6 input controls", () => {
  const coreCss = read("packages/styles/core.css");
  for (const needle of [
    ".ui-switch-knob",
    ".ui-switch-glyph-on",
    ".ui-seg-thumb",
    ".ui-slider-bubble",
    ".ui-slider-ticks",
    ".ui-number-input[data-step-dir=",
    ".ui-tags-counter",
    ".ui-pin-sep",
    "ui-pin-wave",
    ".ui-carousel-track",
    ".ui-carousel-dot[data-active=\"true\"]",
  ]) {
    assert.ok(coreCss.includes(needle), `core.css missing tactile selector ${needle}`);
  }
});

test("all 6 tactile input controls render cleanly on React SSR with symmetric hardware markup", () => {
  const html = renderToStaticMarkup(
    h("div", null, [
      h(ReactCore.UiSwitch, {
        key: "sw",
        label: "开启光学折射",
        description: "按压液态拉伸",
        size: "lg",
        defaultChecked: true,
      }),
      h(ReactCore.UiSegmentedControl, {
        key: "seg",
        label: "时间维度",
        defaultValue: "week",
        options: [
          { value: "day", label: "今日", badge: 4 },
          { value: "week", label: "本周" },
          { value: "month", label: "本月" },
        ],
      }),
      h(ReactCore.UiRangeSlider, {
        key: "rng",
        label: "安全区间",
        min: 0,
        max: 100,
        defaultStart: 20,
        defaultEnd: 80,
        unit: "%",
        showTicks: true,
      }),
      h(ReactCore.UiNumberInput, {
        key: "num",
        label: "并发通道",
        defaultValue: 24,
        min: 1,
        max: 64,
        unit: "路",
      }),
      h(ReactCore.UiTagsInput, {
        key: "tag",
        label: "项目标签",
        defaultValue: ["Vue 3", "React 19"],
        max: 6,
      }),
      h(ReactCore.UiPinInput, {
        key: "pin",
        label: "安全验证码",
        length: 6,
        defaultValue: ["4", "8", "2", "9", "1", "6"],
      }),
      h(ReactCore.UiCarousel, {
        key: "car",
        label: "精选轮播",
        slides: [
          { id: "s1", title: "雪山 6天5晚", badge: "热门" },
          { id: "s2", title: "沙漠 4天3晚" },
        ],
      }),
    ]),
  );

  assert.ok(html.includes("ui-switch-glyph-on"), "UiSwitch missing engraved glyph");
  assert.ok(html.includes("ui-seg-thumb"), "UiSegmentedControl missing gliding thumb");
  assert.ok(html.includes("ui-slider-ticks"), "UiRangeSlider missing precision ticks");
  assert.ok(html.includes("ui-slider-bubble"), "UiRangeSlider missing floating value bubble");
  assert.ok(html.includes("ui-number-step"), "UiNumberInput missing tactile step buttons");
  assert.ok(html.includes("ui-tags-counter"), "UiTagsInput missing capacity counter");
  assert.ok(html.includes("ui-pin-sep"), "UiPinInput missing 3-3 group separator");
  assert.ok(html.includes('data-complete="true"'), "UiPinInput missing completion wave state");
  assert.ok(html.includes("ui-carousel-track"), "UiCarousel missing scroll-snap track");
  assert.ok(html.includes("ui-carousel-dot"), "UiCarousel missing pill indicator dots");
});
