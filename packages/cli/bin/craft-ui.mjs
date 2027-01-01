#!/usr/bin/env node
import {
  VALID_DESIGNS,
  VALID_LAYERS,
  VALID_PAGES,
  VALID_SYNC_MODES,
  failResult,
  runAudit,
  runBrief,
  runDoctor,
  runFind,
  runInstall,
  runList,
  runOptimize,
  runPrompt,
  runShow,
  runSync,
} from "../lib/ui-engine.mjs";

const USAGE =
  "Usage: craft-ui <find|show|list|prompt|install|brief> --framework <vue|react> [--layer <core|ai|effects|studio>] [--dir vendor] [--page <landing|admin|settings|ai|auth>] [--design <name>] [--raw] [--markdown] [query]; craft-ui sync --target <dir> [--mode <tgz|css|workspace>] [--framework <vue|react>] [--dry-run]; craft-ui audit [targetPath] [--downstream] [--raw]; craft-ui optimize [targetPath] [--fix] [--raw]; craft-ui doctor; craft-ui mcp";

const args = process.argv.slice(2);
const command = args.shift();

if (command === "mcp") {
  await import("./craft-ui-mcp.mjs");
} else {
  runCli();
}

function runCli() {

function emitAndExit(result, raw = false) {
  if (raw && result.rawText !== undefined) {
    console.log(result.rawText);
  } else {
    console.log(JSON.stringify(result.payload, null, 2));
  }
  process.exit(result.exitCode);
}

function takeFlag(name) {
  const idx = args.indexOf(name);
  if (idx < 0) return false;
  args.splice(idx, 1);
  return true;
}

function takeOption(name) {
  const idx = args.indexOf(name);
  if (idx < 0) return { present: false, value: undefined };
  const value = args[idx + 1];
  args.splice(idx, 2);
  return { present: true, value };
}

const allowed = ["find", "show", "list", "prompt", "install", "brief", "sync", "doctor", "audit", "optimize"];
if (!allowed.includes(command)) {
  emitAndExit(failResult("invalid", USAGE));
}

if (command === "audit" || command === "optimize") {
  const raw = takeFlag("--raw");
  const fix = command === "optimize" ? takeFlag("--fix") : false;
  const downstreamFlag = command === "audit" ? takeFlag("--downstream") : false;
  if (args.some((x) => x.startsWith("--"))) {
    emitAndExit(failResult("invalid", "Unknown argument"));
  }
  if (args.length > 1) {
    emitAndExit(failResult("invalid", `${command} accepts at most one target path`));
  }
  const targetPath = args[0];
  const result = command === "audit"
    ? runAudit({ targetPath, downstream: downstreamFlag ? true : undefined })
    : runOptimize({ targetPath, fix });
  emitAndExit(result, raw);
}

if (command === "doctor") {
  if (args.length) {
    emitAndExit(failResult("invalid", "doctor takes no arguments"));
  }
  emitAndExit(runDoctor());
}

const { value: framework } = takeOption("--framework");
const { value: layer } = takeOption("--layer");
if (layer && !VALID_LAYERS.includes(layer)) {
  emitAndExit(failResult("invalid", "Layer must be one of: core, ai, effects, studio."));
}

const { present: hasTarget, value: targetArg } = takeOption("--target");
if (hasTarget && command !== "sync") {
  emitAndExit(failResult("invalid", "--target is only supported with sync"));
}

const { present: hasMode, value: modeOpt } = takeOption("--mode");
const modeArg = hasMode ? modeOpt : "tgz";
if (hasMode && command !== "sync") {
  emitAndExit(failResult("invalid", "--mode is only supported with sync"));
}
if (!VALID_SYNC_MODES.includes(modeArg)) {
  emitAndExit(failResult("invalid", "Sync --mode must be tgz, css, or workspace."));
}

const dryRun = takeFlag("--dry-run");
if (dryRun && command !== "sync") {
  emitAndExit(failResult("invalid", "--dry-run is only supported with sync"));
}

if (command === "sync") {
  if (args.some((x) => x.startsWith("--"))) {
    emitAndExit(failResult("invalid", "Unknown argument"));
  }
  if (args.length) {
    emitAndExit(failResult("invalid", "sync takes no positional query"));
  }
  emitAndExit(runSync({ target: targetArg, mode: modeArg, framework, dryRun }));
}

const raw = takeFlag("--raw");
const markdown = takeFlag("--markdown");
if (raw && !["show", "prompt", "install", "brief"].includes(command)) {
  emitAndExit(failResult("invalid", "--raw is only supported with show, prompt, install, or brief"));
}
if (markdown && !["show", "prompt", "brief"].includes(command)) {
  emitAndExit(failResult("invalid", "--markdown is only supported with show, prompt, or brief"));
}
const useMarkdownText = raw || markdown;

const { present: hasDir, value: dirOpt } = takeOption("--dir");
const dirArg = hasDir ? dirOpt : "vendor";
if (hasDir && command !== "install") {
  emitAndExit(failResult("invalid", "--dir is only supported with install"));
}
if (!dirArg || dirArg.startsWith("--")) {
  emitAndExit(failResult("invalid", "--dir requires a directory path"));
}

const { present: hasPage, value: pageArg } = takeOption("--page");
if (hasPage && command !== "brief") {
  emitAndExit(failResult("invalid", "--page is only supported with brief"));
}
if (pageArg !== undefined && !VALID_PAGES.includes(pageArg)) {
  emitAndExit(failResult("invalid", `Page must be one of: ${VALID_PAGES.join(", ")}.`));
}

const { present: hasDesign, value: designArg } = takeOption("--design");
if (hasDesign && command !== "brief") {
  emitAndExit(failResult("invalid", "--design is only supported with brief"));
}
if (designArg !== undefined && !VALID_DESIGNS.includes(designArg)) {
  emitAndExit(failResult("invalid", `Design must be one of: ${VALID_DESIGNS.join(", ")}.`));
}

if (args.some((x) => x.startsWith("--"))) {
  emitAndExit(failResult("invalid", "Unknown argument"));
}

const query = args.join(" ").trim();

if (command === "install") {
  if (query) emitAndExit(failResult("invalid", "install takes no query"));
  emitAndExit(runInstall({ framework, dir: dirArg }), raw);
}

if (command === "list") {
  if (query) emitAndExit(failResult("invalid", "list takes no query"));
  emitAndExit(runList({ framework, layer }));
}

if (command === "brief") {
  if (query) emitAndExit(failResult("invalid", "brief takes no positional query; use --page and --design"));
  emitAndExit(runBrief({ framework, page: pageArg, design: designArg }), useMarkdownText);
}

if (command === "show") {
  emitAndExit(runShow({ framework, layer, query }), useMarkdownText);
}

if (command === "prompt") {
  emitAndExit(runPrompt({ framework, layer, query }), useMarkdownText);
}

emitAndExit(runFind({ framework, layer, query }));
}
