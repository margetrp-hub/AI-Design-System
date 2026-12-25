import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { parseDesignRecipe } from "../packages/ui/src/core/composition.ts";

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
