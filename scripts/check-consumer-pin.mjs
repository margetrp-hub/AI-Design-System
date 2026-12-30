#!/usr/bin/env node
// Consumer drift gate: verify a downstream package.json pins the whole
// @ai-design-system/* set to one exact GitHub Release version.
//
// Usage (copy this file into the consumer repo):
//   node scripts/check-consumer-pin.mjs --package-json frontend/package.json \
//        [--expect 26.1231.1] [--strict]
//
// Fails on: missing packages, mixed versions, ^/~/latest ranges, registry
// specs (packages are not published to npm), pnpm overrides that disagree
// with dependencies. file:vendor/*.tgz pins warn as deprecated (fail with
// --strict) because vendored binaries are how downstream drift happened.
import { readFileSync } from "node:fs";

const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const pkgPath = opt("--package-json") ?? "package.json";
const expect = opt("--expect");
const strict = args.includes("--strict");

const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
const deps = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) };
const overrides = pkg.pnpm?.overrides ?? {};
const names = Object.keys(deps).filter((n) => n.startsWith("@ai-design-system/"));
const errors = [];
const warnings = [];

if (!names.length) errors.push("no @ai-design-system/* dependencies found");
const framework = names.includes("@ai-design-system/ui") ? "ui" : "react";
for (const need of ["tokens", "styles", "effects", "stream", framework]) {
  if (!names.includes(`@ai-design-system/${need}`)) {
    errors.push(`missing @ai-design-system/${need} (whole set must be declared; internal deps are exact and not on npm)`);
  }
}

const versions = new Set();
const parse = (name, spec) => {
  const url = spec.match(
    /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/releases\/download\/v((?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?)\/ai-design-system-([a-z]+)-\1\.tgz$/,
  );
  if (url) {
    if (`@ai-design-system/${url[2]}` !== name) errors.push(`${name}: URL tarball is for ${url[2]}`);
    return url[1];
  }
  const vendor = spec.match(/^file:.*ai-design-system-([a-z]+)-((?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?)\.tgz$/);
  if (vendor) {
    (strict ? errors : warnings).push(
      `${name}: vendored tarball pin (${spec}) is deprecated; switch to the GitHub Release URL pin`,
    );
    return vendor[2];
  }
  errors.push(`${name}: spec "${spec}" is not an exact Release URL pin (ranges/registry specs are forbidden)`);
  return null;
};

for (const name of names) {
  const v = parse(name, deps[name]);
  if (v) versions.add(v);
  if (overrides[name] !== undefined && overrides[name] !== deps[name]) {
    errors.push(`${name}: pnpm.overrides ("${overrides[name]}") != dependencies ("${deps[name]}")`);
  }
}
for (const name of Object.keys(overrides).filter((n) => n.startsWith("@ai-design-system/"))) {
  if (!names.includes(name)) warnings.push(`${name}: in pnpm.overrides but not in dependencies`);
}
if (versions.size > 1) errors.push(`mixed versions pinned: ${[...versions].join(", ")}`);
const [version] = [...versions];
if (expect && version && version !== expect) {
  errors.push(`pinned ${version}, expected approved version ${expect} (open an upgrade PR or update --expect deliberately)`);
}

console.log(JSON.stringify({ packageJson: pkgPath, version: version ?? null, packages: names, warnings, errors }, null, 2));
process.exit(errors.length ? 1 : 0);
