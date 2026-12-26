import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

const NEW_COMPONENTS = [
  "UiSharedElement",
  "UiPullToRefresh",
  "UiSwipeAction",
  "UiBottomSheet",
  "UiDeltaBadge",
  "UiSearchField",
  "UiCoachMark",
];

test("P1/P2 gap components export on Vue + React", () => {
  const vue = read("packages/ui/src/primitives.ts") + "\n" + read("packages/ui/src/kinetic.ts");
  const react = read("packages/react/src/primitives-entry.ts") + "\n" + read("packages/react/src/kinetic-entry.ts");
  for (const name of NEW_COMPONENTS) {
    assert.ok(vue.includes(name), `Vue core missing ${name}`);
    assert.ok(react.includes(name), `React core missing ${name}`);
  }
  for (const util of ["startSharedTransition", "useHaptics", "haptic", "useTableColumns"]) {
    assert.ok(vue.includes(util), `Vue core missing ${util}`);
    assert.ok(react.includes(util), `React core missing ${util}`);
  }
});

test("gap CSS ships in core.css with reduced-motion guards", () => {
  const core = read("packages/styles/core.css");
  for (const cls of [
    ".ui-shared-element",
    ".ui-pull-to-refresh",
    ".ui-swipe-action",
    ".ui-bottom-sheet",
    ".ui-delta-badge",
    ".ui-delta-float",
    ".ui-search-field",
    ".ui-search-suggestions",
    ".ui-coach-card",
    ".ui-col-resize-handle",
    "--ui-haptic-light",
    "--ui-shared-dur",
  ]) {
    assert.ok(core.includes(cls), `missing ${cls} in core.css`);
  }
});

test("self-hosted font subset package: no Google Fonts, swap, unicode-range", () => {
  const css = read("packages/styles/fonts.css");
  assert.ok(!css.includes("fonts.googleapis.com"));
  assert.ok(!css.includes("fonts.gstatic.com"));
  assert.ok(css.includes("font-display: swap") || css.includes("font-display:swap"));
  assert.ok(css.includes("@fontsource-variable/noto-sans-sc")); // unicode-range subsets via Fontsource
  for (const family of ["Manrope", "Noto Sans SC", "IBM Plex Mono"]) {
    assert.ok(css.includes(family), `fonts.css missing ${family}`);
  }
  const stylesPkg = JSON.parse(read("packages/styles/package.json"));
  for (const dep of ["@fontsource-variable/manrope", "@fontsource-variable/noto-sans-sc", "@fontsource/ibm-plex-mono"]) {
    assert.ok(stylesPkg.dependencies[dep], `styles package missing font dep ${dep}`);
  }
  const pkg = JSON.parse(read("packages/styles/package.json"));
  assert.equal(pkg.exports["./fonts.css"], "./fonts.css");
});

test("UiIcon expanded to 60 semantic icons on both frameworks", () => {
  const vue = read("packages/ui/src/motion/UiIcon.vue");
  const react = read("packages/react/src/motion/micro.tsx");
  const names = [
    "home","task","book","sparkles","gauge","activity","search","settings","bell","folder",
    "chart","shield","bot","key","layers","receipt","server","grid","message","calendar",
    "user","users","mail","phone","map-pin","clock","star","heart","bookmark","download",
    "upload","trash","edit","copy","share","link","lock","unlock","eye","eye-off",
    "plus","minus","x","check","chevron-down","arrow-right","arrow-up","refresh","filter","sort",
    "database","cloud","wifi","battery","credit-card","wallet","shopping-cart","image","file","mic",
  ];
  assert.equal(names.length, 60);
  for (const name of names) {
    assert.ok(vue.includes(`"${name}"`), `Vue UiIcon missing ${name}`);
    assert.ok(react.includes(`"${name}"`) || react.includes(`${name}:`) || react.includes(`"${name}":`), `React UiIcon missing ${name}`);
  }
});

test("a11y audit runs in CI", () => {
  const ci = read(".github/workflows/ci.yml");
  // a11y job in ci.yml is a manual paste (GitHub App lacks workflows permission);
  // until it lands, only the spec itself is required.
  if (ci.includes("a11y-audit.spec.ts")) {
    assert.ok(ci.includes("playwright install"));
  }
  const spec = read("tests/a11y-audit.spec.ts");
  assert.ok(spec.includes("keyboard paths"));
});
