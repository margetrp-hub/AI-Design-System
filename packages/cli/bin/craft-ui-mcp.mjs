#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { isStandalone, root, manifestPath } from "../lib/runtime-context.mjs";
import {
  VALID_DESIGNS,
  VALID_FRAMEWORKS,
  VALID_LAYERS,
  VALID_PAGES,
  runAudit,
  runBrief,
  runComponentResource,
  runDoctor,
  runFind,
  runList,
  runOptimize,
  runPrompt,
  runShow,
} from "../lib/ui-engine.mjs";
import * as tokensRuntime from "../lib/tokens/runtime.js";
import { definitions as tokenDefinitions } from "../lib/tokens/definitions.js";

const pkgJson = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8"));
const SERVER_INFO = {
  name: "ohlao-craft-ui-mcp",
  version: pkgJson.version,
};
const SUPPORTED_PROTOCOL_VERSIONS = ["2025-06-18", "2025-03-26", "2024-11-05"];
const DEFAULT_PROTOCOL_VERSION = "2024-11-05";

const TOKEN_PALETTES = Object.keys(tokenDefinitions.palettes ?? {});
const TOKEN_FONTS = Object.keys(tokenDefinitions.fonts ?? {});
const TOKEN_MOTIONS = Object.keys(tokenDefinitions.motions ?? {});

export const TOOL_DEFINITIONS = [
  {
    name: "design_doctor",
    description:
      "Check registry freshness, verified component count (Vue/React), 3-tier theme & component priority summary, package metadata, and bundle size budgets.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: "design_find",
    description:
      "Search verified Vue 3 or React components by task intent, keywords, or motion references (e.g. '撤销'/'undo', '键盘指令'/'快捷键', '渐进披露', '空状态'/'容错', ranked Tier 1 -> Tier 2 -> Tier 3).",
    inputSchema: {
      type: "object",
      properties: {
        framework: { type: "string", enum: VALID_FRAMEWORKS, description: "Target framework: vue or react" },
        query: {
          type: "string",
          description:
            "Task intent or space-separated keywords (e.g. '撤销', 'undo', '键盘指令', '快捷键', '渐进披露', '空状态', '容错', 'data table')",
        },
        layer: { type: "string", enum: VALID_LAYERS, description: "Optional package layer filter" },
      },
      required: ["framework", "query"],
      additionalProperties: false,
    },
  },
  {
    name: "design_show",
    description:
      "Inspect full exported API metadata (props, models, events, slots, limits, examples, priority tier) or pure AI-ready Markdown spec (markdown=true) of a component.",
    inputSchema: {
      type: "object",
      properties: {
        framework: { type: "string", enum: VALID_FRAMEWORKS },
        query: { type: "string", description: "Component name or id (e.g. 'UiDataTable' or 'react:UiDataTable')" },
        layer: { type: "string", enum: VALID_LAYERS },
        markdown: {
          type: "boolean",
          default: false,
          description: "Return pure per-component Markdown spec (Props, --ui-* tokens, keyboard/a11y & reduced-motion contract) as primary text",
        },
        raw: { type: "boolean", default: false },
      },
      required: ["framework", "query"],
      additionalProperties: false,
    },
  },
  {
    name: "design_list",
    description:
      "List exported components for a framework with recommendedSummary (4 curated main themes + Tier 1 Core 30 mainline -> Tier 2 AI/Workbench -> Tier 3 domain/optical lab).",
    inputSchema: {
      type: "object",
      properties: {
        framework: { type: "string", enum: VALID_FRAMEWORKS },
        layer: { type: "string", enum: VALID_LAYERS },
      },
      required: ["framework"],
      additionalProperties: false,
    },
  },
  {
    name: "design_brief",
    description:
      "Generate a DESIGN.md page brief with Reference Lock, 9 interaction & self-explanatory copy standards (interactionStandards), 3-tier component & theme priority, style layers, Decision Ledger, and Anti-AI-Slop checklist.",
    inputSchema: {
      type: "object",
      properties: {
        framework: { type: "string", enum: VALID_FRAMEWORKS },
        page: { type: "string", enum: VALID_PAGES, default: "landing" },
        design: { type: "string", enum: VALID_DESIGNS, description: "Optional visual language override" },
        raw: { type: "boolean", default: false, description: "Return Markdown brief text as primary text content" },
      },
      required: ["framework"],
      additionalProperties: false,
    },
  },
  {
    name: "design_prompt",
    description:
      "Generate a verified component integration/migration recipe prompt (real imports, style layers, API summary, and constraints).",
    inputSchema: {
      type: "object",
      properties: {
        framework: { type: "string", enum: VALID_FRAMEWORKS },
        query: { type: "string", description: "Component name or id (e.g. 'UiTaskLog')" },
        layer: { type: "string", enum: VALID_LAYERS },
        raw: { type: "boolean", default: false },
      },
      required: ["framework", "query"],
      additionalProperties: false,
    },
  },
  {
    name: "design_audit",
    description:
      "Run Craft UI Anti-AI-Slop & interaction gate on a target file or directory (.vue/.tsx/.ts/.css), catching hardcoded colors, window.alert/window.confirm, verbose description copy, and layout-thrashing CSS.",
    inputSchema: {
      type: "object",
      properties: {
        targetPath: {
          type: "string",
          default: "apps/catalog/src/cases",
          description: "Target file or directory path (relative to repo root or absolute)",
        },
        raw: { type: "boolean", default: false },
      },
      additionalProperties: false,
    },
  },
  {
    name: "design_optimize",
    description:
      "Scan consumer code (.vue/.tsx/.ts/.css) for prioritized aesthetic, theme, and performance optimizations; optionally apply safe deterministic fixes with fix=true.",
    inputSchema: {
      type: "object",
      properties: {
        targetPath: {
          type: "string",
          default: "apps/catalog/src/cases",
          description: "Target file or directory path (relative to repo root or absolute)",
        },
        fix: {
          type: "boolean",
          default: false,
          description: "Safely rewrite deterministic fixes (e.g. font-weight: 900 -> 700, transition: all -> compositor properties, linear transition -> var(--ui-ease-out), blur >= 30px -> 16px)",
        },
        raw: { type: "boolean", default: false },
      },
      additionalProperties: false,
    },
  },
  {
    name: "design_tokens",
    description:
      "Resolve CSS tokens, CSS custom properties (--ui-*), native geometry/typography/motion values, and chart palette via @ai-design-system/tokens runtime.",
    inputSchema: {
      type: "object",
      properties: {
        skin: { type: "string", enum: ["console", "workspace", "warm"], default: "console" },
        mode: { type: "string", enum: ["light", "dark"], default: "light" },
        density: { type: "string", enum: ["comfortable", "compact"], default: "comfortable" },
        palette: { type: "string", enum: TOKEN_PALETTES, default: "default" },
        design: { type: "string", enum: VALID_DESIGNS },
        font: { type: "string", enum: TOKEN_FONTS },
        headingFont: { type: "string", enum: TOKEN_FONTS },
        motion: { type: "string", enum: TOKEN_MOTIONS },
        scale: { type: "number", description: "Typography scale factor clamped to [0.8, 1.25]" },
        reducedMotion: { type: "boolean", default: false },
        viewportWidth: {
          type: "number",
          description: "Optional viewport width in px (e.g. 360, 768, 1280, 1440) to resolve adaptive tier, columns, density, gutter, and container max width",
        },
      },
      additionalProperties: false,
    },
  },
];

export const RESOURCE_DEFINITIONS = [
  {
    uri: "design://manifest",
    name: "manifest",
    title: "Craft UI Component Registry",
    description: "Verified component & utility registry manifest (registry/manifest.json)",
    mimeType: "application/json",
    filePath: manifestPath,
  },
  {
    uri: "design://tokens/dtcg",
    name: "tokens-dtcg",
    title: "W3C DTCG Design Tokens",
    description: "W3C Design Tokens Community Group (DTCG) token source (packages/tokens/dtcg.tokens.json)",
    mimeType: "application/json",
    filePath: isStandalone
      ? path.join(root, "lib", "tokens", "dtcg.tokens.json")
      : path.join(root, "packages", "tokens", "dtcg.tokens.json"),
  },
  {
    uri: "design://contract",
    name: "design-contract",
    title: "DESIGN.md Craft Contract",
    description: "Craft UI architectural design contract & anti-slop rules (DESIGN.md)",
    mimeType: "text/markdown",
    filePath: path.join(root, "DESIGN.md"),
  },
];

export const RESOURCE_TEMPLATES = [
  {
    uriTemplate: "design://component/{framework}/{name}",
    name: "component-markdown-scoped",
    title: "Component AI Markdown Spec (Framework-Scoped)",
    description: "Pure Markdown specification for a Vue or React component (Props, --ui-* tokens, keyboard/a11y & reduced-motion contract)",
    mimeType: "text/markdown",
  },
  {
    uriTemplate: "design://component/{name}",
    name: "component-markdown",
    title: "Component AI Markdown Spec (Cross-Framework)",
    description: "Pure Markdown specification across supported frameworks for a component (e.g. design://component/UiButton)",
    mimeType: "text/markdown",
  },
];

export const PROMPT_DEFINITIONS = [
  {
    name: "design_build_page",
    description:
      "Plan and implement a page with Craft UI: lock visual language, select verified components, load layered styles, and run audit/optimize gates.",
    arguments: [
      { name: "framework", description: "Target framework: vue or react", required: true },
      { name: "page", description: "Page skeleton: landing, admin, settings, ai, or auth", required: false },
      { name: "design", description: `Visual language: ${VALID_DESIGNS.join(", ")}`, required: false },
      { name: "goal", description: "Feature requirement or user goal for this page", required: false },
    ],
  },
  {
    name: "design_review_page",
    description:
      "Review and proactively optimize an existing page or component directory against Craft UI aesthetic, theme, and performance gates.",
    arguments: [
      { name: "targetPath", description: "File or directory path to review and optimize", required: true },
      { name: "framework", description: "Target framework: vue or react", required: false },
      { name: "autoFix", description: "Whether to run safe deterministic fixes ('true' or 'false')", required: false },
    ],
  },
];

function toToolResult(engineResult, useRaw = false) {
  const text = useRaw && engineResult.rawText !== undefined
    ? engineResult.rawText
    : JSON.stringify(engineResult.payload, null, 2);
  return {
    content: [{ type: "text", text }],
    structuredContent: engineResult.payload,
    isError: engineResult.exitCode >= 2,
  };
}

function executeDesignTokens(args = {}) {
  const {
    skin = "console",
    mode = "light",
    density = "comfortable",
    palette = "default",
    design,
    font,
    headingFont,
    motion,
    scale,
    reducedMotion,
    viewportWidth,
  } = args;

  const tokenOptions = {
    skin,
    mode,
    density,
    palette,
    ...(design !== undefined ? { design } : {}),
    ...(font !== undefined ? { font } : {}),
    ...(headingFont !== undefined ? { headingFont } : {}),
    ...(motion !== undefined ? { motion } : {}),
  };

  try {
    const tokens = tokensRuntime.resolveTokens(tokenOptions);
    const native = tokensRuntime.getNativeTokens({
      ...tokenOptions,
      ...(scale !== undefined ? { scale } : {}),
      ...(reducedMotion !== undefined ? { reducedMotion } : {}),
    });
    const chartPalette = tokensRuntime.getChartPalette(tokenOptions);
    const cssVars =
      typeof tokensRuntime.toCssVars === "function"
        ? tokensRuntime.toCssVars(tokenOptions)
        : Object.fromEntries(Object.entries(tokens).map(([key, val]) => [`--ui-${key}`, val]));

    const viewportProfile =
      viewportWidth !== undefined && typeof tokensRuntime.resolveViewportProfile === "function"
        ? tokensRuntime.resolveViewportProfile(Number(viewportWidth))
        : undefined;

    const payload = {
      state: "resolved",
      options: tokenOptions,
      tokens,
      cssVars,
      native,
      chartPalette,
      colorRecipes: tokensRuntime.colorRecipes,
      breakpoints: tokensRuntime.BREAKPOINTS,
      containers: tokensRuntime.CONTAINERS,
      ...(viewportProfile ? { viewportProfile } : {}),
    };
    return {
      content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
      structuredContent: payload,
      isError: false,
    };
  } catch (err) {
    const payload = {
      state: "invalid",
      message: err instanceof Error ? err.message : String(err),
    };
    return {
      content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
      structuredContent: payload,
      isError: true,
    };
  }
}

function callTool(name, rawArgs) {
  const args = rawArgs && typeof rawArgs === "object" && !Array.isArray(rawArgs) ? rawArgs : {};
  switch (name) {
    case "design_doctor":
      return toToolResult(runDoctor());
    case "design_find":
      return toToolResult(runFind({ framework: args.framework, layer: args.layer, query: args.query }));
    case "design_show":
      return toToolResult(
        runShow({ framework: args.framework, layer: args.layer, query: args.query }),
        Boolean(args.markdown || args.raw),
      );
    case "design_list":
      return toToolResult(runList({ framework: args.framework, layer: args.layer }));
    case "design_brief":
      return toToolResult(
        runBrief({ framework: args.framework, page: args.page, design: args.design }),
        Boolean(args.raw),
      );
    case "design_prompt":
      return toToolResult(
        runPrompt({ framework: args.framework, layer: args.layer, query: args.query }),
        Boolean(args.raw),
      );
    case "design_audit":
      return toToolResult(runAudit({ targetPath: args.targetPath }), Boolean(args.raw));
    case "design_optimize":
      return toToolResult(
        runOptimize({ targetPath: args.targetPath, fix: Boolean(args.fix) }),
        Boolean(args.raw),
      );
    case "design_tokens":
      return executeDesignTokens(args);
    default:
      return null;
  }
}

function getPromptPayload(name, args = {}) {
  if (name === "design_build_page") {
    const framework = VALID_FRAMEWORKS.includes(args.framework) ? args.framework : "vue";
    const page = VALID_PAGES.includes(args.page) ? args.page : "landing";
    const design = VALID_DESIGNS.includes(args.design) ? args.design : undefined;
    const goal = args.goal ? String(args.goal).trim() : "Build a production page aligned with DESIGN.md.";
    const briefRes = runBrief({ framework, page, design });
    const briefSnippet = briefRes.exitCode === 0 && briefRes.rawText
      ? `\n\n## Live DESIGN.md Brief Snapshot\n\n${briefRes.rawText}`
      : "";
    const text = [
      `Build a ${page} page in ${framework} using Craft UI.`,
      `Goal: ${goal}`,
      "",
      "Required workflow:",
      `1. Call \`design_brief\` (framework="${framework}", page="${page}"${design ? `, design="${design}"` : ""}) and lock the Reference Lock, Decision Ledger, and 9 Interaction Standards (\`interactionStandards\`).`,
      "2. Follow the 3-tier selection hierarchy: start from the 4 curated main styles (`paper` / `liquid` / `frost-gold` / `ink`) + Tier 1 Core 30 everyday components; add Tier 2 for AI/streaming/workbench workflows; query Tier 3 domain blocks or optical/WebGL shaders only when explicitly requested (never stuff rotary dials, pull-cords, or heavy WebGL shaders into routine admin/settings pages).",
      "3. Enforce Self-Explanatory Copy & Undo Over Confirm: never write narrating filler subtitles under headers/panels/forms (omit `description` unless non-obvious risk/limit <=60 chars); execute routine create/toggle/archive/reset optimistically in `0ms` + undoable `useToast` (`⌘Z`/`Ctrl+Z`), never `window.confirm()`.",
      "4. Call `design_find` (supports task intents like `撤销`, `键盘指令`, `渐进披露`, `空状态`), `design_show`, and `design_prompt` before writing code — never invent unexported props or slots.",
      "5. Call `design_tokens` to inspect semantic tokens / CSS vars if custom styling is needed; prefer `--ui-*` variables over hardcoded hex values.",
      "6. Import layered JS subpaths (`./primitives`, `./domain`, `./charts`, `./kinetic`, `./ai`, `./effects`) and layered CSS slices (`@ai-design-system/<ui|react>/layered.css` for Tailwind v4, or `tokens.css` + `primitives.css` [+ optional `domain.css` / `micro.css` or compat `core.css`] + `languages/<design>.css`).",
      "7. Run `design_audit` and `design_optimize` on the finished files before delivering.",
    ].join("\n") + briefSnippet;
    return {
      description: `Build workflow for ${framework} ${page} page`,
      messages: [{ role: "user", content: { type: "text", text } }],
    };
  }

  if (name === "design_review_page") {
    const targetPath = args.targetPath ? String(args.targetPath).trim() : "apps/catalog/src/cases";
    const framework = VALID_FRAMEWORKS.includes(args.framework) ? args.framework : undefined;
    const autoFix = args.autoFix === true || args.autoFix === "true";
    const text = [
      `Review and proactively optimize target \`${targetPath}\`${framework ? ` (${framework})` : ""} against Craft UI gates & 4-Layer Real Browser Verification.`,
      "",
      "Required review & optimization steps:",
      `1. Call \`design_audit\` on \`${targetPath}\` to detect Anti-AI-Slop, interaction & theme-isolation violations (hardcoded indigo/violet, marketing filler, verbose-explanatory-copy in description="...", window.alert / window.confirm, inline #fff/#000, !important overrides, direct --ui-* token color overrides, transition: all, blur >= 30px, unthrottled scroll).`,
      `2. Call \`design_optimize\` on \`${targetPath}\` with \`fix: ${autoFix}\` to prioritize performance/theme/interaction/copy improvements (including container opacity dimming and verbose descriptions) and inspect expected benefits.`,
      "3. Check `design://contract` (`DESIGN.md`) for the 9 Interaction Standards, color roles, 16/24/32/40px icon steps, concentric inner radii, text-autospace exemptions, and typography balance.",
      "4. Replace full `style.css` / `languages.css` imports with `layered.css` or single-language CSS slices where applicable.",
      "5. Verify rendered UI across the **4-Layer Browser Review Model** & **9 Interaction Standards**:",
      "   - **Layer 1 (Technical Reachability)**: Direct URL refresh, auth guards, zero blank screens, zero console/page errors, zero critical 4xx/5xx, zero raw JSON payloads on initial viewport (progressive disclosure).",
      "   - **Layer 2 (Content & Self-Explanatory Copy)**: Zero narrating filler subtitles; crisp 2–5 char CJK / 1–3 word verbs, placeholders, and `<kbd>` hints; equal polish on empty/skeleton/error/long-text edge states (`0` CLS skeleton, draft-preserving inline retry).",
      "   - **Layer 3 (Real User Journeys, Optimistic Undo & Keyboard)**: `/` search focus, `⌘K`/`Ctrl+K` intent command execution, `Esc` layered exit, Chinese IME `Enter` safety; `0ms` optimistic updates + undoable Toast (`⌘Z`/`Ctrl+Z`) instead of blocking confirms; persistent context (`Vue/React`, theme, filters, scroll).",
      "   - **Layer 4 (Spatial Continuity & Visual Judgement)**: Shared spring indicator transitions (`transform`/`opacity`), primary/secondary hierarchy over card-in-card borders, zero overlap at 390px and 1440px, and verified light/dark contrast.",
      "   - Report unresolved blockers as `P0` (release blocker), `P1` (must schedule), or `P2` (polish).",
    ].join("\n");
    return {
      description: `Review & optimize workflow for ${targetPath}`,
      messages: [{ role: "user", content: { type: "text", text } }],
    };
  }

  return null;
}

function jsonRpcResult(id, result) {
  return { jsonrpc: "2.0", id, result };
}

function jsonRpcError(id, code, message, data = undefined) {
  return {
    jsonrpc: "2.0",
    id: id ?? null,
    error: { code, message, ...(data !== undefined ? { data } : {}) },
  };
}

export function handleJsonRpcMessage(msg) {
  if (!msg || typeof msg !== "object" || Array.isArray(msg)) {
    return jsonRpcError(null, -32600, "Invalid Request");
  }
  const hasId = Object.hasOwn(msg, "id") && msg.id !== undefined;
  const id = msg.id;
  if (msg.jsonrpc !== "2.0" || typeof msg.method !== "string") {
    return hasId ? jsonRpcError(id, -32600, "Invalid Request") : null;
  }

  const method = msg.method;
  const params = msg.params && typeof msg.params === "object" ? msg.params : {};

  // Notifications have no id and expect no response
  if (!hasId) {
    return null;
  }

  switch (method) {
    case "initialize": {
      const requested = typeof params.protocolVersion === "string" ? params.protocolVersion : undefined;
      const protocolVersion =
        requested && SUPPORTED_PROTOCOL_VERSIONS.includes(requested)
          ? requested
          : requested || DEFAULT_PROTOCOL_VERSION;
      return jsonRpcResult(id, {
        protocolVersion,
        capabilities: {
          tools: { listChanged: false },
          resources: { subscribe: false, listChanged: false },
          prompts: { listChanged: false },
        },
        serverInfo: SERVER_INFO,
        instructions:
          "Craft UI native MCP server. Default to the 3-tier hierarchy (4 curated main styles paper/liquid/frost-gold/ink + Core 30 everyday components -> Tier 2 AI/workbench -> Tier 3 domain/optical lab on explicit request only) and enforce the 9 Interaction Standards: self-explanatory zero-filler copy, progressive disclosure, spatial continuity, keyboard/command-first (/ & ⌘K), 0ms optimistic updates, undo over confirm (⌘Z Toast, never window.confirm), polished edge states, context-awareness, and intent-driven flows. Call design_brief / design_find / design_show / design_prompt / design_tokens before coding, and run design_audit + design_optimize before delivery.",
      });
    }
    case "notifications/initialized":
    case "initialized":
    case "ping":
      return jsonRpcResult(id, {});
    case "tools/list":
      return jsonRpcResult(id, { tools: TOOL_DEFINITIONS });
    case "tools/call": {
      if (typeof params.name !== "string" || !params.name) {
        return jsonRpcError(id, -32602, "Invalid params: tools/call requires tool name");
      }
      const toolRes = callTool(params.name, params.arguments);
      if (!toolRes) {
        return jsonRpcError(id, -32602, `Unknown tool: ${params.name}`);
      }
      return jsonRpcResult(id, toolRes);
    }
    case "resources/list":
      return jsonRpcResult(id, {
        resources: RESOURCE_DEFINITIONS.map(({ uri, name, title, description, mimeType }) => ({
          uri,
          name,
          title,
          description,
          mimeType,
        })),
      });
    case "resources/templates/list":
      return jsonRpcResult(id, { resourceTemplates: RESOURCE_TEMPLATES });
    case "resources/read": {
      if (typeof params.uri !== "string" || !params.uri) {
        return jsonRpcError(id, -32602, "Invalid params: resources/read requires uri");
      }
      const dynRes = runComponentResource(params.uri);
      if (dynRes) {
        if (dynRes.exitCode !== 0) {
          return jsonRpcError(id, -32002, dynRes.payload.message ?? `Resource not found: ${params.uri}`, { uri: params.uri });
        }
        return jsonRpcResult(id, {
          contents: [
            {
              uri: dynRes.payload.uri,
              mimeType: dynRes.payload.mimeType,
              text: dynRes.payload.text,
            },
          ],
        });
      }
      const resDef = RESOURCE_DEFINITIONS.find((r) => r.uri === params.uri);
      if (!resDef) {
        return jsonRpcError(id, -32002, `Resource not found: ${params.uri}`, { uri: params.uri });
      }
      if (!existsSync(resDef.filePath)) {
        return jsonRpcError(id, -32603, `Resource backing file missing: ${resDef.filePath}`);
      }
      const text = readFileSync(resDef.filePath, "utf8");
      return jsonRpcResult(id, {
        contents: [
          {
            uri: resDef.uri,
            mimeType: resDef.mimeType,
            text,
          },
        ],
      });
    }
    case "prompts/list":
      return jsonRpcResult(id, { prompts: PROMPT_DEFINITIONS });
    case "prompts/get": {
      if (typeof params.name !== "string" || !params.name) {
        return jsonRpcError(id, -32602, "Invalid params: prompts/get requires prompt name");
      }
      const promptPayload = getPromptPayload(params.name, params.arguments ?? {});
      if (!promptPayload) {
        return jsonRpcError(id, -32602, `Unknown prompt: ${params.name}`);
      }
      return jsonRpcResult(id, promptPayload);
    }
    default:
      return jsonRpcError(id, -32601, `Method not found: ${method}`);
  }
}

function writeFrame(payload, frameMode) {
  const json = JSON.stringify(payload);
  if (frameMode === "content-length") {
    const byteLength = Buffer.byteLength(json, "utf8");
    process.stdout.write(`Content-Length: ${byteLength}\r\n\r\n${json}`, "utf8");
  } else {
    process.stdout.write(`${json}\n`, "utf8");
  }
}

export function startStdioServer() {
  let buffer = Buffer.alloc(0);

  const dispatchPayload = (rawText, frameMode) => {
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      writeFrame(jsonRpcError(null, -32700, "Parse error"), frameMode);
      return;
    }

    if (Array.isArray(parsed)) {
      if (parsed.length === 0) {
        writeFrame(jsonRpcError(null, -32600, "Invalid Request"), frameMode);
        return;
      }
      const responses = parsed.map((item) => handleJsonRpcMessage(item)).filter(Boolean);
      if (responses.length > 0) {
        writeFrame(responses, frameMode);
      }
      return;
    }

    const response = handleJsonRpcMessage(parsed);
    if (response) {
      writeFrame(response, frameMode);
    }
  };

  const drainBuffer = () => {
    while (buffer.length > 0) {
      let lead = 0;
      while (lead < buffer.length && (buffer[lead] === 0x0d || buffer[lead] === 0x0a)) {
        lead += 1;
      }
      if (lead > 0) {
        buffer = buffer.subarray(lead);
      }
      if (buffer.length === 0) break;

      const head = buffer.subarray(0, Math.min(buffer.length, 64)).toString("latin1");
      if (/^Content-Length\s*:/i.test(head)) {
        const crlfIdx = buffer.indexOf("\r\n\r\n");
        const lfIdx = buffer.indexOf("\n\n");
        let headerEnd = -1;
        let sepLen = 0;
        if (crlfIdx !== -1 && (lfIdx === -1 || crlfIdx < lfIdx)) {
          headerEnd = crlfIdx;
          sepLen = 4;
        } else if (lfIdx !== -1) {
          headerEnd = lfIdx;
          sepLen = 2;
        }
        if (headerEnd === -1) break;

        const headerStr = buffer.subarray(0, headerEnd).toString("latin1");
        const lenMatch = headerStr.match(/content-length\s*:\s*(\d+)/i);
        if (!lenMatch) {
          buffer = buffer.subarray(headerEnd + sepLen);
          writeFrame(jsonRpcError(null, -32700, "Invalid Content-Length header"), "content-length");
          continue;
        }
        const contentLength = Number.parseInt(lenMatch[1], 10);
        const bodyStart = headerEnd + sepLen;
        if (buffer.length < bodyStart + contentLength) break;

        const body = buffer.subarray(bodyStart, bodyStart + contentLength).toString("utf8");
        buffer = buffer.subarray(bodyStart + contentLength);
        dispatchPayload(body, "content-length");
        continue;
      }

      const nlIdx = buffer.indexOf(0x0a);
      if (nlIdx === -1) break;
      const line = buffer.subarray(0, nlIdx).toString("utf8").replace(/\r$/, "");
      buffer = buffer.subarray(nlIdx + 1);
      if (!line.trim()) continue;
      dispatchPayload(line, "ndjson");
    }
  };

  process.stdin.on("data", (chunk) => {
    const chunkBuf = typeof chunk === "string" ? Buffer.from(chunk, "utf8") : chunk;
    buffer = Buffer.concat([buffer, chunkBuf]);
    drainBuffer();
  });

  process.stdin.on("end", () => {
    drainBuffer();
    const trailing = buffer.toString("utf8").trim();
    if (trailing && !/^Content-Length\s*:/i.test(trailing)) {
      buffer = Buffer.alloc(0);
      dispatchPayload(trailing, "ndjson");
    }
  });
}

const isEntrypoint =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntrypoint) {
  startStdioServer();
}
