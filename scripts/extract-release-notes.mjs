#!/usr/bin/env node
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const REPO_URL = "https://github.com/ohlao/CraftUI";
const args = process.argv.slice(2);

function readArg(flag) {
  const idx = args.indexOf(flag);
  return idx >= 0 ? args[idx + 1] : undefined;
}

const isCheck = args.includes("--check");
const rawVersion =
  readArg("--version") ||
  JSON.parse(readFileSync(resolve("package.json"), "utf8")).version;
const outPath = readArg("--out");
const changelogPath = resolve(readArg("--changelog") || "CHANGELOG.md");

export function normalizeVersion(input) {
  return String(input || "").trim().replace(/^v/i, "");
}

export function extractReleaseNotes(changelogText, rawVer) {
  const version = normalizeVersion(rawVer);
  if (!version) {
    throw new Error("Missing target version.");
  }

  const lines = changelogText.replace(/\r\n/g, "\n").split("\n");
  const headingRe = /^## \[([^\]]+)\](?:\s*-\s*(.+))?$/;
  let startIdx = -1;
  let endIdx = lines.length;
  let prevVersion = null;

  for (let i = 0; i < lines.length; i += 1) {
    const match = lines[i].match(headingRe);
    if (!match) continue;
    const found = normalizeVersion(match[1]);
    if (startIdx === -1) {
      if (found === version) {
        startIdx = i + 1;
      }
    } else {
      endIdx = i;
      prevVersion = found;
      break;
    }
  }

  if (startIdx === -1) {
    throw new Error(
      `CHANGELOG.md has no section "## [${version}]". Add release notes before tagging v${version}.`,
    );
  }

  const section = lines.slice(startIdx, endIdx).join("\n").trim();
  if (section.length < 40) {
    throw new Error(
      `CHANGELOG.md section "## [${version}]" is too short (${section.length} chars); refusing to publish empty release notes.`,
    );
  }

  const footer = prevVersion
    ? `\n\n---\n\n**Full Changelog**: ${REPO_URL}/compare/v${prevVersion}...v${version}\n`
    : "\n";

  return `${section}${footer}`;
}

const isDirectRun =
  Boolean(process.argv[1]) &&
  resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));

if (isDirectRun) {
  try {
    const changelog = readFileSync(changelogPath, "utf8");
    const notes = extractReleaseNotes(changelog, rawVersion);
    const version = normalizeVersion(rawVersion);

    if (isCheck) {
      console.log(`Release notes verified for v${version} (${notes.length} chars).`);
    } else if (outPath) {
      const target = resolve(outPath);
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, notes, "utf8");
      console.log(`Wrote release notes for v${version} to ${outPath} (${notes.length} chars).`);
    } else {
      process.stdout.write(notes);
    }
  } catch (err) {
    console.error(`[extract-release-notes] ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }
}
