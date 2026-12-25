import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(path.join(root, p), "utf8");

test("catalog routes dedicated #component/<Name> pages and covers 100% of Vue components with live previews", () => {
  const appVue = read("apps/catalog/src/App.vue");
  assert.ok(appVue.includes("HomeLanding"), "App.vue must render HomeLanding for brand homepage");
  assert.ok(appVue.includes("ComponentDetailPage"), "App.vue must render ComponentDetailPage");
  assert.ok(appVue.includes('raw.startsWith("component/")'), "App.vue must parse #component/<Name> routes");

  const idx = JSON.parse(read("apps/catalog/src/catalog-index.json"));
  const vueNames = [...new Set(idx.filter((x) => x.framework === "vue").map((x) => x.name))];
  assert.ok(vueNames.length >= 300, `expected >=300 Vue components, got ${vueNames.length}`);

  const previewFiles = [
    "apps/catalog/src/examples/CatalogComponentPreview.vue",
    "apps/catalog/src/examples/previews/CoreShellPreviews.vue",
    "apps/catalog/src/examples/previews/WorkbenchMaasPreviews.vue",
    "apps/catalog/src/examples/previews/EnterpriseDomainPreviews.vue",
    "apps/catalog/src/examples/previews/AiEffectsStudioPreviews.vue",
    "apps/catalog/src/examples/previews/ModernCraftPreviews.vue",
  ];
  const handled = new Set();
  for (const pf of previewFiles) {
    const content = read(pf);
    for (const m of content.matchAll(/["'](Ui[A-Za-z0-9]+)["']/g)) {
      handled.add(m[1]);
    }
  }
  const uncovered = vueNames.filter((name) => !handled.has(name));
  assert.deepEqual(uncovered, [], `Vue components missing exact live preview: ${uncovered.join(", ")}`);
});
