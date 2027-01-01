#!/usr/bin/env node
import { chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cliDir = path.join(root, "packages", "cli");
const binDir = path.join(cliDir, "bin");
const libDir = path.join(cliDir, "lib");
const tokensDir = path.join(libDir, "tokens");
const regDir = path.join(cliDir, "registry");

const checkOnly = process.argv.includes("--check");

const expectedFiles = [
  {
    dest: path.join(libDir, "runtime-context.mjs"),
    content: readFileSync(path.join(root, "scripts/lib/runtime-context.mjs"), "utf8"),
  },
  {
    dest: path.join(libDir, "ui-engine.mjs"),
    content: readFileSync(path.join(root, "scripts/lib/ui-engine.mjs"), "utf8"),
  },
  {
    dest: path.join(libDir, "tokens/runtime.js"),
    content: readFileSync(path.join(root, "packages/tokens/runtime.js"), "utf8"),
  },
  {
    dest: path.join(libDir, "tokens/definitions.js"),
    content: readFileSync(path.join(root, "packages/tokens/definitions.js"), "utf8"),
  },
  {
    dest: path.join(libDir, "tokens/dtcg.tokens.json"),
    content: readFileSync(path.join(root, "packages/tokens/dtcg.tokens.json"), "utf8"),
  },
  {
    dest: path.join(cliDir, "DESIGN.md"),
    content: readFileSync(path.join(root, "DESIGN.md"), "utf8"),
  },
  {
    dest: path.join(binDir, "craft-ui.mjs"),
    content: `#!/usr/bin/env node\n${readFileSync(path.join(root, "scripts/ui.mjs"), "utf8")
      .replace(/^#!\/usr\/bin\/env node\r?\n/, "")
      .replaceAll('"./lib/ui-engine.mjs"', '"../lib/ui-engine.mjs"')
      .replaceAll('"./mcp-server.mjs"', '"./craft-ui-mcp.mjs"')}`,
    executable: true,
  },
  {
    dest: path.join(binDir, "craft-ui-mcp.mjs"),
    content: `#!/usr/bin/env node\n${readFileSync(path.join(root, "scripts/mcp-server.mjs"), "utf8")
      .replace(/^#!\/usr\/bin\/env node\r?\n/, "")
      .replaceAll('"./lib/runtime-context.mjs"', '"../lib/runtime-context.mjs"')
      .replaceAll('"./lib/ui-engine.mjs"', '"../lib/ui-engine.mjs"')
      .replaceAll('"../packages/tokens/runtime.js"', '"../lib/tokens/runtime.js"')
      .replaceAll('"../packages/tokens/definitions.js"', '"../lib/tokens/definitions.js"')}`,
    executable: true,
  },
  {
    dest: path.join(regDir, "manifest.json"),
    content: readFileSync(path.join(root, "registry/manifest.json"), "utf8"),
  },
  {
    dest: path.join(cliDir, "llms.txt"),
    content: readFileSync(path.join(root, "llms.txt"), "utf8"),
  },
  {
    dest: path.join(cliDir, "LICENSE"),
    content: readFileSync(path.join(root, "LICENSE"), "utf8"),
  },
];

if (checkOnly) {
  const drifted = [];
  for (const item of expectedFiles) {
    if (!existsSync(item.dest) || readFileSync(item.dest, "utf8") !== item.content) {
      drifted.push(path.relative(root, item.dest).replaceAll("\\", "/"));
    }
  }
  if (drifted.length) {
    console.error(`packages/cli is stale (${drifted.join(", ")}). Run npm run build:cli.`);
    process.exit(1);
  }
  console.log("packages/cli artifacts are up to date.");
  process.exit(0);
}

for (const dir of [binDir, tokensDir, regDir]) {
  mkdirSync(dir, { recursive: true });
}
for (const legacyBin of ["ohlao-craft-ui.mjs", "ohlao-craft-ui-mcp.mjs"]) {
  rmSync(path.join(binDir, legacyBin), { force: true });
}

for (const item of expectedFiles) {
  writeFileSync(item.dest, item.content, "utf8");
  if (item.executable) {
    try {
      chmodSync(item.dest, 0o755);
    } catch {
      // Windows does not require POSIX chmod bits
    }
  }
}

console.log(`Built packages/cli (@ohlao/craft-ui, ${expectedFiles.length} bundled files).`);
