import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(root, "packages", "react", "dist");

function walkJs(dir) {
  const files = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      files.push(...walkJs(full));
    } else if (entry.endsWith(".js")) {
      files.push(full);
    }
  }
  return files;
}

const PURE_CALL_RE = /(\/\*#__PURE__\*\/\s*)?\b(forwardRef|createContext)\(/g;

let touched = 0;
let annotations = 0;

for (const file of walkJs(distDir)) {
  const source = readFileSync(file, "utf8");
  let fileHits = 0;
  const next = source.replace(PURE_CALL_RE, (full, existing, fn) => {
    if (existing) return full;
    fileHits += 1;
    return `/*#__PURE__*/ ${fn}(`;
  });
  if (fileHits > 0 && next !== source) {
    writeFileSync(file, next, "utf8");
    touched += 1;
    annotations += fileHits;
  }
}

console.log(`Annotated ${annotations} PURE calls across ${touched} React dist files.`);
