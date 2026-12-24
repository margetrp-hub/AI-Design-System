#!/usr/bin/env node
// CSS cascade-layer gate (see docs/css-layer-audit.md).
// Rules: layered entry declares full layer order; every bundle import is
// layered; !important only for reduced-motion or documented inline-style
// overrides, within budget; no unlayered @layer blocks in src.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const fail = [];
const layered = readFileSync(join(root, "packages/styles/layered.css"), "utf8");
if (!layered.includes("@layer reset, theme, base, components, languages, effects, utilities;")) {
  fail.push("layered.css: full layer order declaration missing");
}
for (const line of layered.split("\n")) {
  if (line.startsWith("@import") && !line.includes("layer(")) {
    fail.push(`layered.css: unlayered import: ${line.trim()}`);
  }
}

const BUDGET = 29; // 24 reduced-motion + 5 split-panel inline-style overrides
let important = 0;
const srcDir = join(root, "packages/styles/src");
for (const f of readdirSync(srcDir).filter((file) => file.endsWith(".css"))) {
  const css = readFileSync(join(srcDir, f), "utf8");
  important += (css.match(/!important/g) || []).length;
  if (/@layer\s/.test(css)) {
    fail.push(`${f}: @layer block in src (layering belongs to entry)`);
  }
}
if (important > BUDGET) {
  fail.push(`!important count ${important} exceeds budget ${BUDGET}`);
}

if (fail.length) {
  console.error(fail.join("\n"));
  process.exit(1);
}
console.log(`css layers ok: !important ${important}/${BUDGET}`);
