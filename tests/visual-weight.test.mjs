import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { definitions } from "../packages/tokens/definitions.js";
import { resolveTokens, getContrastRatio } from "../packages/tokens/runtime.js";

// Visual weight system (docs/visual-weight.md): derived tokens must exist
// for every theme, stay color-mix derivations of the theme's own tokens
// (never per-theme literals), and keep status ink/fill readable.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(path.join(root, p), "utf8");

const WEIGHT_TOKENS = [
  "surface-canvas", "surface-sunken", "surface-panel", "surface-raised",
  "surface-inverse", "surface-inverse-raised",
  "text-strong", "text-default", "text-muted", "text-faint",
  "text-on-inverse", "text-on-inverse-muted",
  "border-panel", "border-inverse", "accent-strong",
  "number-weight", "number-weight-strong", "number-size",
  "number-size-strong", "number-tracking",
  "weight-strong", "weight-emphasis", "weight-body",
  "shadow-raised", "shadow-inverse",
  ...["info", "success", "warning", "danger"].flatMap((s) => [
    `${s}-ink`, `${s}-fill`, `${s}-border`,
  ]),
];

test("visual weight tokens are defined once and derived, not per-theme literals", () => {
  for (const key of WEIGHT_TOKENS) {
    assert.ok(key in definitions.base, `base missing ${key}`);
  }
  // Color rungs derive from the theme's own tokens so all 14 packs follow.
  for (const key of [
    "surface-sunken", "surface-inverse", "surface-inverse-raised",
    "text-default", "text-faint", "text-on-inverse-muted",
    "border-panel", "border-inverse", "accent-strong",
    "success-ink", "success-fill", "danger-ink", "danger-fill",
  ]) {
    assert.match(definitions.base[key], /color-mix\(in srgb, var\(--ui-/, key);
    assert.doesNotMatch(definitions.base[key], /#[0-9a-f]{3,8}/i, key);
  }
  // Dark flips the sunken/inverse direction instead of reusing light mixes.
  assert.match(definitions.dark["surface-sunken"], /#000000/);
  assert.notEqual(
    definitions.dark["surface-inverse"],
    definitions.base["surface-inverse"],
  );
  // No palette/skin hardcodes a weight rung.
  for (const group of [definitions.palettes, definitions.skins]) {
    for (const [name, modes] of Object.entries(group)) {
      for (const mode of ["base", "dark"]) {
        for (const key of WEIGHT_TOKENS) {
          assert.ok(!(key in (modes[mode] ?? {})), `${name}/${mode} overrides ${key}`);
        }
      }
    }
  }
  const tokensCss = read("packages/tokens/tokens.css");
  for (const key of WEIGHT_TOKENS) {
    assert.ok(tokensCss.includes(`--ui-${key}:`), `tokens.css missing --ui-${key}`);
  }
});

function mixHex(a, b, pctA) {
  const parse = (s) => {
    s = s.replace("#", "");
    if (s.length === 3) s = [...s].map((c) => c + c).join("");
    return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16));
  };
  const A = parse(a), B = parse(b);
  return "#" + A.map((v, i) =>
    Math.round((v * pctA + B[i] * (100 - pctA)) / 100)
      .toString(16).padStart(2, "0")).join("");
}

test("status ink on fill and inverse anchor stay readable in every theme", () => {
  for (const skin of Object.keys(definitions.skins))
    for (const palette of Object.keys(definitions.palettes))
      for (const mode of ["light", "dark"]) {
        const t = resolveTokens({ skin, palette, mode });
        const ctx = `${skin}/${palette}/${mode}`;
        for (const state of ["info", "success", "warning", "danger"]) {
          const ink = mixHex(t[state], t.text, 80);
          const fill = mixHex(t[`${state}-soft`], t[state], 78);
          assert.ok(getContrastRatio(ink, fill) >= 4.5, `${ctx} ${state} ink/fill`);
        }
        const inverse = mixHex(t.text, t.accent, mode === "dark" ? 92 : 90);
        assert.ok(getContrastRatio(t.canvas, inverse) >= 7, `${ctx} on-inverse`);
        const sunken = mode === "dark"
          ? mixHex(t.canvas, "#000000", 70)
          : mixHex(t.canvas, t.text, 93);
        assert.ok(getContrastRatio(t.text, sunken) >= 7, `${ctx} text/sunken`);
        const textDefault = mixHex(t.text, t.muted, 86);
        assert.ok(getContrastRatio(textDefault, t.surface) >= 7, `${ctx} text-default`);
      }
});

test("components spend the weight tokens (panel/stat/badge/button/shell)", () => {
  const coreCss = read("packages/styles/core.css");
  for (const needle of [
    '.ui-panel[data-emphasis="inverse"]',
    '.ui-panel[data-emphasis="raised"]',
    '.ui-stat-card[data-emphasis="inverse"]',
    "[data-ui-weight=\"inverse\"]",
    ".ui-number",
    "var(--ui-surface-sunken",
    "var(--ui-success-ink",
    "var(--ui-number-weight",
  ]) {
    assert.ok(coreCss.includes(needle), `core.css missing ${needle}`);
  }
  const languagesCss = read("packages/styles/languages.css");
  assert.ok(
    languagesCss.includes("--ui-rail-fill:var(--ui-surface-sunken"),
    "default rail fill must be the sunken rung",
  );
  // Vue + React prop parity.
  assert.match(read("packages/ui/src/primitives/UiPanel.vue"), /emphasis\?: "default" \| "raised" \| "inverse"/);
  assert.match(read("packages/react/src/primitives/primitives.tsx"), /emphasis\?: "default" \| "raised" \| "inverse"/);
  assert.match(read("packages/ui/src/data/UiStatCard.vue"), /emphasis\?: "default" \| "primary" \| "inverse"/);
  assert.match(read("packages/react/src/core/business.tsx"), /emphasis\?: "default" \| "primary" \| "inverse"/);
  // Overview showcase + docs.
  assert.ok(read("apps/catalog/src/examples/OverviewExamples.vue").includes("overview-weight-section"));
  assert.ok(read("docs/visual-weight.md").includes("--ui-surface-inverse"));
});

test("cool obsidian dark craft: unified dark ladder, aurora breathing tokens, inset tile & anti-plastic hairlines", () => {
  const darkBase = resolveTokens({ mode: "dark" });
  assert.equal(darkBase.canvas, "#0c1018");
  assert.equal(darkBase.surface, "#131924");
  assert.equal(darkBase.raised, "#1b2333");
  assert.ok(darkBase["aurora-1"] && darkBase["aurora-4"], "aurora tokens exist in dark mode");
  assert.ok(darkBase["inset-bg"] && darkBase["inset-border"], "inset tile tokens exist in dark mode");

  const iosDark = resolveTokens({ mode: "dark", palette: "ios" });
  assert.equal(iosDark.canvas, "#0a0e16");
  assert.equal(iosDark.surface, "#121824");

  const coreCss = read("packages/styles/core.css");
  assert.ok(coreCss.includes(".ui-inset-tile"), "core.css includes .ui-inset-tile");
  assert.ok(coreCss.includes("@keyframes ui-aurora-breathe"), "core.css includes aurora breathing keyframes");
  assert.ok(coreCss.includes('data-ui-scrolling="true"'), "core.css pauses aurora during scroll");

  const iosLangCss = read("packages/styles/languages/ios.css");
  assert.ok(!iosLangCss.includes("--ib:#ffffff26"), "ios dark mode must not use chalk-white #ffffff26 wireframe border");
  assert.ok(iosLangCss.includes("--ui-content-filter:none"), "ios dark mode disables heavy backdrop-filter on scrolling panels");
});
