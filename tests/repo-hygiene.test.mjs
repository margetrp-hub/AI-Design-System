import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

function* walkTextFiles(relDir) {
  const full = path.join(root, relDir);
  if (!fs.existsSync(full)) return;
  for (const entry of fs.readdirSync(full, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === "dist" || entry.name === ".git") continue;
    const childRel = `${relDir}/${entry.name}`;
    if (entry.isDirectory()) yield* walkTextFiles(childRel);
    else if (/\.(mjs|js|ts|tsx|vue|css|json|md|yml|yaml)$/.test(entry.name) && !entry.name.endsWith(".d.ts")) {
      yield childRel;
    }
  }
}

test("no stale margetrp-hub or design-assets references in active repo files", () => {
  const staleOrg = [];
  const staleRepo = [];
  const activeRoots = ["packages", "scripts", "apps/catalog/src", "skills", "docs", ".github"];
  const rootFiles = ["README.md", "README.en.md", "DESIGN.md", "package.json"];

  const checkFile = (rel) => {
    if (rel.startsWith("docs/archive/")) return;
    const src = read(rel);
    if (src.includes("margetrp-hub")) staleOrg.push(rel);
    if (rel !== "docs/verification.md" && src.includes("design-assets")) staleRepo.push(rel);
  };

  for (const f of rootFiles) checkFile(f);
  for (const dir of activeRoots) {
    for (const rel of walkTextFiles(dir)) checkFile(rel);
  }

  assert.deepEqual(staleOrg, [], `Found stale margetrp-hub org reference in: ${staleOrg.join(", ")}`);
  assert.deepEqual(staleRepo, [], `Found stale design-assets repo reference in: ${staleRepo.join(", ")}`);
});

test("all 6 workspace packages and release-manifest target ohlao/CraftUI", () => {
  for (const pkg of ["tokens", "styles", "effects", "stream", "ui", "react"]) {
    const manifest = JSON.parse(read(`packages/${pkg}/package.json`));
    assert.equal(
      manifest.repository?.url,
      "https://github.com/ohlao/CraftUI.git",
      `packages/${pkg}/package.json repository.url must point to ohlao/CraftUI`,
    );
  }
  const releaseManifest = read("scripts/release-manifest.mjs");
  assert.ok(
    releaseManifest.includes('opt("--repo", "ohlao/CraftUI")'),
    "scripts/release-manifest.mjs must default --repo to ohlao/CraftUI",
  );
});

test("modular styles src architecture has zero monolithic core-base and zero cold slate rgba shadows", () => {
  assert.equal(
    fs.existsSync(path.join(root, "packages/styles/src/core-base.css")),
    false,
    "monolithic packages/styles/src/core-base.css must stay split under src/primitives/",
  );
  for (const required of [
    "packages/styles/src/primitives/tokens-and-surface.css",
    "packages/styles/src/appearance-picker-swatches.css",
    "packages/styles/src/languages/00-shared.css",
    "packages/styles/src/effects.css",
    "packages/styles/src/studio.css",
  ]) {
    assert.ok(fs.existsSync(path.join(root, required)), `Missing modular style source: ${required}`);
  }

  const guardedCss = [
    ...walkTextFiles("packages/styles/src/primitives"),
    "packages/styles/src/desktop-shell.css",
    "packages/styles/src/liquid-glass.css",
    "packages/styles/src/appearance-picker.css",
    "packages/styles/src/effects.css",
    "packages/tokens/desktop-shell.js",
    "apps/catalog/src/GlassExamples.vue",
    "apps/catalog/src/cases/design-cases.css",
    "apps/catalog/src/library.css",
  ];
  const coldSlate = [];
  for (const rel of guardedCss) {
    if (/rgba\(\s*15\s*,\s*23\s*,\s*42\b/.test(read(rel))) coldSlate.push(rel);
  }
  assert.deepEqual(coldSlate, [], `Found cold blue-slate rgba(15,23,42) in: ${coldSlate.join(", ")}`);
});

test("no dead historical design selectors, ghost attributes, internal repo slugs, or stale package READMEs", () => {
  const deadDesignHits = [];
  for (const rel of walkTextFiles("packages/styles/src")) {
    if (/data-ui-design="(?:spectrum|industrial|brutalist|kinetic)"/.test(read(rel))) {
      deadDesignHits.push(rel);
    }
  }
  assert.deepEqual(deadDesignHits, [], `Found dead historical design selector in: ${deadDesignHits.join(", ")}`);

  const ghostAttrHits = [];
  for (const rel of walkTextFiles("packages")) {
    if (read(rel).includes("data-ui-glass-variant")) ghostAttrHits.push(rel);
  }
  assert.deepEqual(ghostAttrHits, [], `Found ghost data-ui-glass-variant attribute in: ${ghostAttrHits.join(", ")}`);

  const slugHits = [];
  const slugRe = /\b(?:image-sub2api-studio|image-agent-studio|craft-workshop|ohlao-workshop)\b/;
  for (const dir of ["packages", "scripts", "registry"]) {
    for (const rel of walkTextFiles(dir)) {
      if (rel === "registry/manifest.json") continue;
      if (slugRe.test(read(rel))) slugHits.push(rel);
    }
  }
  assert.deepEqual(slugHits, [], `Found internal repo slug in public code/registry: ${slugHits.join(", ")}`);

  const staleReadmes = [];
  for (const pkg of ["tokens", "styles", "effects", "stream", "ui", "react"]) {
    const readme = read(`packages/${pkg}/README.md`);
    if (/\b1\.15\.0\b|OHLAOO|most5000|most500\b/.test(readme)) staleReadmes.push(`packages/${pkg}/README.md`);
  }
  assert.deepEqual(staleReadmes, [], `Found stale package README content in: ${staleReadmes.join(", ")}`);

  const appShellCss = read("packages/styles/src/app-shell.css");
  const desktopShellCss = read("packages/styles/src/desktop-shell.css");
  const effectsCss = read("packages/styles/src/effects.css");
  assert.ok(appShellCss.includes(".ui-ambient-field"), "app-shell.css must own .ui-ambient-field");
  assert.ok(appShellCss.includes('data-ui-sidebar="floating-islands"'), "app-shell.css must own desktop sidebar morphologies");
  assert.ok(!desktopShellCss.includes('data-ui-sidebar="floating-islands"'), "desktop-shell.css must not smuggle UiAppShell sidebar variants");
  assert.ok(!effectsCss.includes(".ui-ambient-field"), "effects.css must not smuggle UiAppShell ambient sweep");
});
