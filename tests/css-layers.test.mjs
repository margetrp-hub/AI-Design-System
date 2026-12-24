import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("CSS cascade layers and !important budget pass gate", () => {
  const out = execFileSync(process.execPath, [path.join(root, "scripts/check-css-layers.mjs")], {
    cwd: root,
    encoding: "utf8",
  });
  assert.match(out, /css layers ok: !important \d+\/29/);
});
