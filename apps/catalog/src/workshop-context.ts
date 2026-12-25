import { computed, ref } from "vue";
import type { ThemePackName, ToastApi } from "@ai-design-system/ui";
import vuePackage from "../../../packages/ui/package.json";
import reactPackage from "../../../packages/react/package.json";
import tokensPackage from "../../../packages/tokens/package.json";
import stylesPackage from "../../../packages/styles/package.json";
import effectsPackage from "../../../packages/effects/package.json";
import streamPackage from "../../../packages/stream/package.json";
import { components } from "./library";

export type WorkshopFramework = "vue" | "react";

const PREFS_KEY = "ai-design-system-preferences";
const isMac =
  typeof navigator !== "undefined" &&
  /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);

function readInitialFramework(): WorkshopFramework {
  if (typeof window === "undefined") return "vue";
  try {
    const raw = JSON.parse(localStorage.getItem(PREFS_KEY) || "{}");
    if (raw.framework === "react" || raw.framework === "vue") {
      return raw.framework;
    }
  } catch {}
  return "vue";
}

export const workshopFramework = ref<WorkshopFramework>(readInitialFramework());

export function setWorkshopFramework(
  next: WorkshopFramework,
  options: { silent?: boolean } = {},
) {
  const prev = workshopFramework.value;
  if (prev === next) return;
  workshopFramework.value = next;
  if (typeof window !== "undefined") {
    try {
      const raw = JSON.parse(localStorage.getItem(PREFS_KEY) || "{}");
      localStorage.setItem(
        PREFS_KEY,
        JSON.stringify({ ...raw, framework: next }),
      );
    } catch {}
  }
  if (!options.silent) {
    pushWorkshopUndo({
      title: next === "react" ? "已切至 React 视角" : "已切至 Vue 视角",
      rollback: () => setWorkshopFramework(prev, { silent: true }),
    });
  }
}

export function getFrameworkInstallCommand(fw: WorkshopFramework): string {
  const pkgs = [
    tokensPackage,
    stylesPackage,
    effectsPackage,
    streamPackage,
    fw === "vue" ? vuePackage : reactPackage,
  ];
  return (
    "npm install " +
    pkgs
      .map(
        (pkg) =>
          `./${pkg.name.replace("@", "").replace("/", "-")}-${pkg.version}.tgz`,
      )
      .join(" ")
  );
}

export function toReactSnippet(vueCode: string, names: string): string {
  const trimmed = vueCode.trim();
  if (
    trimmed.includes("@ai-design-system/react") ||
    trimmed.includes("export function ") ||
    trimmed.includes("export default function ")
  ) {
    return trimmed;
  }
  const exportedNames = Array.from(
    new Set(
      (names.match(/Ui[A-Za-z0-9]+/g) ?? []).filter(Boolean),
    ),
  );
  let body = trimmed
    .replace(/<script[\s\S]*?<\/script>\s*/gi, "")
    .replace(/^<\/?template>\s*$/gim, "")
    .replace(/@ai-design-system\/ui/g, "@ai-design-system/react")
    .replace(/\bv-model:([a-zA-Z0-9-]+)="([^"]+)"/g, (_m, prop, val) => {
      const camel = prop.replace(/-([a-z])/g, (_: string, c: string) =>
        c.toUpperCase(),
      );
      const cap = camel.charAt(0).toUpperCase() + camel.slice(1);
      return `${camel}={${val}} on${cap}Change={set${cap}}`;
    })
    .replace(/\bv-model="([^"]+)"/g, (_m, val) => {
      const cap = val.charAt(0).toUpperCase() + val.slice(1);
      return `value={${val}} onChange={set${cap}}`;
    })
    .replace(/\s:([a-zA-Z0-9-]+)="([^"]+)"/g, (_m, prop, val) => {
      const camel = prop.replace(/-([a-z])/g, (_: string, c: string) =>
        c.toUpperCase(),
      );
      return ` ${camel}={${val}}`;
    })
    .replace(/\s@([a-zA-Z0-9-]+)="([^"]+)"/g, (_m, ev, handler) => {
      const camel = ev.replace(/-([a-z])/g, (_: string, c: string) =>
        c.toUpperCase(),
      );
      const cap = camel.charAt(0).toUpperCase() + camel.slice(1);
      const cleanHandler = handler.includes("(") || handler.includes("=")
        ? `() => { ${handler} }`
        : handler;
      return ` on${cap}={${cleanHandler}}`;
    })
    .replace(/<template\s+#([a-zA-Z0-9-]+)(?:="[^"]*")?>([\s\S]*?)<\/template>/g, (_m, slot, inner) => {
      return `{/* ${slot} */ ${inner.trim()}}`;
    })
    .trim();

  const importLine = exportedNames.length
    ? `import { ${exportedNames.join(", ")} } from "@ai-design-system/react/core";\n\n`
    : "";
  if (body.startsWith("const ") || body.startsWith("import ")) {
    return body.replace(/@ai-design-system\/ui/g, "@ai-design-system/react");
  }
  return `${importLine}export function Demo() {\n  return (\n    <>\n      ${body.split("\n").join("\n      ")}\n    </>\n  );\n}`;
}

export interface WorkshopUndoEntry {
  id: number;
  title: string;
  rollback: () => void;
  undone: boolean;
  toastId?: string;
}

const undoStack = ref<WorkshopUndoEntry[]>([]);
let undoSeq = 0;
let boundToast: ToastApi | null = null;
let activeUndoToastId: string | undefined;

export function bindWorkshopToast(toast: ToastApi | null) {
  boundToast = toast;
}

export function notifyWorkshopToast(options: {
  title: string;
  description?: string;
  tone?: "neutral" | "info" | "success" | "warning" | "danger";
  duration?: number;
}) {
  boundToast?.notify({
    title: options.title,
    description: options.description,
    tone: options.tone ?? "success",
    duration: options.duration ?? 2000,
  });
}

export function getLlmsTxtHref(): string {
  const rawBase =
    (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL ||
    "/";
  return `${rawBase.endsWith("/") ? rawBase : `${rawBase}/`}llms.txt`;
}

export function getLlmsTxtUrl(): string {
  const href = getLlmsTxtHref();
  if (typeof window === "undefined") return href;
  try {
    return new URL(href, window.location.origin).toString();
  } catch {
    return href;
  }
}

export async function copyClipboardText(value: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      return false;
    }
  }
  if (typeof document === "undefined") return false;
  try {
    const ta = document.createElement("textarea");
    ta.value = value;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export interface ComponentAiMarkdownOptions {
  title: string;
  names: string;
  framework?: WorkshopFramework;
  code?: string;
  reactCode?: string;
  layer?: string;
  importPath?: string;
  purpose?: string;
  props?: string[];
  events?: string[];
}

export function buildComponentAiMarkdown(
  options: ComponentAiMarkdownOptions,
): string {
  const fw = options.framework ?? workshopFramework.value;
  const fwLabel = fw === "vue" ? "Vue 3" : "React";
  const exportNames = Array.from(
    new Set((options.names.match(/Ui[A-Za-z0-9]+/g) ?? []).filter(Boolean)),
  );
  const primary = exportNames[0] || options.title;
  const matchedMeta = exportNames
    .map((n) => components.find((c) => c.name === n))
    .filter(Boolean);

  const inferredLayer =
    options.layer ||
    (matchedMeta.some((m) => m?.group === "ai" || m?.group === "agent")
      ? "ai"
      : matchedMeta.some(
            (m) =>
              m?.group === "optical" ||
              m?.group === "assets" ||
              m?.group === "craft",
          )
        ? "effects"
        : matchedMeta.some((m) => m?.group === "studio")
          ? "studio"
          : "core");

  const pkg = fw === "vue" ? "@ai-design-system/ui" : "@ai-design-system/react";
  const rawImport = options.importPath
    ? fw === "vue"
      ? options.importPath.replace(
          "@ai-design-system/react",
          "@ai-design-system/ui",
        )
      : options.importPath.replace(
          "@ai-design-system/ui",
          "@ai-design-system/react",
        )
    : `${pkg}/${inferredLayer}`;
  const cssFile =
    inferredLayer === "ai"
      ? "ai.css"
      : inferredLayer === "effects"
        ? "effects.css"
        : inferredLayer === "studio"
          ? "studio.css"
          : "core.css";

  const importsBlock = [
    `import { ${(exportNames.length ? exportNames : [primary]).join(", ")} } from "${rawImport}";`,
    `import "${pkg}/tokens.css";`,
    `import "${pkg}/${cssFile}";`,
    `import "${pkg}/languages.css";`,
  ].join("\n");

  const snippet = options.code
    ? fw === "react"
      ? options.reactCode || toReactSnippet(options.code, options.names)
      : options.code.trim()
    : fw === "react"
      ? `<${primary} />`
      : `<${primary} />`;

  const roleSummary =
    options.purpose ||
    matchedMeta
      .map((m) => m?.detail)
      .filter(Boolean)
      .join("；");

  const apiLine = options.props?.length
    ? options.props.map((p) => `\`${p}\``).join(", ")
    : matchedMeta
        .map((m) => (m ? `\`${m.name}\`: ${m.api}` : ""))
        .filter(Boolean)
        .join(" · ");

  const eventsLine = options.events?.length
    ? options.events
        .map((ev) => (fw === "vue" ? `\`@${ev}\`` : `\`on${ev.charAt(0).toUpperCase()}${ev.slice(1)}\``))
        .join(", ")
    : "";

  const lines = [
    `# ${options.title === primary ? primary : `${primary} · ${options.title}`} (${fwLabel})`,
    "",
    `- 导出：${(exportNames.length ? exportNames : [primary]).map((n) => `\`${n}\``).join(", ")}`,
    ...(roleSummary ? [`- 职责：${roleSummary}`] : []),
    "",
    "## 分层导入",
    "```ts",
    importsBlock,
    "```",
    "",
    "## 用法示例",
    `\`\`\`${fw === "vue" ? "vue" : "tsx"}`,
    snippet,
    "```",
    "",
    "## 接口与契约",
    ...(apiLine ? [`- Props：${apiLine}`] : []),
    ...(eventsLine ? [`- 事件：${eventsLine}`] : []),
    "- 令牌守则：仅使用语义变量 `var(--ui-*)`，根节点包裹 `<UiTheme>`；禁写硬编码色值。",
    "- 交互与无障碍：仅合成器属性过渡（`<=200ms`），完备支持 `prefers-reduced-motion`、键盘 `:focus-visible` 与 ARIA 标签。",
    `- AI 全量索引：${getLlmsTxtUrl()}`,
  ];
  return lines.join("\n");
}

export function buildSystemAiMarkdown(fw?: WorkshopFramework): string {
  const targetFw = fw ?? workshopFramework.value;
  const fwLabel = targetFw === "vue" ? "Vue 3" : "React";
  const pkg =
    targetFw === "vue" ? "@ai-design-system/ui" : "@ai-design-system/react";
  const quickExample =
    targetFw === "vue"
      ? `<script setup lang="ts">\nimport { UiTheme, UiButton } from "${pkg}/core";\nimport "${pkg}/tokens.css";\nimport "${pkg}/core.css";\nimport "${pkg}/languages.css";\n<` +
        `/script>\n\n<template>\n  <UiTheme theme="paper">\n    <UiButton variant="primary">开始构建</UiButton>\n  </UiTheme>\n</template>`
      : `import { UiTheme, UiButton } from "${pkg}/core";\nimport "${pkg}/tokens.css";\nimport "${pkg}/core.css";\nimport "${pkg}/languages.css";\n\nexport default function App() {\n  return (\n    <UiTheme theme="paper">\n      <UiButton variant="primary">开始构建</UiButton>\n    </UiTheme>\n  );\n}`;

  return [
    `# OHLao Craft UI · AI 接入摘要 (${fwLabel})`,
    "",
    `- 全量机器索引：${getLlmsTxtUrl()}`,
    "- 4 精选主风格：`paper`（素构纸墨）、`liquid`（液态玻璃）、`frost-gold`（霜降黑金）、`ink`（墨界极简）",
    `- 检索与审计：\`npm run ui -- find --framework ${targetFw} <意图>\` · \`npm run ui -- audit <dir> --raw\``,
    "",
    "## 1. 离线安装",
    "```bash",
    getFrameworkInstallCommand(targetFw),
    "```",
    "",
    "## 2. 最小启动",
    `\`\`\`${targetFw === "vue" ? "vue" : "tsx"}`,
    quickExample,
    "```",
    "",
    "## 3. Agent 硬约束",
    "- 严禁新增 `framer-motion`/`gsap`/`three` 或覆盖基础 `--ui-*` 变量；统一使用语义令牌。",
    "- 严禁生成冗余说明副标题与 `window.confirm`；可逆变更默认 0ms 乐观更新并提供 `⌘Z / Ctrl+Z` 撤销。",
    "- 交互过渡 `<=200ms var(--ui-ease-out)`，必须提供 `prefers-reduced-motion: reduce` 分支与 `:focus-visible`。",
  ].join("\n");
}

export const latestUndoEntry = computed(() => {
  for (let i = undoStack.value.length - 1; i >= 0; i--) {
    if (!undoStack.value[i].undone) return undoStack.value[i];
  }
  return null;
});

function executeUndoEntry(entry: WorkshopUndoEntry) {
  if (entry.undone) return false;
  entry.undone = true;
  if (entry.toastId && boundToast) {
    boundToast.dismiss(entry.toastId);
  }
  entry.rollback();
  boundToast?.notify({
    title: `已撤销 · ${entry.title}`,
    tone: "neutral",
    duration: 2000,
  });
  return true;
}

export function pushWorkshopUndo(options: {
  title: string;
  description?: string;
  tone?: "neutral" | "info" | "success" | "warning" | "danger";
  rollback: () => void;
}) {
  const entry: WorkshopUndoEntry = {
    id: ++undoSeq,
    title: options.title,
    rollback: options.rollback,
    undone: false,
  };
  undoStack.value = [...undoStack.value.slice(-19), entry];
  if (boundToast) {
    if (activeUndoToastId) {
      boundToast.dismiss(activeUndoToastId);
    }
    entry.toastId = boundToast.notify({
      title: options.title,
      description: options.description,
      tone: options.tone ?? "neutral",
      duration: 4500,
      action: {
        label: "撤销",
        shortcut: isMac ? "⌘Z" : "Ctrl Z",
        onClick: () => {
          executeUndoEntry(entry);
        },
      },
    });
    activeUndoToastId = entry.toastId;
  }
  return entry;
}

export function undoLastWorkshopAction(): boolean {
  const entry = latestUndoEntry.value;
  if (!entry) return false;
  return executeUndoEntry(entry);
}

export interface WorkshopIntentRecipe {
  id: string;
  label: string;
  meta: string;
  view?: string;
  component?: string;
  pack?: ThemePackName;
}

export const WORKSHOP_INTENTS: ReadonlyArray<WorkshopIntentRecipe> = [
  {
    id: "auth",
    label: "搭建登录认证",
    meta: "UiAuthLayout · 视线跟随",
    view: "assets",
  },
  {
    id: "table",
    label: "高密数据表与筛选",
    meta: "UiDataTable · 乐观归档",
    view: "data",
    component: "UiDataTable",
  },
  {
    id: "agent",
    label: "接入 AI 对话流",
    meta: "UiAgentShell · 计划审批",
    view: "agent",
    component: "UiAgentShell",
  },
  {
    id: "dark-luxe",
    label: "暗黑奢曜换肤",
    meta: "霜降黑金 · 24K 棱线",
    pack: "frost-gold",
  },
  {
    id: "settings",
    label: "分组设置与校验",
    meta: "UiSettingsSection",
    view: "blocks",
    component: "UiSettingsSection",
  },
  {
    id: "workbench",
    label: "指标与批量工作台",
    meta: "UiStatCard · UiBulkActionBar",
    view: "workbench",
  },
];
