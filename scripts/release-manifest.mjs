#!/usr/bin/env node
// Generate SHA256SUMS + release-manifest.json for dist/packs/*.tgz.
//
// Usage: node scripts/release-manifest.mjs [--packs-dir dist/packs]
//        [--repo ohlao/CraftUI] [--version 27.101.3]
// Version defaults to the root package.json version. Every tarball must be
// named ai-design-system-<pkg>-<version>.tgz with the same version; a
// mismatch fails the release instead of publishing a mixed set.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const packsDir = path.resolve(root, opt("--packs-dir", "dist/packs"));
const repo = opt("--repo", "ohlao/CraftUI");
const version = opt(
  "--version",
  JSON.parse(readFileSync(path.join(root, "package.json"), "utf8")).version,
);
const expectedPkgs = [
  "@ai-design-system/tokens",
  "@ai-design-system/styles",
  "@ai-design-system/effects",
  "@ai-design-system/stream",
  "@ai-design-system/ui",
  "@ai-design-system/react",
  "@ohlao/craft-ui",
];

const files = readdirSync(packsDir).filter((f) => f.endsWith(".tgz")).sort();
const packages = [];
for (const file of files) {
  const scoped = file.match(/^ai-design-system-([a-z]+)-(.+)\.tgz$/);
  const cli = file.match(/^ohlao-craft-ui-(.+)\.tgz$/);
  if (!scoped && !cli) throw new Error(`Unexpected tarball name: ${file}`);
  const pkgName = scoped ? `@ai-design-system/${scoped[1]}` : "@ohlao/craft-ui";
  const fileVersion = scoped ? scoped[2] : cli[1];
  if (fileVersion !== version) {
    throw new Error(
      `Tarball ${file} is version ${fileVersion}, expected ${version}. ` +
        "Refusing to publish a mixed-version release.",
    );
  }
  const bytes = readFileSync(path.join(packsDir, file));
  packages.push({
    name: pkgName,
    version,
    file,
    bytes: bytes.length,
    sha256: createHash("sha256").update(bytes).digest("hex"),
    url: `https://github.com/${repo}/releases/download/v${version}/${file}`,
  });
}
const missing = expectedPkgs.filter(
  (name) => !packages.some((pkg) => pkg.name === name),
);
if (missing.length) {
  throw new Error(`Missing tarballs for: ${missing.join(", ")} (run npm run pack:all first)`);
}

const manifest = {
  name: "ai-design-system",
  version,
  tag: `v${version}`,
  repository: `https://github.com/${repo}`,
  packages,
};
writeFileSync(
  path.join(packsDir, "release-manifest.json"),
  `${JSON.stringify(manifest, null, 2)}\n`,
);
writeFileSync(
  path.join(packsDir, "SHA256SUMS"),
  packages.map((p) => `${p.sha256}  ${p.file}`).join("\n") + "\n",
);
console.log(JSON.stringify({ state: "ok", version, packages: packages.length }, null, 2));
