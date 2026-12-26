#!/usr/bin/env node
/**
 * Architecture Layer Boundary Gate (OHLao Craft UI v1.42.0+)
 *
 * Enforces acyclic, strictly layered dependencies across the monorepo:
 *   L0: @ai-design-system/tokens       -> zero internal package imports
 *   L1: @ai-design-system/stream       -> zero internal package imports
 *       @ai-design-system/effects      -> may import L0 (tokens) only
 *       @ai-design-system/styles       -> may import L0 (tokens) only
 *   L2: @ai-design-system/{ui,react}   -> layered subpaths:
 *         ./primitives  (never imports domain folders: maas/billing/governance/ops/platform/media/studio/ai)
 *         ./domain      (vertical business blocks)
 *         ./charts      (data visualization)
 *         ./kinetic     (kinetic cards & micro-motion)
 *         ./core        (backward-compatible facade over primitives + domain + charts + kinetic)
 *   L3: apps/catalog                   -> consumes packages, never imported by packages
 *
 * Also verifies CSS slice disjointness:
 *   core.css == disjoint union of primitives.css + domain.css + micro.css
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const EXTS = new Set([".js", ".mjs", ".ts", ".tsx", ".vue", ".css"]);
const IMPORT_RE =
  /(?:^|\n)\s*(?:import|export)\s+(?:[^'"\n]*?\s+from\s+)?["']([^"']+)["']|@import\s+["']([^"']+)["']/g;

function* walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === "dist") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (EXTS.has(path.extname(entry.name)) && !entry.name.endsWith(".d.ts")) yield full;
  }
}

function collectImports(filePath) {
  const src = fs.readFileSync(filePath, "utf8");
  const specifiers = [];
  for (const match of src.matchAll(IMPORT_RE)) {
    const spec = match[1] || match[2];
    if (spec) specifiers.push(spec);
  }
  return specifiers;
}

const violations = [];

const pkgRules = [
  {
    pkg: "tokens",
    dir: "packages/tokens",
    forbidden: [
      /^@ai-design-system\//,
      /\/packages\/(styles|effects|stream|ui|react)\//,
      /\/apps\//,
    ],
  },
  {
    pkg: "stream",
    dir: "packages/stream",
    forbidden: [
      /^@ai-design-system\//,
      /\/packages\/(tokens|styles|effects|ui|react)\//,
      /\/apps\//,
    ],
  },
  {
    pkg: "effects",
    dir: "packages/effects",
    forbidden: [
      /^@ai-design-system\/(styles|stream|ui|react)/,
      /\/packages\/(styles|stream|ui|react)\//,
      /\/apps\//,
    ],
  },
  {
    pkg: "styles",
    dir: "packages/styles/src",
    forbidden: [
      /^@ai-design-system\/(effects|stream|ui|react)/,
      /\/apps\//,
    ],
  },
];

for (const rule of pkgRules) {
  for (const file of walk(path.join(root, rule.dir))) {
    const rel = path.relative(root, file).replaceAll("\\", "/");
    for (const spec of collectImports(file)) {
      if (rule.forbidden.some((re) => re.test(spec))) {
        violations.push(`${rel}: forbidden upward import "${spec}" from L-package "${rule.pkg}"`);
      }
    }
  }
}

// Packages must never import apps/catalog or examples
for (const pkg of ["ui", "react"]) {
  for (const file of walk(path.join(root, "packages", pkg, "src"))) {
    const rel = path.relative(root, file).replaceAll("\\", "/");
    for (const spec of collectImports(file)) {
      if (/(?:^|\/)(?:apps|examples)\//.test(spec)) {
        violations.push(`${rel}: package must not import consumer/catalog path "${spec}"`);
      }
    }
  }
}

// Primitives barrels must never pull vertical domain folders
const DOMAIN_FOLDERS_RE = /^\.\/(maas|billing|governance|ops|platform|media|workbench|ai|studio)\//;
for (const relBarrel of [
  "packages/ui/src/primitives.ts",
  "packages/react/src/primitives-entry.ts",
]) {
  const full = path.join(root, relBarrel);
  if (!fs.existsSync(full)) {
    violations.push(`Missing layered primitives barrel: ${relBarrel}`);
    continue;
  }
  for (const spec of collectImports(full)) {
    if (DOMAIN_FOLDERS_RE.test(spec)) {
      violations.push(`${relBarrel}: primitives layer must not import domain module "${spec}"`);
    }
  }
}

// Verify CSS slice partition in scripts/build-styles.mjs
const buildStylesSrc = fs.readFileSync(path.join(root, "scripts/build-styles.mjs"), "utf8");
const extractList = (name) => {
  const m = buildStylesSrc.match(new RegExp(`const ${name}\\s*=\\s*\\[([\\s\\S]*?)\\];`));
  if (!m) return [];
  return [...m[1].matchAll(/"([^"]+\.css)"/g)].map((x) => x[1]);
};
const primCss = extractList("PRIMITIVE_STYLE_FILES");
const domCss = extractList("DOMAIN_STYLE_FILES");
const microCss = extractList("MICRO_STYLE_FILES");
const coreOrder = extractList("CORE_STYLE_ORDER");

const combined = [...primCss, ...domCss, ...microCss];
const seen = new Set();
for (const file of combined) {
  if (seen.has(file)) violations.push(`scripts/build-styles.mjs: duplicate CSS source across layers: ${file}`);
  seen.add(file);
}
const orderSet = new Set(coreOrder);
for (const file of seen) {
  if (!orderSet.has(file)) violations.push(`scripts/build-styles.mjs: layered CSS source "${file}" missing from CORE_STYLE_ORDER`);
}
for (const file of orderSet) {
  if (!seen.has(file)) violations.push(`scripts/build-styles.mjs: CORE_STYLE_ORDER file "${file}" not assigned to primitives/domain/micro layer`);
}

// Verify required layered exports exist in package.json files
const requiredSubpaths = ["./primitives", "./domain", "./charts", "./kinetic", "./core"];
const requiredCss = ["./primitives.css", "./domain.css", "./micro.css", "./core.css"];
for (const pkgPath of ["packages/ui/package.json", "packages/react/package.json"]) {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, pkgPath), "utf8"));
  for (const sub of [...requiredSubpaths, ...requiredCss]) {
    if (!pkg.exports?.[sub]) {
      violations.push(`${pkgPath}: missing layered export "${sub}"`);
    }
  }
}
const stylesPkg = JSON.parse(fs.readFileSync(path.join(root, "packages/styles/package.json"), "utf8"));
for (const sub of requiredCss) {
  if (!stylesPkg.exports?.[sub]) {
    violations.push(`packages/styles/package.json: missing layered CSS export "${sub}"`);
  }
}

if (violations.length) {
  console.error("Architecture layer violations:\n- " + violations.join("\n- "));
  process.exit(1);
}

console.log(
  JSON.stringify(
    {
      state: "ok",
      cssPartition: {
        primitives: primCss.length,
        domain: domCss.length,
        micro: microCss.length,
        coreTotal: coreOrder.length,
      },
      layeredSubpaths: requiredSubpaths,
    },
    null,
    2,
  ),
);
