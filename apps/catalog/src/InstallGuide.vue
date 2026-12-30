<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from "vue";
import { UiCopyButton } from "@ai-design-system/ui";
import { Check, FileText } from "@lucide/vue";
import vuePackage from "../../../packages/ui/package.json";
import reactPackage from "../../../packages/react/package.json";
import tokensPackage from "../../../packages/tokens/package.json";
import stylesPackage from "../../../packages/styles/package.json";
import effectsPackage from "../../../packages/effects/package.json";
import streamPackage from "../../../packages/stream/package.json";
import { catalogCounts } from "./catalog-meta";
import {
  buildSystemAiMarkdown,
  copyClipboardText,
  getFrameworkInstallCommand,
  getLlmsTxtHref,
  notifyWorkshopToast,
  setWorkshopFramework,
  workshopFramework,
} from "./workshop-context";

const vueCount = catalogCounts.vue;
const reactCount = catalogCounts.react;
const llmsHref = getLlmsTxtHref();
const aiMdCopied = ref(false);
let aiMdTimer: ReturnType<typeof setTimeout> | undefined;
onBeforeUnmount(() => clearTimeout(aiMdTimer));

const framework = computed({
  get: () => workshopFramework.value,
  set: (val: "vue" | "react") => setWorkshopFramework(val),
});

const aiSystemMarkdown = computed(() => buildSystemAiMarkdown(framework.value));

async function copyAiSystemMarkdown() {
  const fwLabel = framework.value === "vue" ? "Vue 3" : "React";
  aiMdCopied.value = true;
  clearTimeout(aiMdTimer);
  aiMdTimer = setTimeout(() => {
    aiMdCopied.value = false;
  }, 1600);
  const ok = await copyClipboardText(aiSystemMarkdown.value);
  if (ok) {
    notifyWorkshopToast({
      title: "已复制 AI Markdown",
      description: `${fwLabel} · 接入规范`,
      tone: "success",
    });
  } else {
    aiMdCopied.value = false;
    clearTimeout(aiMdTimer);
    notifyWorkshopToast({ title: "复制失败", tone: "warning" });
  }
}

const themePreset = ref<
  | "paper"
  | "liquid"
  | "frost-gold"
  | "ink"
  | "tonal"
  | "atelier"
  | "wasteland"
  | "pop"
  | "nexus"
  | "bento"
  | "obsidian"
  | "base"
>("paper");

const themePresetOptions = [
  { id: "paper", label: "素构纸墨", tag: "paper" },
  { id: "liquid", label: "液态玻璃", tag: "liquid" },
  { id: "frost-gold", label: "霜降黑金", tag: "frost-gold" },
  { id: "ink", label: "墨界极简", tag: "ink" },
  { id: "tonal", label: "彩阶层级", tag: "tonal" },
  { id: "atelier", label: "织光展陈", tag: "atelier" },
  { id: "wasteland", label: "废土重工", tag: "wasteland" },
  { id: "pop", label: "波普粗野", tag: "pop" },
  { id: "nexus", label: "玄枢中台", tag: "nexus" },
  { id: "bento", label: "便当卡片", tag: "bento" },
  { id: "obsidian", label: "曜石终端", tag: "obsidian" },
  { id: "base", label: "纯平基线", tag: "base" },
] as const;

const quickThemeCode = computed(() =>
  framework.value === "vue"
    ? `<script setup lang="ts">\nimport { UiTheme, UiButton } from '@ai-design-system/ui/core'\nimport '@ai-design-system/ui/tokens.css'\nimport '@ai-design-system/ui/core.css'\nimport '@ai-design-system/ui/languages.css'\n<` +
      `/script>\n\n<template>\n  <UiTheme theme="${themePreset.value}">\n    <UiButton variant="primary">立即体验</UiButton>\n  </UiTheme>\n</template>`
    : `import { UiTheme, UiButton } from '@ai-design-system/react/core'\nimport '@ai-design-system/react/tokens.css'\nimport '@ai-design-system/react/core.css'\nimport '@ai-design-system/react/languages.css'\n\nexport default function App() {\n  return (\n    <UiTheme theme="${themePreset.value}">\n      <UiButton variant="primary">立即体验</UiButton>\n    </UiTheme>\n  )\n}`,
);

const repo = "https://github.com/ohlao/CraftUI";
const install = computed(() => getFrameworkInstallCommand(framework.value));

const example = computed(() =>
  framework.value === "vue"
    ? `<script setup lang="ts">\nimport { UiTheme, UiButton } from '@ai-design-system/ui/core'\nimport '@ai-design-system/ui/tokens.css'\nimport '@ai-design-system/ui/core.css'\nimport '@ai-design-system/styles/languages/astryx.css'\n<` +
      `/script>\n\n<template>\n  <UiTheme design="astryx" palette="jade" mode="light">\n    <UiButton variant="primary">开始创作</UiButton>\n  </UiTheme>\n</template>`
    : `import { UiTheme, UiButton } from '@ai-design-system/react/core'\nimport '@ai-design-system/react/tokens.css'\nimport '@ai-design-system/react/core.css'\nimport '@ai-design-system/styles/languages/astryx.css'\n\nexport default function App() {\n  return (\n    <UiTheme theme={{ design: 'astryx', palette: 'jade', mode: 'light' }}>\n      <UiButton variant="primary">开始创作</UiButton>\n    </UiTheme>\n  )\n}`,
);

const pnpmOverrides = computed(() => {
  const active = [
    tokensPackage,
    stylesPackage,
    effectsPackage,
    streamPackage,
    framework.value === "vue" ? vuePackage : reactPackage,
  ];
  const entries = Object.fromEntries(
    active.map((pkg) => [
      pkg.name,
      `file:vendor/${pkg.name.replace("@", "").replace("/", "-")}-${pkg.version}.tgz`,
    ]),
  );
  return JSON.stringify({ dependencies: entries, pnpm: { overrides: entries } }, null, 2);
});
</script>
<template>
  <section class="install-guide">
    <div class="install-top-bar">
      <div class="install-frameworks" role="group" aria-label="选择接入框架">
        <button
          type="button"
          :aria-pressed="framework === 'vue'"
          @click="framework = 'vue'"
        >
          Vue 3 <span>{{ vueCount }} 个组件</span>
        </button>
        <button
          type="button"
          :aria-pressed="framework === 'react'"
          @click="framework = 'react'"
        >
          React <span>{{ reactCount }} 个组件</span>
        </button>
      </div>
      <div class="install-ai-actions" role="group" aria-label="AI 规范与索引">
        <button
          type="button"
          class="install-ai-btn"
          :data-copied="aiMdCopied ? 'true' : undefined"
          aria-label="复制 AI Markdown"
          @click="copyAiSystemMarkdown"
        >
          <Check v-if="aiMdCopied" :size="14" aria-hidden="true" />
          <FileText v-else :size="14" aria-hidden="true" />
          <span>{{ aiMdCopied ? "已复制 AI Markdown" : "复制 AI Markdown" }}</span>
        </button>
        <a
          class="install-llms-link"
          :href="llmsHref"
          target="_blank"
          rel="noopener"
        >
          llms.txt ↗
        </a>
      </div>
    </div>

    <section class="install-theme-quickstart" aria-label="一键主题预设">
      <div class="install-section-heading">
        <h2>一键启用 7 维主题</h2>
        <UiCopyButton :text="quickThemeCode" label="复制代码" />
      </div>
      <div class="install-preset-pills" role="group" aria-label="选择 7 维真主题预设">
        <button
          v-for="item in themePresetOptions"
          :key="item.id"
          type="button"
          :aria-pressed="themePreset === item.id"
          @click="themePreset = item.id"
        >
          <span>{{ item.label }}</span>
          <code>{{ item.tag }}</code>
        </button>
      </div>
      <pre class="install-quick-code"><code>{{ quickThemeCode }}</code></pre>
    </section>

    <div class="install-columns">
      <div>
        <section>
          <div class="install-section-heading">
            <h2>1. 下载离线包 (.tgz)</h2>
            <a
              class="ui-button"
              :href="repo + '/releases/latest'"
              target="_blank"
              rel="noopener"
              >下载发行包 ↗</a
            >
          </div>
        </section>
        <section>
          <div class="install-section-heading">
            <h2>2. 安装依赖</h2>
            <UiCopyButton :text="install" label="复制安装命令" />
          </div>
          <pre class="install-command"><code>{{ install }}</code></pre>
          <details class="install-details">
            <summary>pnpm 离线 overrides 配置</summary>
            <pre class="install-pnpm-overrides"><code>{{ pnpmOverrides }}</code></pre>
          </details>
        </section>
        <section>
          <div class="install-section-heading">
            <h2>3. 按需单语言切片</h2>
            <UiCopyButton :text="example" label="复制组件示例" />
          </div>
          <pre><code>{{ example }}</code></pre>
        </section>
      </div>

      <aside>
        <h2>AI 协同与 CLI</h2>
        <pre><code>npm run ui -- doctor
npm run ui -- install --framework {{ framework }}
npm run ui -- show --framework {{ framework }} UiButton --markdown</code></pre>
        <div class="ui-actions" style="margin-top: 12px">
          <a
            :href="llmsHref"
            target="_blank"
            rel="noopener"
            >llms.txt ↗</a
          >
          <a
            :href="repo + '/tree/main/skills/ai-design-system'"
            target="_blank"
            rel="noopener"
            >Skill ↗</a
          >
          <a
            :href="repo + '/blob/main/docs/integration.md'"
            target="_blank"
            rel="noopener"
            >接入文档 ↗</a
          >
        </div>
        <details class="install-details" style="margin-top: 16px">
          <summary>跨端支持边界</summary>
          <dl>
            <div>
              <dt>Vue 3 / React 19</dt>
              <dd>共享分层 CSS，按 core / ai / effects / studio 导入。</dd>
            </div>
            <div>
              <dt>Next.js / Electron</dt>
              <dd>复用对应 Web 包，宿主环境按需验证。</dd>
            </div>
          </dl>
        </details>
      </aside>
    </div>
  </section>
</template>
<style>
.install-top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}
.install-frameworks {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
.install-ai-actions {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.install-ai-btn,
.install-llms-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  padding: 6px 12px;
  border: 1px solid var(--ui-border);
  border-radius: 8px;
  background: var(--ui-surface);
  color: var(--ui-text);
  font-size: 12.5px;
  font-weight: 550;
  text-decoration: none;
  cursor: pointer;
  transition: background-color 140ms var(--ui-ease-out, ease), border-color 140ms var(--ui-ease-out, ease);
}
.install-ai-btn:hover,
.install-llms-link:hover {
  background: var(--ui-soft);
  border-color: var(--ui-input-border);
}
.install-ai-btn[data-copied="true"] {
  border-color: var(--ui-success);
  color: var(--ui-success);
}
.install-frameworks button {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 16px;
  border: 1px solid var(--ui-border);
  border-radius: var(--ui-radius-control-capped, var(--ui-radius, 8px));
  background: var(--ui-surface);
  color: var(--ui-muted);
  cursor: pointer;
}
.install-frameworks [aria-pressed="true"] {
  color: var(--ui-accent);
  background: var(--ui-accent-soft);
  border-color: color-mix(in srgb, var(--ui-accent) 44%, var(--ui-border));
}
.install-frameworks span {
  font-size: 12px;
}
.install-columns {
  display: grid;
  grid-template-columns: minmax(0, 1.65fr) minmax(240px, 1fr);
  gap: 32px;
}
.install-columns > div,
.install-columns aside {
  min-width: 0;
}
.install-columns section {
  margin-bottom: 22px;
}
.install-columns h2 {
  font-size: 16px;
  margin: 0 0 10px;
}
.install-section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
  flex-wrap: wrap;
}
.install-section-heading h2 {
  margin: 0;
}
.install-guide p,
.install-guide dd {
  color: var(--ui-muted);
  line-height: 1.65;
  margin: 0 0 10px;
}
.install-guide pre {
  margin: 10px 0;
  padding: 14px;
  max-width: 100%;
  overflow: auto;
  border: 1px solid var(--ui-border);
  border-radius: 8px;
  background: var(--ui-surface);
  font-size: 12px;
  line-height: 1.6;
}
.install-details {
  margin-top: 10px;
  padding: 8px 12px;
  border: 1px solid var(--ui-border);
  border-radius: 8px;
  background: var(--ui-soft);
}
.install-details summary {
  font-size: 12px;
  font-weight: 550;
  color: var(--ui-text);
}
.install-guide dl {
  display: grid;
  gap: 12px;
  margin: 10px 0 0;
}
.install-guide dt {
  font-weight: 600;
  margin-bottom: 2px;
}
.install-guide dd {
  margin: 0;
}
.install-guide a:not(.ui-button) {
  display: inline-block;
  color: var(--ui-text);
  font-size: 13px;
}
.install-theme-quickstart {
  margin-bottom: 24px;
  padding: 16px 18px;
  border: 1px solid var(--ui-border);
  border-radius: 12px;
  background: var(--ui-surface);
}
.install-preset-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 10px 0 12px;
}
.install-preset-pills button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 11px;
  border: 1px solid var(--ui-border);
  border-radius: 999px;
  background: var(--ui-canvas);
  color: var(--ui-muted);
  font-size: 12.5px;
  cursor: pointer;
}
.install-preset-pills button[aria-pressed="true"] {
  border-color: var(--ui-accent, var(--ui-text));
  color: var(--ui-text);
  font-weight: 600;
}
.install-preset-pills code {
  font-size: 11px;
  opacity: 0.78;
}
@media (prefers-reduced-motion: reduce) {
  .install-ai-btn,
  .install-llms-link {
    transition: none;
  }
}
@media (max-width: 900px) {
  .install-columns {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 600px) {
  .install-top-bar,
  .install-frameworks,
  .install-ai-actions {
    width: 100%;
  }
  .install-frameworks button {
    width: 100%;
    justify-content: space-between;
  }
  .install-ai-btn,
  .install-llms-link {
    flex: 1 1 auto;
    justify-content: center;
  }
  .install-guide pre {
    white-space: pre;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }
  .install-theme-quickstart {
    padding: 14px;
  }
}
</style>
