// Constrained Generative UI Spec Validator & Partial JSON Repairer
// Zero-dependency mechanism inspired by vercel-labs/json-render:
// enforces strict component allowlists, prop sanitization, depth/node caps, and streaming partial JSON recovery.

const UNSAFE_KEYS = new Set(["__proto__", "constructor", "prototype", "dangerouslySetInnerHTML", "innerHTML", "outerHTML", "srcdoc"]);
const DANGEROUS_URL_RE = /^\s*(?:javascript|vbscript|data\s*:\s*text\/html)\s*:/i;

export const DEFAULT_GENERATIVE_UI_CATALOG = Object.freeze({
  stack: Object.freeze({ allowsChildren: true, allowedProps: Object.freeze(["gap", "direction", "align", "title"]) }),
  grid: Object.freeze({ allowsChildren: true, allowedProps: Object.freeze(["columns", "gap", "title"]) }),
  panel: Object.freeze({ allowsChildren: true, allowedProps: Object.freeze(["title", "eyebrow", "description", "tone"]) }),
  "stat-strip": Object.freeze({ allowsChildren: true, allowedProps: Object.freeze(["columns", "label"]) }),
  "stat-card": Object.freeze({
    allowsChildren: false,
    allowedProps: Object.freeze(["label", "value", "delta", "tone", "hint", "sparkline", "variant"]),
  }),
  "spark-area": Object.freeze({
    allowsChildren: false,
    allowedProps: Object.freeze(["label", "values", "tone", "unit", "height", "showGrid"]),
  }),
  alert: Object.freeze({ allowsChildren: false, allowedProps: Object.freeze(["title", "description", "tone"]) }),
  badge: Object.freeze({ allowsChildren: false, allowedProps: Object.freeze(["label", "tone"]) }),
  table: Object.freeze({ allowsChildren: false, allowedProps: Object.freeze(["caption", "columns", "rows"]) }),
  "kv-list": Object.freeze({ allowsChildren: false, allowedProps: Object.freeze(["title", "items"]) }),
  text: Object.freeze({ allowsChildren: false, allowedProps: Object.freeze(["content", "variant", "muted"]) }),
  code: Object.freeze({ allowsChildren: false, allowedProps: Object.freeze(["title", "language", "code"]) }),
});

/**
 * Best-effort repair for truncated/streaming JSON payloads (closes open strings, objects, and arrays).
 */
export function repairPartialJson(raw) {
  if (typeof raw !== "string") return { text: "", repaired: false };
  const trimmed = raw.trim();
  if (!trimmed) return { text: "", repaired: false };
  try {
    JSON.parse(trimmed);
    return { text: trimmed, repaired: false };
  } catch {
    // Fall through to progressive closer
  }

  let out = "";
  let inString = false;
  let escape = false;
  const stack = [];

  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i];
    out += ch;
    if (inString) {
      if (escape) {
        escape = false;
      } else if (ch === "\\") {
        escape = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
    } else if (ch === "{") {
      stack.push("}");
    } else if (ch === "[") {
      stack.push("]");
    } else if (ch === "}" || ch === "]") {
      if (stack.length > 0 && stack[stack.length - 1] === ch) {
        stack.pop();
      }
    }
  }

  if (inString) {
    if (escape) out = out.slice(0, -1);
    out += '"';
  }

  // Strip dangling trailing comma or unfinished key/colon inside objects
  out = out.replace(/,\s*$/, "");
  out = out.replace(/,\s*"[^"]*"\s*:\s*$/, "");
  out = out.replace(/{\s*"[^"]*"\s*:\s*$/, "{");
  out = out.replace(/,\s*"[^"]*"\s*$/, "");
  out = out.replace(/:\s*$/, ":null");

  for (let i = stack.length - 1; i >= 0; i--) {
    out += stack[i];
  }

  return { text: out, repaired: true };
}

function sanitizeValue(value, depth = 0) {
  if (depth > 6) return undefined;
  if (value === null || typeof value === "boolean" || typeof value === "number") {
    return typeof value === "number" && !Number.isFinite(value) ? undefined : value;
  }
  if (typeof value === "string") {
    if (DANGEROUS_URL_RE.test(value)) return undefined;
    return value.length > 8000 ? value.slice(0, 8000) : value;
  }
  if (Array.isArray(value)) {
    const clean = [];
    const limit = Math.min(value.length, 100);
    for (let i = 0; i < limit; i++) {
      const next = sanitizeValue(value[i], depth + 1);
      if (next !== undefined) clean.push(next);
    }
    return clean;
  }
  if (typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (UNSAFE_KEYS.has(k) || /^on[A-Z_]/.test(k)) continue;
      const next = sanitizeValue(v, depth + 1);
      if (next !== undefined) out[k] = next;
    }
    return out;
  }
  return undefined;
}

/**
 * Validate and sanitize an AI-emitted Generative UI JSON specification against a strict component catalog.
 */
export function validateGenerativeUiSpec(rawSpec, options = {}) {
  const catalog = options.catalog || DEFAULT_GENERATIVE_UI_CATALOG;
  const maxDepth = Number.isFinite(options.maxDepth) ? Math.max(1, Math.min(12, options.maxDepth)) : 6;
  const maxNodes = Number.isFinite(options.maxNodes) ? Math.max(1, Math.min(250, options.maxNodes)) : 80;
  const allowPartial = options.allowPartial !== false;

  const issues = [];
  let parsed = rawSpec;
  let partial = false;

  if (typeof rawSpec === "string") {
    const text = rawSpec.trim();
    if (!text) {
      return { ok: false, root: null, issues: [{ code: "empty", path: "$", message: "Empty specification" }], nodeCount: 0, strippedProps: 0, partial: false };
    }
    try {
      parsed = JSON.parse(text);
    } catch (err) {
      if (!allowPartial) {
        return {
          ok: false,
          root: null,
          issues: [{ code: "invalid-json", path: "$", message: err instanceof Error ? err.message : "Invalid JSON" }],
          nodeCount: 0,
          strippedProps: 0,
          partial: false,
        };
      }
      const attempt = repairPartialJson(text);
      try {
        parsed = JSON.parse(attempt.text);
        partial = attempt.repaired;
      } catch (err2) {
        return {
          ok: false,
          root: null,
          issues: [{ code: "invalid-json", path: "$", message: err2 instanceof Error ? err2.message : "Unrecoverable JSON" }],
          nodeCount: 0,
          strippedProps: 0,
          partial: true,
        };
      }
    }
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return {
      ok: false,
      root: null,
      issues: [{ code: "invalid-root", path: "$", message: "Root spec must be an object node" }],
      nodeCount: 0,
      strippedProps: 0,
      partial,
    };
  }

  // Support wrapper `{ root: { type, ... } }` or direct node `{ type, ... }`
  const rootCandidate =
    typeof parsed.type === "string"
      ? parsed
      : parsed.root && typeof parsed.root === "object"
        ? parsed.root
        : null;

  if (!rootCandidate) {
    return {
      ok: false,
      root: null,
      issues: [{ code: "missing-type", path: "$", message: "Root node must include a string type" }],
      nodeCount: 0,
      strippedProps: 0,
      partial,
    };
  }

  let nodeCount = 0;
  let strippedProps = 0;

  function visit(node, depth, nodePath) {
    if (!node || typeof node !== "object" || Array.isArray(node)) {
      issues.push({ code: "invalid-node", path: nodePath, message: "Node must be a plain object" });
      return null;
    }
    if (depth > maxDepth) {
      issues.push({ code: "max-depth", path: nodePath, message: `Exceeded max depth (${maxDepth})` });
      return null;
    }
    if (nodeCount >= maxNodes) {
      issues.push({ code: "max-nodes", path: nodePath, message: `Exceeded max nodes (${maxNodes})` });
      return null;
    }
    const type = typeof node.type === "string" ? node.type.trim() : "";
    const def = type && Object.prototype.hasOwnProperty.call(catalog, type) ? catalog[type] : null;
    if (!def) {
      issues.push({ code: "disallowed-type", path: nodePath, message: `Disallowed or unknown block type "${type || "(empty)"}"` });
      return null;
    }

    nodeCount++;
    const allowSet = Array.isArray(def.allowedProps) ? new Set(def.allowedProps) : null;
    const rawProps = node.props && typeof node.props === "object" && !Array.isArray(node.props) ? node.props : {};
    const props = {};

    for (const [k, v] of Object.entries(rawProps)) {
      if (UNSAFE_KEYS.has(k) || /^on[A-Z_]/.test(k)) {
        strippedProps++;
        issues.push({ code: "unsafe-prop", path: `${nodePath}.props.${k}`, message: `Stripped unsafe prop "${k}"` });
        continue;
      }
      if (allowSet && !allowSet.has(k)) {
        strippedProps++;
        issues.push({ code: "unknown-prop", path: `${nodePath}.props.${k}`, message: `Stripped unlisted prop "${k}" for "${type}"` });
        continue;
      }
      const clean = sanitizeValue(v, 0);
      if (clean === undefined && v !== undefined) {
        strippedProps++;
        issues.push({ code: "unsafe-value", path: `${nodePath}.props.${k}`, message: `Stripped unsafe value on "${k}"` });
      } else if (clean !== undefined) {
        props[k] = clean;
      }
    }

    const children = [];
    if (def.allowsChildren && Array.isArray(node.children)) {
      for (let i = 0; i < node.children.length; i++) {
        const child = visit(node.children[i], depth + 1, `${nodePath}.children[${i}]`);
        if (child) children.push(child);
      }
    }

    const id = typeof node.id === "string" && node.id.trim() ? node.id.trim().slice(0, 64) : `${type}-${nodeCount}`;
    return children.length > 0 ? { id, type, props, children } : { id, type, props };
  }

  const root = visit(rootCandidate, 1, "$");
  return {
    ok: root !== null,
    root,
    issues,
    nodeCount,
    strippedProps,
    partial,
  };
}
