import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

// Gate for the hardcoded-color audit (docs/archive/hardcoded-colors-audit.md).
// Written in the post-cleanup shape: the micro-interactions / app-shell
// assertions fail while non-canonical status fallbacks (#16a34a, #dc2626,
// #d97706, ...) remain in those files, and pass once every status fallback
// is either dropped or set to the canonical token value.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

const tokens = JSON.parse(read("packages/tokens/tokens.json"));
const STATUS = ["success", "warning", "danger", "info"];
const canonicalLight = Object.fromEntries(
  STATUS.map((name) => [name, tokens.base[name].toLowerCase()]),
);
const canonicalLightSoft = Object.fromEntries(
  STATUS.map((name) => [name, tokens.base[`${name}-soft`].toLowerCase()]),
);

// Known non-canonical stand-ins for the status colors. Keep in sync with
// KNOWN_STATUS_VARIANTS in scripts/audit-colors.mjs.
const KNOWN_VARIANTS = [
  "#16a34a", "#22c55e", "#15803d", "#059669", "#10b981", // success
  "#d97706", "#f59e0b", "#b45309", "#eab308", // warning
  "#dc2626", "#ef4444", "#b91c1c", "#e11d48", // danger
  "#2563eb", "#3b82f6", "#1d4ed8", "#0284c7", // info
];

const USAGE_FILES_UNDER_GATE = [
  "packages/styles/src/micro-interactions.css",
  "packages/styles/src/app-shell.css",
];

test("micro-interactions/app-shell usage layer has no status-color variant fallback", () => {
  for (const rel of USAGE_FILES_UNDER_GATE) {
    const src = read(rel).toLowerCase();
    for (const variant of KNOWN_VARIANTS) {
      assert.ok(
        !src.includes(variant),
        `${rel} still contains status variant ${variant}; use the canonical token value or drop the fallback`,
      );
    }
    // Any var(--ui-<status>[-soft], <literal>) fallback that remains must be
    // the canonical light value from tokens.json — no other literal, known
    // variant or not, may stand in for a status token.
    const fallbackRe =
      /var\(\s*--ui-(success|warning|danger|info)(-soft)?\s*,\s*(#[0-9a-f]{3,8}\b|rgba?\([^()]*\)|hsla?\([^()]*\))/g;
    for (const match of src.matchAll(fallbackRe)) {
      const [, status, soft, literal] = match;
      const expected = soft ? canonicalLightSoft[status] : canonicalLight[status];
      assert.equal(
        literal,
        expected,
        `${rel}: var(--ui-${status}${soft ?? ""}, ${literal}) is not the canonical fallback ${expected}`,
      );
    }
  }
});

test("canonical status colors are defined only in tokens", () => {
  // The definition lives in packages/tokens (tokens.json is the source,
  // tokens.css the generated CSS variables), light and dark.
  const tokensCss = read("packages/tokens/tokens.css").toLowerCase();
  for (const name of STATUS) {
    for (const mode of ["base", "dark"]) {
      for (const suffix of ["", "-soft"]) {
        const value = tokens[mode][`${name}${suffix}`].toLowerCase();
        assert.ok(
          tokensCss.includes(`--ui-${name}${suffix}:${value}`),
          `tokens.css missing --ui-${name}${suffix}:${value} (${mode})`,
        );
      }
    }
  }

  // No scanned source file redefines a status token. Referencing one via
  // var(--ui-success, #176d43) with the canonical fallback is usage, not a
  // definition, and stays allowed; assigning --ui-success: ... outside
  // tokens would fork the canonical value.
  const scanRoots = [
    "packages/styles/src",
    "packages/ui/src",
    "packages/react/src",
    "packages/effects",
  ];
  const definitionRe = /--ui-(?:success|warning|danger|info)(?:-soft)?\s*:/;
  const walk = (rel) => {
    for (const entry of fs.readdirSync(path.join(root, rel), { withFileTypes: true })) {
      const child = `${rel}/${entry.name}`;
      if (entry.isDirectory()) walk(child);
      else if (/\.(css|vue|ts|tsx|js|mjs)$/.test(entry.name) && !entry.name.endsWith(".d.ts")) {
        assert.ok(
          !definitionRe.test(read(child)),
          `${child} redefines a status token; canonical status colors are defined only in packages/tokens`,
        );
      }
    }
  };
  for (const scanRoot of scanRoots) walk(scanRoot);
});

test("audit-colors script runs and reports non-empty classification counts", () => {
  const run = spawnSync(
    process.execPath,
    ["scripts/audit-colors.mjs", "--json"],
    { cwd: root, encoding: "utf8" },
  );
  assert.equal(run.status, 0, `audit-colors --json failed: ${run.stderr}`);
  const report = JSON.parse(run.stdout);

  assert.ok(report.totals.occurrences > 0, "audit found no literal colors");
  assert.ok(report.totals.files > 0, "audit found no files");
  assert.ok(report.totals.uniqueValues > 0, "audit found no unique values");
  assert.ok(
    report.byLayer.definition.occurrences > 0,
    "definition-layer count must be > 0",
  );
  assert.ok(report.byLayer.usage.occurrences > 0, "usage-layer count must be > 0");
  assert.equal(
    report.byLayer.definition.occurrences + report.byLayer.usage.occurrences,
    report.totals.occurrences,
    "definition + usage must add up to the total",
  );
  assert.ok(Array.isArray(report.variants), "variants must be an array");

  // The gated usage files must be variant-free in the audit too.
  const gated = report.variants.filter((v) => USAGE_FILES_UNDER_GATE.includes(v.file));
  assert.deepEqual(
    gated.map((v) => `${v.file}:${v.line} ${v.value}`),
    [],
    "audit still reports status variants in micro-interactions/app-shell",
  );

  // --check is the gate: exit 1 exactly when variants remain anywhere.
  const check = spawnSync(
    process.execPath,
    ["scripts/audit-colors.mjs", "--check"],
    { cwd: root, encoding: "utf8" },
  );
  assert.equal(
    check.status,
    report.variants.length > 0 ? 1 : 0,
    "--check exit code must reflect whether status variants remain",
  );
});
