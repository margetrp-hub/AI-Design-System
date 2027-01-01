import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { parseDesignRecipe } from "../packages/ui/src/core/composition.ts";
import { extractReleaseNotes } from "../scripts/extract-release-notes.mjs";

const version = JSON.parse(readFileSync("package.json", "utf8")).version;

// 当前基线文档必须跟随 package.json 版本，避免再次出现
// README 停在 v1.34.0、integration 安装命令停在 1.27.0 的半更新。
const baselineDocs = [
  "README.md",
  "README.en.md",
  "docs/ai.md",
  "docs/components.md",
  "docs/integration.md",
  "docs/mcp.md",
  "docs/platforms.md",
];

test("baseline docs carry the current package version", () => {
  for (const file of baselineDocs) {
    const text = readFileSync(file, "utf8");
    assert.ok(
      text.includes(version),
      `${file} does not mention current version ${version}`,
    );
  }
  const integration = readFileSync("docs/integration.md", "utf8");
  assert.ok(
    integration.includes(`ai-design-system-ui-${version}.tgz`),
    "docs/integration.md install command must use the current tarball version",
  );
});

test("docs component counts, standalone CLI bin, and CI Playwright E2E stay synced with manifest", () => {
  const manifest = JSON.parse(readFileSync("registry/manifest.json", "utf8"));
  const components = manifest.items.filter((i) => i.kind === "component");
  const vueCount = components.filter((i) => i.framework === "vue").length;
  const reactCount = components.filter((i) => i.framework === "react").length;
  const totalCount = components.length;

  for (const file of ["docs/components.md", "docs/mcp.md", "README.md", "README.en.md"]) {
    const text = readFileSync(file, "utf8");
    assert.ok(text.includes(String(totalCount)), `${file} must match manifest total component count (${totalCount})`);
    assert.ok(text.includes(String(vueCount)), `${file} must match manifest Vue count (${vueCount})`);
    assert.ok(text.includes(String(reactCount)), `${file} must match manifest React count (${reactCount})`);
  }

  const cliPkg = JSON.parse(readFileSync("packages/cli/package.json", "utf8"));
  assert.equal(cliPkg.name, "@ohlao/craft-ui");
  assert.equal(cliPkg.publishConfig?.access, "public");
  assert.ok(cliPkg.bin?.["craft-ui"], "packages/cli/package.json must expose craft-ui bin");
  assert.ok(cliPkg.bin?.["craft-ui-mcp"], "packages/cli/package.json must expose craft-ui-mcp bin");

  const ciYml = readFileSync(".github/workflows/ci.yml", "utf8");
  assert.ok(ciYml.includes("test:browser"), ".github/workflows/ci.yml must run Playwright test:browser E2E gate");

  const changelog = readFileSync("CHANGELOG.md", "utf8");
  const releaseNotes = extractReleaseNotes(changelog, version);
  assert.ok(
    releaseNotes.length >= 80,
    `CHANGELOG.md must contain detailed release notes for current version ${version}`,
  );
  const releaseYml = readFileSync(".github/workflows/release.yml", "utf8");
  assert.ok(
    releaseYml.includes("scripts/extract-release-notes.mjs") && releaseYml.includes("body_path:"),
    ".github/workflows/release.yml must populate GitHub Release notes from CHANGELOG.md via body_path",
  );
});

test("parseDesignRecipe accepts a valid recipe and trims the name", () => {
  const recipe = parseDesignRecipe({
    version: 1,
    name: "  我的工作台  ",
    layout: "sidebar",
    theme: {},
  });
  assert.equal(recipe.name, "我的工作台");
  assert.equal(recipe.layout, "sidebar");
  assert.equal(recipe.theme.design, "base");
  assert.deepEqual(recipe.override, {});
});

test("parseDesignRecipe rejects bad version, name, layout and theme fields", () => {
  assert.throws(
    () => parseDesignRecipe({ version: 2, name: "x", layout: "sidebar", theme: {} }),
    TypeError,
  );
  assert.throws(
    () =>
      parseDesignRecipe({
        version: 1,
        name: "字".repeat(61),
        layout: "sidebar",
        theme: {},
      }),
    TypeError,
  );
  assert.throws(
    () => parseDesignRecipe({ version: 1, name: "x", layout: "nope", theme: {} }),
    TypeError,
  );
  assert.throws(
    () =>
      parseDesignRecipe({
        version: 1,
        name: "x",
        layout: "sidebar",
        theme: { design: "nope" },
      }),
    TypeError,
  );
});
