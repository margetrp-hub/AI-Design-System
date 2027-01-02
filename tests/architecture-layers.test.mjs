import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("architecture layer gate passes with zero upward or cross-domain leaks", () => {
  const res = spawnSync(process.execPath, ["scripts/check-layers.mjs"], {
    cwd: root,
    encoding: "utf8",
  });
  assert.equal(res.status, 0, res.stdout + res.stderr);
  const parsed = JSON.parse(res.stdout);
  assert.equal(parsed.state, "ok");
  assert.equal(
    parsed.cssPartition.primitives + parsed.cssPartition.domain + parsed.cssPartition.micro,
    parsed.cssPartition.coreTotal,
  );
});

test("modular CSS layers (primitives.css, domain.css, micro.css) build cleanly and partition core.css", () => {
  const prim = fs.readFileSync(path.join(root, "packages/styles/primitives.css"), "utf8");
  const dom = fs.readFileSync(path.join(root, "packages/styles/domain.css"), "utf8");
  const micro = fs.readFileSync(path.join(root, "packages/styles/micro.css"), "utf8");
  assert.ok(prim.includes(".ui-button"), "primitives.css should contain button primitives");
  assert.ok(prim.includes(".ui-ap-panel"), "primitives.css should contain UiAppearancePicker styles");
  assert.ok(!prim.includes(".ui-model-selector"), "primitives.css must not bundle vertical MaaS domain styles");
  assert.ok(dom.includes(".ui-bottom-nav"), "domain.css should contain workbench/business domain styles");
  assert.ok(micro.includes(".ui-liquid-glass"), "micro.css should contain liquid glass styles");
  assert.ok(Buffer.byteLength(prim, "utf8") < 185 * 1024, `primitives.css too large: ${Buffer.byteLength(prim, "utf8")}`);
  assert.ok(Buffer.byteLength(dom, "utf8") < 132 * 1024, `domain.css too large: ${Buffer.byteLength(dom, "utf8")}`);
  assert.ok(Buffer.byteLength(micro, "utf8") < 80 * 1024, `micro.css too large: ${Buffer.byteLength(micro, "utf8")}`);
});

test("pure-delta language slices deduplicate shared base, export adapter proxies, and provide lean layered-core.css", async () => {
  const shared = fs.readFileSync(path.join(root, "packages/styles/languages/shared.css"), "utf8");
  assert.ok(shared.includes("--_psvg:"), "languages/shared.css must carry the shared material/glass foundation");
  assert.doesNotMatch(shared, /data-ui-design=["'][a-z-]+["']/, "languages/shared.css must not include design-specific rules");

  for (const design of ["base", "ios", "geist", "astryx", "carbon", "atelier", "glass", "material", "brutal", "nexus", "bento", "obsidian"]) {
    const delta = fs.readFileSync(path.join(root, "packages/styles/languages", `${design}.css`), "utf8");
    assert.ok(!delta.includes("--_psvg:"), `languages/${design}.css must not duplicate shared base rules`);
    assert.ok(Buffer.byteLength(delta, "utf8") < 16 * 1024, `languages/${design}.css pure delta exceeds 16KB (${Buffer.byteLength(delta, "utf8")}B)`);
    assert.ok(fs.existsSync(path.join(root, "packages/react/languages", `${design}.css`)), `missing react languages/${design}.css proxy`);
    assert.ok(fs.existsSync(path.join(root, "packages/ui/src/languages", `${design}.css`)), `missing ui src/languages/${design}.css proxy`);
  }

  for (const entry of ["packages/styles/layered-core.css", "packages/react/layered-core.css", "packages/ui/src/layered-core.css"]) {
    assert.ok(fs.existsSync(path.join(root, entry)), `missing lean layered entry: ${entry}`);
  }

  const { pickAppearanceBundles, resolveAllowedThemePack } = await import("../packages/tokens/appearance-presets.js");
  const opsBundles = pickAppearanceBundles(["liquid", "ink", "ink"]);
  assert.deepEqual(opsBundles.map((b) => b.id), ["liquid", "ink"]);
  assert.equal(resolveAllowedThemePack("pop", ["liquid", "ink"], "liquid").id, "liquid");
  assert.equal(resolveAllowedThemePack("geist", ["liquid", "ink"], "liquid").id, "ink");
});

test("React & Vue layered subpath exports partition core without overlapping component names", async () => {
  const [rCore, rPrim, rDom, rCharts, rKinetic] = await Promise.all([
    import("../packages/react/dist/core.js"),
    import("../packages/react/dist/primitives-entry.js"),
    import("../packages/react/dist/domain-entry.js"),
    import("../packages/react/dist/charts-entry.js"),
    import("../packages/react/dist/kinetic-entry.js"),
  ]);
  const uiKeys = (mod) => Object.keys(mod).filter((k) => /^Ui[A-Z]/.test(k));
  const sets = [uiKeys(rPrim), uiKeys(rDom), uiKeys(rCharts), uiKeys(rKinetic)];
  const seen = new Set();
  for (const list of sets) {
    assert.ok(list.length > 0, "Each layered subpath should export components");
    for (const name of list) {
      assert.ok(!seen.has(name), `Duplicate React component across layers: ${name}`);
      seen.add(name);
    }
  }
  const coreSet = new Set(uiKeys(rCore));
  assert.equal(seen.size, coreSet.size, "React layered subpaths must exactly partition ./core");
  for (const name of coreSet) {
    assert.ok(seen.has(name), `Missing React component ${name} from layered subpaths`);
  }

  for (const distFile of ["primitives.js", "domain.js", "charts.js", "kinetic.js"]) {
    assert.ok(
      fs.existsSync(path.join(root, "packages/ui/dist", distFile)),
      `Missing built Vue layered entry: packages/ui/dist/${distFile}`,
    );
  }
});

test("portable ai-design-system skill stays lean, portable, and synced with layered architecture & package version", () => {
  const pkgVersion = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).version;
  const skillMd = fs.readFileSync(path.join(root, "skills/ai-design-system/SKILL.md"), "utf8");
  const integrationMd = fs.readFileSync(path.join(root, "skills/ai-design-system/references/integration.md"), "utf8");
  const designMd = fs.readFileSync(path.join(root, "DESIGN.md"), "utf8");
  const readmeMd = fs.readFileSync(path.join(root, "README.md"), "utf8");
  const readmeEnMd = fs.readFileSync(path.join(root, "README.en.md"), "utf8");

  assert.ok(
    Buffer.byteLength(skillMd, "utf8") <= 12500,
    `SKILL.md prose bloat guard exceeded (${Buffer.byteLength(skillMd, "utf8")}B > 12500B)`,
  );
  for (const needle of ["primitives.css", "domain.css", "micro.css", "./primitives", "./domain", "./charts", "./kinetic", "check:layers"]) {
    assert.ok(skillMd.includes(needle), `SKILL.md missing layered contract reference: ${needle}`);
  }
  assert.doesNotMatch(skillMd, /[A-Z]:\\|\/Users\/|\/home\//, "Portable SKILL.md must never contain local machine paths");
  assert.ok(skillMd.includes(pkgVersion), `SKILL.md version out of sync with package.json (${pkgVersion})`);
  assert.ok(integrationMd.includes(pkgVersion), `references/integration.md version out of sync (${pkgVersion})`);
  assert.ok(designMd.includes(`version: ${pkgVersion}`), `DESIGN.md frontmatter version out of sync (${pkgVersion})`);
  assert.ok(readmeMd.includes(`v${pkgVersion}`), `README.md version out of sync with package.json (v${pkgVersion})`);
  assert.ok(readmeEnMd.includes(`v${pkgVersion}`), `README.en.md version out of sync with package.json (v${pkgVersion})`);
  assert.ok(integrationMd.includes("610"), "references/integration.md component count must match 610");
});
