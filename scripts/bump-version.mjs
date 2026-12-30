import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);

const checkMode = args.includes("--check");
const dryRun = args.includes("--dry-run");
const includeLockfile = args.includes("--include-lockfile");
const positional = args.filter((a) => !a.startsWith("--"));
const allowedFlags = new Set(["--check", "--dry-run", "--include-lockfile"]);
const unknownFlags = args.filter((a) => a.startsWith("--") && !allowedFlags.has(a));

const output = (payload) => console.log(JSON.stringify(payload, null, 2));

if (unknownFlags.length || (checkMode && positional.length) || (!checkMode && positional.length !== 1)) {
  output({
    state: "invalid",
    message:
      "Usage: node scripts/bump-version.mjs --check [--include-lockfile] | node scripts/bump-version.mjs <semver> [--dry-run] [--include-lockfile]",
  });
  process.exit(2);
}

// Strict SemVer 2.0.0 regex (forbids leading zeros on numeric identifiers such as 27.0101.1).
// For CalVer use YY.MDD.N without leading month zero (e.g. 27.101.1, 27.930.1, 27.1001.1).
const semverRegex =
  /^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)(?:-(?:0|[1-9]\d*|\d*[A-Za-z-][0-9A-Za-z-]*)(?:\.(?:0|[1-9]\d*|\d*[A-Za-z-][0-9A-Za-z-]*))*)?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/;
const rootPkgPath = path.join(root, "package.json");
const rootPkg = JSON.parse(readFileSync(rootPkgPath, "utf8"));
const workspaces = Array.isArray(rootPkg.workspaces) ? rootPkg.workspaces : [];

const depFields = ["dependencies", "peerDependencies", "optionalDependencies", "devDependencies"];

const workspaceRecords = workspaces.map((relDir) => {
  const pkgPath = path.join(root, relDir, "package.json");
  if (!existsSync(pkgPath)) {
    output({ state: "invalid", message: `Missing workspace package.json: ${relDir}/package.json` });
    process.exit(2);
  }
  return {
    relDir: relDir.replaceAll("\\", "/"),
    pkgPath,
    pkg: JSON.parse(readFileSync(pkgPath, "utf8")),
  };
});

const internalNames = new Set(workspaceRecords.map((r) => r.pkg.name));
const lockPath = path.join(root, "package-lock.json");
const hasLock = includeLockfile && existsSync(lockPath);

if (checkMode) {
  const expected = rootPkg.version;
  const mismatches = [];
  let internalDepsChecked = 0;

  if (!semverRegex.test(expected)) {
    mismatches.push({
      file: "package.json",
      field: "version",
      expected: "<valid semver>",
      actual: expected,
    });
  }

  for (const rec of workspaceRecords) {
    const fileLabel = `${rec.relDir}/package.json`;
    if (rec.pkg.version !== expected) {
      mismatches.push({
        file: fileLabel,
        field: "version",
        expected,
        actual: rec.pkg.version,
      });
    }
    for (const field of depFields) {
      const deps = rec.pkg[field];
      if (!deps || typeof deps !== "object") continue;
      for (const [depName, depRange] of Object.entries(deps)) {
        if (!internalNames.has(depName)) continue;
        internalDepsChecked += 1;
        if (depRange !== expected) {
          mismatches.push({
            file: fileLabel,
            field: `${field}.${depName}`,
            expected,
            actual: depRange,
          });
        }
      }
    }
  }

  if (hasLock) {
    const lock = JSON.parse(readFileSync(lockPath, "utf8"));
    if (lock.version !== expected) {
      mismatches.push({
        file: "package-lock.json",
        field: "version",
        expected,
        actual: lock.version,
      });
    }
    if (lock.packages?.[""]?.version && lock.packages[""].version !== expected) {
      mismatches.push({
        file: "package-lock.json",
        field: 'packages[""].version',
        expected,
        actual: lock.packages[""].version,
      });
    }
    for (const rec of workspaceRecords) {
      const entry = lock.packages?.[rec.relDir];
      if (entry?.version && entry.version !== expected) {
        mismatches.push({
          file: "package-lock.json",
          field: `packages["${rec.relDir}"].version`,
          expected,
          actual: entry.version,
        });
      }
    }
  }

  if (mismatches.length) {
    output({
      state: "mismatch",
      expectedVersion: expected,
      mismatchCount: mismatches.length,
      mismatches,
    });
    process.exit(1);
  }

  output({
    state: "consistent",
    version: expected,
    packages: workspaceRecords.map((r) => ({ name: r.pkg.name, dir: r.relDir, version: r.pkg.version })),
    internalDependenciesChecked: internalDepsChecked,
    lockfileChecked: hasLock,
  });
  process.exit(0);
}

const nextVersion = positional[0];
if (!semverRegex.test(nextVersion)) {
  output({
    state: "invalid",
    message: `Invalid SemVer 2.0.0 version: ${nextVersion} (numeric segments must not have leading zeros; for CalVer use YY.MDD.N such as 27.101.1 instead of 27.0101.1)`,
  });
  process.exit(2);
}

const previousVersion = rootPkg.version;
const updatedFiles = [];

const writeJson = (absPath, data) => {
  if (!dryRun) {
    writeFileSync(absPath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  }
};

rootPkg.version = nextVersion;
writeJson(rootPkgPath, rootPkg);
updatedFiles.push("package.json");

for (const rec of workspaceRecords) {
  rec.pkg.version = nextVersion;
  for (const field of depFields) {
    const deps = rec.pkg[field];
    if (!deps || typeof deps !== "object") continue;
    for (const depName of Object.keys(deps)) {
      if (internalNames.has(depName)) {
        deps[depName] = nextVersion;
      }
    }
  }
  writeJson(rec.pkgPath, rec.pkg);
  updatedFiles.push(`${rec.relDir}/package.json`);
}

if (hasLock) {
  const lock = JSON.parse(readFileSync(lockPath, "utf8"));
  lock.version = nextVersion;
  if (lock.packages?.[""]) {
    lock.packages[""].version = nextVersion;
  }
  for (const rec of workspaceRecords) {
    const entry = lock.packages?.[rec.relDir];
    if (entry) {
      entry.version = nextVersion;
      for (const field of depFields) {
        const deps = entry[field];
        if (!deps || typeof deps !== "object") continue;
        for (const depName of Object.keys(deps)) {
          if (internalNames.has(depName)) {
            deps[depName] = nextVersion;
          }
        }
      }
    }
  }
  writeJson(lockPath, lock);
  updatedFiles.push("package-lock.json");
}

output({
  state: dryRun ? "dry-run" : "updated",
  from: previousVersion,
  to: nextVersion,
  updatedFiles,
});
