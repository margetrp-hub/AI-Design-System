#!/usr/bin/env node
// Hardcoded-color audit gate.
//
// Scans the shipped source roots for literal colors (hex / rgb() / rgba() /
// hsl() / hsla()) and classifies every occurrence as either the
// token/theme *definition* layer or the *usage* layer. On top of the raw
// inventory it flags "status-color variants": literal colors that stand in
// for the semantic status tokens (--ui-success / --ui-warning / --ui-danger /
// --ui-info) with a value that is not the canonical one defined in
// packages/tokens/tokens.json.
//
// Usage:
//   node scripts/audit-colors.mjs           human-readable report, exit 0
//   node scripts/audit-colors.mjs --json    machine-readable report, exit 0
//   node scripts/audit-colors.mjs --check   report + exit 1 if any status
//                                           variant is found (the gate)
//
// Classification rules and exception policy: docs/archive/hardcoded-colors-audit.md
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export const SCAN_ROOTS = [
  "packages/styles/src",
  "packages/ui/src",
  "packages/react/src",
  "packages/effects",
];

const SCAN_EXTENSIONS = new Set([".css", ".vue", ".ts", ".tsx", ".js", ".mjs"]);
const SKIP_DIRS = new Set(["node_modules", "dist", ".git"]);

// Files whose whole job is defining theme/token values. Literal colors here
// are the definition layer, not hardcoded usage. `packages/tokens/**` is the
// canonical token source and is definition layer by construction (it is not
// part of the default scan roots; the rule applies if it is ever added).
export const DEFINITION_FILES = new Set([
  "packages/styles/src/appearance-picker-swatches.css",
  "packages/styles/src/primitives/tokens-and-surface.css",
  "packages/styles/src/ai-base.css",
  "packages/styles/src/desktop-shell.css",
  "packages/styles/src/kinetic.css",
  "packages/styles/src/studio.css",
]);

// liquid-glass.css is a usage-layer file except for its --ui-lg-* custom
// property definitions, which are the liquid-glass theme definition layer.
const LIQUID_GLASS_FILE = "packages/styles/src/liquid-glass.css";

// Known non-canonical stand-ins for the semantic status colors (mostly
// Tailwind-palette values that drifted in as var() fallbacks). Appearance of
// any of these, anywhere in the scanned roots, is reported. Deliberately NOT
// listed: sky/blue art defaults such as #0ea5e9 / #60a5fa / #38bdf8, which
// are accent/art palette values, not info-status substitutes; a wrong info
// fallback is still caught by the contextual var(--ui-info, ...) check below.
export const KNOWN_STATUS_VARIANTS = {
  success: ["#16a34a", "#22c55e", "#15803d", "#059669", "#10b981"],
  warning: ["#d97706", "#f59e0b", "#b45309", "#eab308"],
  danger: ["#dc2626", "#ef4444", "#b91c1c", "#e11d48"],
  info: ["#2563eb", "#3b82f6", "#1d4ed8", "#0284c7"],
};

// Registered exceptions: { file, value, reason }. Empty by design — a status
// variant is fixed or registered here with a reason (and mirrored in
// docs/archive/hardcoded-colors-audit.md), never silently whitelisted by pattern.
export const EXCEPTED_VARIANTS = [];

const STATUS_NAMES = ["success", "warning", "danger", "info"];

// Hex (3/4/6/8 digits) or rgb()/rgba()/hsl()/hsla() functional notation.
// `color-mix(in srgb, ...)` does not match: there is no `rgb(` token in it.
const COLOR_RE =
  /(?<!&)#[0-9a-fA-F]{3,8}\b|\brgba?\([^()]*\)|\bhsla?\([^()]*\)/g;
const STATUS_FALLBACK_RE =
  /var\(\s*--ui-(success|warning|danger|info)(-soft)?\s*,\s*(#[0-9a-fA-F]{3,8}\b|rgba?\([^()]*\)|hsla?\([^()]*\))/g;
const CUSTOM_PROPERTY_RE = /(--[\w-]+)\s*:/g;

export function canonicalStatusColors(repoRoot = root) {
  const tokens = JSON.parse(
    fs.readFileSync(path.join(repoRoot, "packages/tokens/tokens.json"), "utf8"),
  );
  const canonical = {};
  for (const name of STATUS_NAMES) {
    canonical[name] = {
      light: tokens.base[name].toLowerCase(),
      dark: tokens.dark[name].toLowerCase(),
      lightSoft: tokens.base[`${name}-soft`].toLowerCase(),
      darkSoft: tokens.dark[`${name}-soft`].toLowerCase(),
    };
  }
  return canonical;
}

function normalize(value) {
  return value.toLowerCase().replace(/\s+/g, " ").trim();
}

// Expand #rgb/#rgba to #rrggbb/#rrggbbaa for value comparison only; the
// reported inventory keeps the raw (lowercased) spelling so counts stay
// comparable with the original audit baseline.
function expandHex(value) {
  if (!/^#[0-9a-f]{3,4}$/.test(value)) return value;
  return "#" + [...value.slice(1)].map((c) => c + c).join("");
}

function isValidColorLiteral(value) {
  if (!value.startsWith("#")) return true;
  return [3, 4, 6, 8].includes(value.length - 1);
}

function listFiles(repoRoot, relDir) {
  const abs = path.join(repoRoot, relDir);
  if (!fs.existsSync(abs)) return [];
  const out = [];
  for (const entry of fs.readdirSync(abs, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) {
        out.push(...listFiles(repoRoot, path.join(relDir, entry.name)));
      }
    } else if (
      SCAN_EXTENSIONS.has(path.extname(entry.name)) &&
      !entry.name.endsWith(".d.ts")
    ) {
      out.push(path.join(relDir, entry.name).split(path.sep).join("/"));
    }
  }
  return out.sort();
}

// Spans [start, end) of custom-property declarations `--name: ...;` so an
// occurrence can be tagged as sitting inside a definition (and, for
// liquid-glass, inside a --ui-lg-* definition specifically).
function customPropertySpans(text) {
  const spans = [];
  for (const match of text.matchAll(CUSTOM_PROPERTY_RE)) {
    const start = match.index;
    const semi = text.indexOf(";", start);
    const brace = text.indexOf("}", start);
    let end = text.length;
    if (semi !== -1) end = Math.min(end, semi + 1);
    if (brace !== -1) end = Math.min(end, brace);
    spans.push({ name: match[1], start, end });
  }
  return spans;
}

function lineCol(text, index) {
  let line = 1;
  let lineStart = 0;
  for (let i = 0; i < index; i += 1) {
    if (text[i] === "\n") {
      line += 1;
      lineStart = i + 1;
    }
  }
  return { line, column: index - lineStart + 1 };
}

function classify(relFile, inLiquidGlassDefinition) {
  if (relFile.startsWith("packages/tokens/")) return "definition";
  if (relFile.startsWith("packages/styles/src/languages/")) return "definition";
  if (DEFINITION_FILES.has(relFile)) return "definition";
  if (relFile === LIQUID_GLASS_FILE && inLiquidGlassDefinition) {
    return "definition";
  }
  return "usage";
}

export function auditColors(repoRoot = root, scanRoots = SCAN_ROOTS) {
  const canonical = canonicalStatusColors(repoRoot);
  const variantByValue = new Map();
  for (const [status, values] of Object.entries(KNOWN_STATUS_VARIANTS)) {
    for (const value of values) variantByValue.set(value, status);
  }
  const canonicalValues = new Map(); // expanded value -> "success/light" etc.
  for (const [status, modes] of Object.entries(canonical)) {
    for (const [mode, value] of Object.entries(modes)) {
      canonicalValues.set(expandHex(value), `${status}/${mode}`);
    }
  }

  const occurrences = [];
  const variants = [];
  const canonicalInUsage = [];

  for (const scanRoot of scanRoots) {
    for (const relFile of listFiles(repoRoot, scanRoot)) {
      const text = fs.readFileSync(path.join(repoRoot, relFile), "utf8");
      const spans = customPropertySpans(text);

      // Contextual check: var(--ui-<status>[-soft], <literal>) fallbacks
      // whose literal is not the canonical light value for that token.
      const fallbackByIndex = new Map();
      for (const match of text.matchAll(STATUS_FALLBACK_RE)) {
        const [, status, soft, literal] = match;
        const literalIndex = match.index + match[0].lastIndexOf(literal);
        const expected = soft
          ? canonical[status].lightSoft
          : canonical[status].light;
        fallbackByIndex.set(literalIndex, {
          status,
          soft: Boolean(soft),
          expected,
          matchesCanonical: expandHex(normalize(literal)) === expandHex(expected),
        });
      }

      for (const match of text.matchAll(COLOR_RE)) {
        const raw = match[0];
        if (!isValidColorLiteral(raw)) continue;
        const value = normalize(raw);
        const expanded = expandHex(value);
        const span = spans.find(
          (s) => match.index >= s.start && match.index < s.end,
        );
        const layer = classify(
          relFile,
          Boolean(span && span.name.startsWith("--ui-lg-")),
        );
        const { line, column } = lineCol(text, match.index);
        const fallback = fallbackByIndex.get(match.index) ?? null;
        const occurrence = {
          file: relFile,
          line,
          column,
          value,
          layer,
          inCustomProperty: span ? span.name : null,
          statusFallback: fallback
            ? { status: fallback.status, soft: fallback.soft }
            : null,
        };
        occurrences.push(occurrence);

        if (relFile.startsWith("packages/tokens/")) continue;

        const reasons = [];
        let variantStatus = variantByValue.get(expanded) ?? null;
        if (variantStatus) reasons.push("known-variant-value");
        if (fallback && !fallback.matchesCanonical) {
          variantStatus = variantStatus ?? fallback.status;
          reasons.push(
            `status-fallback-mismatch (expected ${fallback.expected})`,
          );
        }
        if (reasons.length > 0) {
          const excepted = EXCEPTED_VARIANTS.some(
            (e) => e.file === relFile && expandHex(normalize(e.value)) === expanded,
          );
          variants.push({
            ...occurrence,
            status: variantStatus,
            canonical: canonical[variantStatus].light,
            reasons,
            excepted,
          });
        } else if (
          layer === "usage" &&
          !fallback &&
          canonicalValues.has(expanded)
        ) {
          // Canonical status value written bare in the usage layer: not a
          // variant, but it bypasses the token (no theme/dark switching).
          canonicalInUsage.push({
            ...occurrence,
            canonicalOf: canonicalValues.get(expanded),
          });
        }
      }
    }
  }

  const summarize = (list) => ({
    occurrences: list.length,
    files: new Set(list.map((o) => o.file)).size,
    uniqueValues: new Set(list.map((o) => o.value)).size,
  });

  const byFile = new Map();
  for (const o of occurrences) {
    if (!byFile.has(o.file)) {
      byFile.set(o.file, {
        file: o.file,
        occurrences: 0,
        values: new Set(),
        layers: { definition: 0, usage: 0 },
      });
    }
    const entry = byFile.get(o.file);
    entry.occurrences += 1;
    entry.values.add(o.value);
    entry.layers[o.layer] += 1;
  }

  const valueCounts = new Map();
  for (const o of occurrences) {
    valueCounts.set(o.value, (valueCounts.get(o.value) ?? 0) + 1);
  }

  const activeVariants = variants.filter((v) => !v.excepted);

  return {
    scanRoots,
    canonicalStatus: canonical,
    knownVariants: KNOWN_STATUS_VARIANTS,
    totals: summarize(occurrences),
    byLayer: {
      definition: summarize(occurrences.filter((o) => o.layer === "definition")),
      usage: summarize(occurrences.filter((o) => o.layer === "usage")),
    },
    byRoot: Object.fromEntries(
      scanRoots.map((r) => [
        r,
        summarize(occurrences.filter((o) => o.file.startsWith(`${r}/`))),
      ]),
    ),
    files: [...byFile.values()]
      .map(({ values, ...rest }) => ({ ...rest, uniqueValues: values.size }))
      .sort((a, b) => b.occurrences - a.occurrences),
    topValues: [...valueCounts.entries()]
      .map(([value, count]) => ({ value, count }))
      .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value))
      .slice(0, 30),
    variants: activeVariants,
    exceptedVariants: variants.filter((v) => v.excepted),
    canonicalInUsage,
  };
}

function printHuman(report) {
  const { totals, byLayer, byRoot } = report;
  console.log("Hardcoded color audit");
  console.log(`  roots: ${report.scanRoots.join(", ")}`);
  console.log(
    `  total: ${totals.occurrences} occurrences / ${totals.files} files / ${totals.uniqueValues} unique values`,
  );
  for (const layer of ["definition", "usage"]) {
    const s = byLayer[layer];
    console.log(
      `  ${layer.padEnd(10)} ${String(s.occurrences).padStart(4)} occurrences / ${s.files} files / ${s.uniqueValues} unique values`,
    );
  }
  for (const [scanRoot, s] of Object.entries(byRoot)) {
    console.log(
      `  ${scanRoot.padEnd(24)} ${String(s.occurrences).padStart(4)} occurrences / ${s.files} files / ${s.uniqueValues} unique values`,
    );
  }

  console.log("\nBy file (definition/usage):");
  for (const f of report.files) {
    console.log(
      `  ${String(f.occurrences).padStart(4)}  (${f.layers.definition}/${f.layers.usage})  ${f.file}`,
    );
  }

  console.log("\nTop values:");
  for (const { value, count } of report.topValues.slice(0, 15)) {
    console.log(`  ${String(count).padStart(4)}  ${value}`);
  }

  console.log(
    `\nStatus-color variants: ${report.variants.length} occurrence(s)` +
      (report.exceptedVariants.length
        ? ` (+${report.exceptedVariants.length} registered exception(s))`
        : ""),
  );
  for (const v of report.variants) {
    console.log(
      `  ${v.file}:${v.line}  ${v.value}  (${v.status}, canonical ${v.canonical}; ${v.reasons.join(", ")})`,
    );
  }

  console.log(
    `\nCanonical status values written bare in usage layer: ${report.canonicalInUsage.length} occurrence(s)`,
  );
  for (const o of report.canonicalInUsage) {
    console.log(`  ${o.file}:${o.line}  ${o.value}  (${o.canonicalOf})`);
  }
}

function main(argv) {
  const args = new Set(argv);
  for (const arg of args) {
    if (!["--json", "--check", "--help"].includes(arg)) {
      console.error(`unknown argument: ${arg}`);
      console.error("usage: node scripts/audit-colors.mjs [--json] [--check]");
      return 2;
    }
  }
  if (args.has("--help")) {
    console.log("usage: node scripts/audit-colors.mjs [--json] [--check]");
    console.log("  --json   machine-readable report");
    console.log("  --check  exit 1 when status-color variants are found");
    return 0;
  }
  const report = auditColors();
  if (args.has("--json")) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    printHuman(report);
  }
  if (args.has("--check") && report.variants.length > 0) return 1;
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main(process.argv.slice(2));
}
