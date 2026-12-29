#!/usr/bin/env node
// Hardcoded-value audit across all token categories (see docs/archive/ops-sync-plan.md).
// Categories: color / spacing / radius / shadow / fontSize / duration.
// Usage layer = everything except token/theme definition files and
// custom-property definition spans. --check enforces per-category budgets
// (ratchet: budgets only go down as cleanup lands).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SCAN_ROOTS = ["packages/styles/src", "packages/ui/src", "packages/react/src", "packages/effects"];
const EXTS = new Set([".css", ".vue", ".ts", ".tsx", ".js", ".mjs"]);
// Theme-definition layers (languages/*) and miniature/diorama artwork
// (appearance-picker-swatches, studio, effects optical/mascot stage) stay in
// DEFINITION_FILES; appearance-picker shell, primitives/*, ai-base, desktop-shell,
// and kinetic component rules are all audited directly as usage layer.
const DEFINITION_FILES = new Set([
  "packages/styles/src/appearance-picker-swatches.css",
  "packages/styles/src/studio.css",
  "packages/styles/src/effects.css",
]);
const isDefinitionFile = (relFile) =>
  DEFINITION_FILES.has(relFile) || relFile.startsWith("packages/styles/src/languages/");

// Ratchet budgets for the usage layer. Lower these as cleanup lands; never raise.
export const BUDGETS = {
  color: 50,
  spacing: 0,
  radius: 0,
  shadow: 0,
  fontSize: 0,
  duration: 0,
  zIndex: 0,
  fontWeight800: 0,
  cubicBezier: 0,
  blur: 0,
  jsInlineStyle: 0,
};

const COLOR_RE = /(?<!&)#[0-9a-fA-F]{3,8}\b|\brgba?\([^()]*\)|\bhsla?\([^()]*\)/g;
const DECL_RES = {
  spacing: /(?:^|[;{]\s*)(?:padding|margin|gap|row-gap|column-gap|inset|top|right|bottom|left)(?:-[a-z]+)?\s*:\s*([^;{}]+)/g,
  radius: /(?:^|[;{]\s*)border(?:-[a-z]+)*-radius\s*:\s*([^;{}]+)/g,
  shadow: /(?:^|[;{]\s*)(?:box-shadow|text-shadow)\s*:\s*([^;{}]+)/g,
  fontSize: /(?:^|[;{]\s*)font-size\s*:\s*([^;{}]+)/g,
  duration: /(?:^|[;{]\s*)(?:transition|animation)(?:-[a-z]+)?\s*:\s*([^;{}]+)/g,
  zIndex: /(?:^|[;{]\s*)z-index\s*:\s*([^;{}]+)/g,
  fontWeight800: /(?:^|[;{]\s*)font-weight\s*:\s*([^;{}]+)/g,
  cubicBezier: /(?:^|[;{]\s*)(?:transition|animation)(?:-[a-z]+)?\s*:\s*([^;{}]+)/g,
  blur: /(?:^|[;{]\s*)(?:-webkit-)?(?:backdrop-filter|filter)\s*:\s*([^;{}]+)/g,
};
const JS_STYLE_OBJ_RE = /style=\{\{([\s\S]*?)\}\}/g;
const JS_INLINE_VAL_RE = /\b(?:padding(?:Top|Right|Bottom|Left)?|margin(?:Top|Right|Bottom|Left)?|gap|rowGap|columnGap|borderRadius|fontSize|zIndex)\s*:\s*(?:["'`][^"'`]*\d+(?:px|rem)[^"'`]*["'`]|(?!0\b)\d+(?:\.\d+)?(?:\s*[-+]\s*[a-zA-Z_][\w.]*)?)/g;
const LENGTH_RE = /(?<![\w.-])-?\d+(?:\.\d+)?(?:px|rem|em)\b/g;
const TIME_RE = /(?<![\w.-])\d+(?:\.\d+)?(?:ms|s)\b/g;

function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === "node_modules" || e.name === "dist") continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (EXTS.has(path.extname(e.name)) && !e.name.endsWith(".d.ts")) yield p;
  }
}

// Blank out comments, strings' contents keep (inline styles live in strings),
// and custom-property definitions (--x: ...;) which are the definition layer.
function blankDefinitions(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, (m) => " ".repeat(m.length))
    .replace(/(^|[;{]\s*)--[a-zA-Z0-9-]+\s*:[^;{}]+/g, (m, pre) => pre + " ".repeat(m.length - pre.length));
}

export function audit() {
  const totals = {}; const usage = {}; const byFile = {};
  for (const cat of Object.keys(BUDGETS)) { totals[cat] = 0; usage[cat] = 0; }
  const topValues = {};
  for (const rel of SCAN_ROOTS) {
    for (const file of walk(path.join(root, rel))) {
      const relFile = path.relative(root, file).replace(/\\/g, "/");
      const isDef = isDefinitionFile(relFile);
      const src = blankDefinitions(fs.readFileSync(file, "utf8"));
      const counts = {};
      const bump = (cat, n, values = []) => {
        if (!n) return;
        counts[cat] = (counts[cat] ?? 0) + n;
        totals[cat] += n;
        if (!isDef) usage[cat] += n;
        for (const v of values) {
          topValues[cat] ??= {};
          topValues[cat][v] = (topValues[cat][v] ?? 0) + 1;
        }
      };
      const colors = [...src.matchAll(COLOR_RE)].map((m) => m[0].toLowerCase());
      bump("color", colors.length, colors);
      if (file.endsWith(".css")) for (const [cat, re] of Object.entries(DECL_RES)) {
        let n = 0; const vals = [];
        for (const m of src.matchAll(re)) {
          const value = m[1].replace(/var\([^()]*(\([^()]*\))?[^()]*\)/g, " ");
          if (cat === "shadow") {
            if (!/^[\s,]*$|^\s*(none|inherit|initial)\s*$/.test(value)) { n++; vals.push(value.trim().slice(0, 40)); }
          } else if (cat === "duration") {
            const hits = [...value.matchAll(TIME_RE)]
              .map((h) => h[0])
              .filter((v) => v !== "0s" && v !== "0ms" && v !== "0.001ms" && v !== "0.01ms");
            n += hits.length; vals.push(...hits);
          } else if (cat === "zIndex") {
            const hits = [...value.matchAll(/\b(\d{2,4})\b/g)].map((h) => h[1]);
            n += hits.length; vals.push(...hits);
          } else if (cat === "fontWeight800") {
            if (/^\s*(800|900)\s*$/.test(value)) { n++; vals.push(value.trim()); }
          } else if (cat === "cubicBezier") {
            const hits = [...value.matchAll(/cubic-bezier\([^)]+\)/g)].map((h) => h[0]);
            n += hits.length; vals.push(...hits);
          } else if (cat === "blur") {
            const hits = [...value.matchAll(/blur\(\s*\d+(?:\.\d+)?px\s*\)/g)].map((h) => h[0]);
            n += hits.length; vals.push(...hits);
          } else {
            const hits = [...value.matchAll(LENGTH_RE)].map((h) => h[0]).filter((v) => v !== "0px" && v !== "0rem");
            n += hits.length; vals.push(...hits);
          }
        }
        bump(cat, n, vals);
      }
      if (file.endsWith(".tsx") || file.endsWith(".ts") || file.endsWith(".vue")) {
        const inlineHits = [];
        for (const sm of src.matchAll(JS_STYLE_OBJ_RE)) {
          for (const hm of sm[1].matchAll(JS_INLINE_VAL_RE)) {
            const hit = hm[0];
            if (/^zIndex\s*:\s*(?:[012]\b|\d+\s*[-+])/.test(hit)) continue;
            inlineHits.push(hit.trim());
          }
        }
        bump("jsInlineStyle", inlineHits.length, inlineHits);
      }
      if (Object.keys(counts).length) byFile[relFile] = { definition: isDef, ...counts };
    }
  }
  for (const cat of Object.keys(topValues)) {
    topValues[cat] = Object.entries(topValues[cat]).sort((a, b) => b[1] - a[1]).slice(0, 15);
  }
  return { totals, usage, budgets: BUDGETS, byFile, topValues };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const report = audit();
  if (process.argv.includes("--json")) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log("category   total  usage  budget");
    for (const cat of Object.keys(BUDGETS)) {
      console.log(`${cat.padEnd(10)} ${String(report.totals[cat]).padStart(5)}  ${String(report.usage[cat]).padStart(5)}  ${BUDGETS[cat]}`);
    }
    for (const [cat, vals] of Object.entries(report.topValues)) {
      console.log(`\n${cat} top: ${vals.map(([v, n]) => `${v}×${n}`).join("  ")}`);
    }
  }
  if (process.argv.includes("--check")) {
    const over = Object.keys(BUDGETS).filter((c) => report.usage[c] > BUDGETS[c]);
    if (over.length) {
      console.error(`\nFAIL: usage over budget: ${over.map((c) => `${c} ${report.usage[c]}>${BUDGETS[c]}`).join(", ")}`);
      process.exit(1);
    }
    console.log("\nOK: all categories within budget");
  }
}
