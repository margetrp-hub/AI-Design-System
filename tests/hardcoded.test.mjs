import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Gate: usage-layer hardcoded values (color/spacing/radius/shadow/
// fontSize/duration) must stay within ratchet budgets.
// See docs/archive/ops-sync-plan.md.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("hardcoded usage layer within budgets (all categories)", () => {
  const res = spawnSync("node", ["scripts/audit-hardcoded.mjs", "--check"], {
    cwd: root, encoding: "utf8",
  });
  assert.equal(res.status, 0, res.stdout + res.stderr);
});
