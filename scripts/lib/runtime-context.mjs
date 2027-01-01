import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const buildRegistryUrl = new URL("../build-registry.mjs", import.meta.url);
const hasBuildRegistry = existsSync(fileURLToPath(buildRegistryUrl));
const buildReg = hasBuildRegistry ? await import(buildRegistryUrl.href) : null;

export const isStandalone = !buildReg;
export const root = buildReg ? buildReg.root : path.resolve(here, "..");
export const manifestPath = buildReg
  ? buildReg.manifestPath
  : path.join(root, "registry", "manifest.json");
export const llmsPath = buildReg
  ? buildReg.llmsPath
  : path.join(root, "llms.txt");
export const inputHashes = buildReg ? buildReg.inputHashes : null;
