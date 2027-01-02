#!/usr/bin/env node
// CSS cascade-layer gate (see docs/archive/css-layer-audit.md).
// Rules: layered entry declares full layer order; every bundle import is
// layered; !important only for reduced-motion or documented inline-style
// overrides, within budget; no unlayered @layer blocks in src.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const fail = [];
for (const entryName of ["layered.css", "layered-core.css"]) {
  const layered = readFileSync(join(root, "packages/styles", entryName), "utf8");
  if (!layered.includes("@layer reset, theme, base, components, languages, effects, utilities;")) {
    fail.push(`${entryName}: full layer order declaration missing`);
  }
  for (const line of layered.split("\n")) {
    if (line.startsWith("@import") && !line.includes("layer(")) {
      fail.push(`${entryName}: unlayered import: ${line.trim()}`);
    }
  }
}
const layeredCore = readFileSync(join(root, "packages/styles/layered-core.css"), "utf8");
for (const forbidden of ["./ai.css", "./kinetic.css", "./desktop-shell.css", "./languages.css", "./effects.css", "./studio.css"]) {
  if (layeredCore.includes(forbidden)) {
    fail.push(`layered-core.css: must stay lean and must not bundle ${forbidden}`);
  }
}

const BUDGET = 45; // 40 reduced-motion + 5 split-panel inline-style overrides (full src/** incl. primitives/languages/effects/studio)
let important = 0;
const srcDir = join(root, "packages/styles/src");
function walkCss(dir, prefix = "") {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) out.push(...walkCss(join(dir, entry.name), rel));
    else if (entry.name.endsWith(".css")) out.push(rel);
  }
  return out;
}
for (const f of walkCss(srcDir)) {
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
