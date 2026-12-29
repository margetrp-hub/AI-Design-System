import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

const primDir = "packages/styles/src/primitives";
const core = readdirSync(primDir)
  .filter((f) => f.endsWith(".css"))
  .sort()
  .map((f) => readFileSync(path.join(primDir, f), "utf8"))
  .join("\n");
const languages = readFileSync("packages/styles/languages.css", "utf8");
const reactCore = readFileSync("packages/react/src/primitives-entry.ts", "utf8");

test("premium control tokens are single-source", () => {
  assert.match(core, /--ui-ease-premium: cubic-bezier\(\.25, \.8, \.35, 1\)/);
  assert.match(core, /--ui-motion-premium: \.9s/);
  assert.match(core, /--ui-accent-grad:/);
  assert.match(core, /--ui-thumb-grad:/);
  assert.match(core, /--ui-seg-outer: min\(calc\(var\(--ui-radius\) \+ 3px\), 18px\)/);
  assert.match(core, /--ui-switch-thumb-w: 24px/);
});

test("segmented has no grey backing in neutral designs", () => {
  const greySeg =
    /\.ui-tabs\[data-variant="segment"\]\{\.ui-tabs-list\{[^}]*background:var\(--f1\)/g;
  assert.equal(languages.match(greySeg), null);
  assert.match(core, /\.ui-tabs\[data-variant="segment"\] > \.ui-tabs-list \{[^}]*background: transparent/);
});

test("switch thumb is pure white, no glow", () => {
  assert.match(core, /--ui-thumb-grad: linear-gradient\(180deg, #ffffff/);
  assert.doesNotMatch(core, /\.ui-switch[^{]*\{[^}]*box-shadow:[^}]*var\(--ui-accent\)/);
});

test("react exports UiSlider and UiPinInput for parity", () => {
  assert.match(reactCore, /\bUiSlider\b/);
  assert.match(reactCore, /\bUiPinInput\b/);
  assert.match(reactCore, /\bUiSegmentedOption\b/);
});
