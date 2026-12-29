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

test("tactile hardware craft CSS ships in core.css for all 6 input controls and carousel", () => {
  const coreCss = read("packages/styles/core.css");
  for (const needle of [
    ".ui-switch-thumb",
    ".ui-switch-state",
    ".ui-seg-indicator",
    ".ui-slider-bubble",
    ".ui-slider-ticks",
    ".ui-number-input[data-roll=",
    ".ui-tags-count",
    ".ui-pin-sep",
    "ui-pin-pop",
    ".ui-carousel-track",
    ".ui-carousel-dot[data-active=\"true\"]",
  ]) {
    assert.ok(coreCss.includes(needle), `core.css missing tactile selector ${needle}`);
  }
});

test("all 6 tactile input controls and carousel render cleanly on React SSR with symmetric hardware markup", () => {
  const html = renderToStaticMarkup(
    h("div", null, [
      h(ReactCore.UiSwitch, {
        key: "sw",
        label: "开启光学折射",
        size: "lg",
        showState: true,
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
      h(ReactCore.UiSlider, {
        key: "sld",
        label: "采样温度",
        min: 0,
        max: 100,
        defaultValue: [20, 80],
        unit: "%",
        ticks: 5,
      }),
      h(ReactCore.UiRangeSlider, {
        key: "rng",
        label: "安全区间",
        min: 0,
        max: 100,
        defaultStart: 20,
        defaultEnd: 80,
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
        separatorAfter: 3,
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

  assert.ok(html.includes("ui-switch-thumb"), "UiSwitch missing pure-white thumb");
  assert.ok(html.includes("ui-switch-state"), "UiSwitch missing state label");
  assert.ok(html.includes("ui-seg-indicator"), "UiSegmentedControl missing gliding indicator");
  assert.ok(html.includes("ui-slider-ticks"), "UiSlider missing precision ticks");
  assert.ok(html.includes("ui-slider-bubble"), "UiSlider missing floating value bubble");
  assert.ok(html.includes("ui-range-slider"), "UiRangeSlider missing shell class");
  assert.ok(html.includes("ui-number-step"), "UiNumberInput missing tactile step buttons");
  assert.ok(html.includes("ui-tags-count"), "UiTagsInput missing capacity count");
  assert.ok(html.includes("ui-pin-separator"), "UiPinInput missing group separator");
  assert.ok(html.includes("ui-carousel-track"), "UiCarousel missing scroll-snap track");
  assert.ok(html.includes("ui-carousel-dot"), "UiCarousel missing pill indicator dots");
});

test("dark-mode rim & segmented shadows beat .ui-theme specificity and avoid pure-white glare in ios design", () => {
  const coreBase = read("packages/styles/src/primitives/tokens-and-surface.css");
  assert.doesNotMatch(
    coreBase,
    /:where\(\.ui-theme\[data-ui-mode="dark"\]\)/,
    "core-base.css dark overrides must not use :where() (0,0,0) which loses to .ui-theme (0,1,0)",
  );
  assert.match(
    coreBase,
    /\.ui-theme:is\(\[data-ui-mode="dark"\][\s\S]*?--ui-float-shadow:/,
    "core-base.css dark mode must override --ui-float-shadow with dark shadow instead of var(--ui-text)",
  );

  const iosCss = read("packages/styles/languages/ios.css");
  assert.ok(
    iosCss.includes("--ih:inset 0 1px 0 #fff2"),
    "languages/ios.css dark mode must override segmented active rim (--ih) to anodized dark sheen",
  );
  assert.ok(
    !iosCss.includes("--ui-seg-shadow:inset 0 1px 0 #ffff"),
    "languages/ios.css must not hardcode pure-white #ffff on --ui-seg-shadow",
  );
  assert.ok(
    !iosCss.includes("box-shadow:inset 0 1px 0 #ffff,0 2px 8px -1px #0f172a24"),
    "languages/ios.css must not hardcode pure-white #ffff on active segmented tab box-shadow",
  );

  // Unified control radius ladder + responsive PageHeader container queries live upstream in core.css
  const coreCss = read("packages/styles/core.css");
  assert.ok(coreCss.includes("--ui-radius-control-capped:"), "core.css must export --ui-radius-control-capped");
  assert.ok(coreCss.includes("--ui-radius-track:"), "core.css must export --ui-radius-track");
  assert.ok(coreCss.includes("[data-ui-unified-controls=\"true\"]"), "core.css must provide shell-level unified control geometry");
  assert.ok(coreCss.includes("@container ui-page-header"), "core.css must ship container-responsive UiPageHeader rules");

  // Dark-mode L0 design tokens prevent light-mode white frames/shadows leaking into dark designs
  const tokensCss = read("packages/tokens/tokens.css");
  for (const d of ["ios", "glass", "geist", "carbon", "astryx", "bento", "brutal", "obsidian"]) {
    assert.ok(
      tokensCss.includes(`.ui-theme[data-ui-design='${d}']:is([data-ui-mode='dark'],[data-theme='dark'],.dark)`),
      `tokens.css must emit dark-safe frame/shadow tokens for design=${d}`,
    );
  }
  // Official Tailwind v3/v4 & unified-geometry bridge
  const twBridge = read("packages/styles/tailwind-bridge.css");
  assert.ok(twBridge.includes("--radius-md: var(--ui-radius-control-capped"), "tailwind-bridge.css must bind --radius-md to --ui-radius-control-capped");
  assert.ok(twBridge.includes("--radius-lg: var(--ui-panel-radius"), "tailwind-bridge.css must bind --radius-lg to --ui-panel-radius");
  assert.ok(twBridge.includes('.ui-theme[data-ui-unified-controls="true"]'), "tailwind-bridge.css must enforce unified controls above Tailwind utilities");

  // Upstream optical surface modifiers (soft / nav) eliminate downstream duplicated radial-gradient CSS
  const effectsCss = read("packages/styles/effects.css");
  assert.ok(effectsCss.includes('[data-ui-spotlight="soft"]::before'), "effects.css must support soft optical surface mode");
  assert.ok(effectsCss.includes('.ui-optical-nav::after'), "effects.css must ship .ui-optical-nav spotlight variant");

  // @layer languages must never clobber L0 design/font/dark tokens emitted by @layer base (tokens.css)
  const languagesCss = read("packages/styles/languages.css");
  const rootLangBlock = languagesCss.split("}")[0] || "";
  for (const l0Token of ["--ui-frame:", "--ui-stroke:", "--ui-font-heading:", "--ui-heading-weight:", "--ui-button-shadow:", "--ui-button-travel:"]) {
    assert.ok(
      !rootLangBlock.includes(l0Token),
      `languages.css root .ui-theme block must not redeclare L0 token ${l0Token} (would clobber @layer base tokens.css in layered Tailwind hosts)`,
    );
  }
});
