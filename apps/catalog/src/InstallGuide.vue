<script setup lang="ts">
import { computed, ref } from "vue";
import { UiCopyButton } from "@ai-design-system/ui";
import vuePackage from "../../../packages/ui/package.json";
import reactPackage from "../../../packages/react/package.json";
import tokensPackage from "../../../packages/tokens/package.json";
import stylesPackage from "../../../packages/styles/package.json";
import effectsPackage from "../../../packages/effects/package.json";
import streamPackage from "../../../packages/stream/package.json";
import { catalogCounts } from "./catalog-meta";
const vueCount = catalogCounts.vue;
const reactCount = catalogCounts.react;
const framework = ref<"vue" | "react">("vue");
const themePreset = ref<
  | "paper"
  | "liquid"
  | "frost-gold"
  | "ink"
  | "frost"
  | "tonal"
  | "atelier"
  | "wasteland"
  | "pop"
  | "nexus"
  | "bento"
  | "obsidian"
>("paper");
const themePresetOptions = [
  { id: "paper", label: "素构 · 温润纸墨", tag: "paper" },
  { id: "liquid", label: "液态 · 玻璃", tag: "liquid" },
  { id: "frost-gold", label: "霜降 · 黑金", tag: "frost-gold" },
  { id: "ink", label: "墨界 · 极简工程", tag: "ink" },
  { id: "frost", label: "霜降 · 冰川", tag: "frost" },
  { id: "tonal", label: "彩阶 · 质感层级", tag: "tonal" },
  { id: "atelier", label: "织光 · 柔光展陈", tag: "atelier" },
  { id: "wasteland", label: "废土 · 工业重工", tag: "wasteland" },
  { id: "pop", label: "波普 · 粗野扁平", tag: "pop" },
  { id: "nexus", label: "玄枢 · 商业中台", tag: "nexus" },
  { id: "bento", label: "便当 · 柔影卡片", tag: "bento" },
  { id: "obsidian", label: "曜石 · 极光终端", tag: "obsidian" },
] as const;
const quickThemeCode = computed(() =>
  framework.value === "vue"
    ? `<script setup lang="ts">\nimport { UiTheme, UiButton } from '@ai-design-system/ui/core'\nimport '@ai-design-system/ui/tokens.css'\nimport '@ai-design-system/ui/core.css'\nimport '@ai-design-system/ui/languages.css'\n<` +
      `/script>\n\n<template>\n  <!-- 一行启用完整 7 维主题，可局部传 mode / palette 覆盖 -->\n  <UiTheme theme="${themePreset.value}">\n    <UiButton variant="primary">立即体验</UiButton>\n  </UiTheme>\n</template>`
    : `import { UiTheme, UiButton } from '@ai-design-system/react/core'\nimport '@ai-design-system/react/tokens.css'\nimport '@ai-design-system/react/core.css'\nimport '@ai-design-system/react/languages.css'\n\nexport default function App() {\n  return (\n    <UiTheme theme="${themePreset.value}">\n      <UiButton variant="primary">立即体验</UiButton>\n    </UiTheme>\n  )\n}`,
);
const repo = "https://github.com/margetrp-hub/AI-Design-System";
const install = computed(
  () =>
    "npm install " +
    [
      tokensPackage,
      stylesPackage,
      effectsPackage,
      streamPackage,
      framework.value === "vue" ? vuePackage : reactPackage,
    ]
      .map(
        (pkg) =>
          `./${pkg.name.replace("@", "").replace("/", "-")}-${pkg.version}.tgz`,
      )
      .join(" "),
);
const example = computed(() =>
  framework.value === "vue"
    ? `<script setup lang="ts">\nimport { UiTheme, UiButton } from '@ai-design-system/ui/core'\nimport '@ai-design-system/ui/tokens.css'\nimport '@ai-design-system/ui/core.css'\nimport '@ai-design-system/styles/languages/astryx.css'\n/* 若宿主使用 Tailwind CSS v4，可替换为：import '@ai-design-system/ui/layered.css' */\n<` +
      `/script>\n\n<template>\n  <UiTheme design="astryx" palette="jade" mode="light">\n    <UiButton variant="primary">开始创作</UiButton>\n  </UiTheme>\n</template>`
    : `import { UiTheme, UiButton } from '@ai-design-system/react/core'\nimport '@ai-design-system/react/tokens.css'\nimport '@ai-design-system/react/core.css'\nimport '@ai-design-system/styles/languages/astryx.css'\n/* 若宿主使用 Tailwind CSS v4，在 globals.css 用 @import '@ai-design-system/react/layered.css'; */\n\nexport default function App() {\n  return (\n    <UiTheme theme={{ design: 'astryx', palette: 'jade', mode: 'light' }}>\n      <UiButton variant="primary">开始创作</UiButton>\n    </UiTheme>\n  )\n}`,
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
    <div class="install-frameworks" role="group" aria-label="选择接入框架">
      <button :aria-pressed="framework === 'vue'" @click="framework = 'vue'">
        Vue 3 <span>{{ vueCount }} 个组件</span></button
      ><button
        :aria-pressed="framework === 'react'"
        @click="framework = 'react'"
      >
        React <span>{{ reactCount }} 个组件</span>
      </button>
    </div>
    <section class="install-theme-quickstart" aria-label="一行代码启用完整 7 维主题">
      <div class="install-section-heading">
        <div>
          <h2>一行代码启用完整 7 维主题</h2>
          <p>
            通过 <code>&lt;UiTheme theme="{{ themePreset }}" /&gt;</code> 自动展开视觉语言、配色、材质、装饰、字体、手感与动效 7 维参数，显式传入独立 prop 可局部覆盖。
          </p>
        </div>
        <UiCopyButton :text="quickThemeCode" label="复制一键主题代码" />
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
          <h2>1. 获取组件包</h2>
          <p>
            从 Releases 下载四个共享包和所选框架包，将这五个 tgz 放到项目目录。
          </p>
          <a
            class="ui-button"
            :href="repo + '/releases/latest'"
            target="_blank"
            rel="noopener"
            >下载发行包 ↗</a
          >
          <p>当前通过 tgz 分发，尚未发布到 npm registry。</p>
        </section>
        <section>
          <div class="install-section-heading">
            <h2>2. 安装依赖</h2>
            <UiCopyButton :text="install" label="复制安装命令" />
          </div>
          <pre class="install-command"><code>{{ install }}</code></pre>
          <p>
            若使用 <strong>pnpm</strong> 离线消费（tgz 放到 <code>vendor/</code>），需在 <code>package.json</code> 同步写入 <code>pnpm.overrides</code>，否则子包互相引用会在公共源报 404：
          </p>
          <pre class="install-pnpm-overrides"><code>{{ pnpmOverrides }}</code></pre>
        </section>
        <section>
          <div class="install-section-heading">
            <h2>3. 导入组件与样式</h2>
            <UiCopyButton :text="example" label="复制组件示例" />
          </div>
          <pre><code>{{ example }}</code></pre>
        </section>
      </div>
      <aside>
        <h2>当前支持范围</h2>
        <dl>
          <div>
            <dt>Vue / Vite</dt>
            <dd>
              表单、导航、弹层、十四种骨架、动效、AI 与任务日志；支持按 core / ai / effects / studio 分层导入（字体包按需单独安装）。
            </dd>
          </div>
          <div>
            <dt>React</dt>
            <dd>
              基础表单、选择、页签、弹窗抽屉、数据表格、背景、角色、AI 与任务日志；与 Vue 共用分层 CSS。UiLayout 与栖间空间组件目前仅提供 Vue 实现。
            </dd>
          </div>
          <div>
            <dt>Next.js / Electron</dt>
            <dd>
              使用对应 Web 框架包。SSR、hydration
              和桌面宿主能力仍需在实际项目验证。
            </dd>
          </div>
          <div>
            <dt>Uni-app / React Native</dt>
            <dd>
              目前共享设计值，需要目标端组件适配；未提供已验证的原生 UI 包。
            </dd>
          </div>
        </dl>
        <h2>交给 AI 使用</h2>
        <p>
          安装设计 Skill 后调用
          <code>$ai-design-system</code>。先查询框架支持的组件，再组合页面。
        </p>
        <a
          :href="repo + '/tree/main/skills/ai-design-system'"
          target="_blank"
          rel="noopener"
          >获取最新设计 Skill ↗</a
        >
        <pre><code>npm run ui -- doctor
npm run ui -- audit apps/catalog/src/cases --raw
npm run ui -- install --framework {{ framework }}
npm run ui -- find --framework {{ framework }} 旋钮</code></pre>
        <a
          :href="repo + '/blob/main/docs/integration.md'"
          target="_blank"
          rel="noopener"
          >完整接入文档 ↗</a
        >
      </aside>
    </div>
  </section>
</template>
<style>
.install-frameworks {
  display: flex;
  gap: 10px;
  margin-bottom: 30px;
  flex-wrap: wrap;
}
.install-frameworks button {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 18px;
  border: 1px solid var(--ui-border);
  border-radius: 8px;
  background: var(--ui-surface);
  color: var(--ui-muted);
  cursor: pointer;
}
.install-frameworks [aria-pressed="true"] {
  color: var(--ui-text);
  border-color: var(--ui-text);
}
.install-frameworks span {
  font-size: 12px;
}
.install-columns {
  display: grid;
  grid-template-columns: minmax(0, 1.65fr) minmax(240px, 1fr);
  gap: 40px;
}
.install-columns > div,
.install-columns aside {
  min-width: 0;
}
.install-columns section {
  margin-bottom: 30px;
}
.install-columns h2 {
  font-size: 16px;
  margin: 0 0 14px;
}
.install-columns p,
.install-columns dd {
  font-size: 13px;
  line-height: 1.85;
  color: var(--ui-muted);
}
.install-columns a {
  font-size: 13px;
}
.install-columns pre {
  padding: 18px;
  overflow: auto;
  background: var(--ui-surface);
  border: 1px solid var(--ui-border);
  border-radius: 8px;
  font: 12px/1.9 var(--ui-font-mono);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.install-columns .install-command,
.install-columns .install-pnpm-overrides {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.install-columns dl {
  margin: 0 0 30px;
}
.install-columns dl > div {
  padding: 14px 0;
  border-bottom: 1px solid var(--ui-border);
}
.install-columns dt {
  font-size: 13px;
  font-weight: 600;
}
.install-columns dd {
  margin: 5px 0 0;
}
.install-section-heading {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.install-section-heading h2 {
  margin: 0;
}
.install-section-heading .ui-button {
  font-size: 12px;
}
@media (max-width: 1000px) {
  .install-columns {
    grid-template-columns: minmax(0, 1fr);
    gap: 20px;
  }
}
.install-theme-quickstart {
  margin-bottom: 28px;
  padding: 18px 20px;
  border: 1px solid var(--ui-border);
  border-radius: var(--ui-panel-radius, 12px);
  background: var(--ui-surface);
  display: grid;
  gap: 14px;
}
.install-theme-quickstart h2 {
  font-size: 16px;
  margin: 0 0 6px;
}
.install-theme-quickstart p {
  margin: 0;
  font-size: 13px;
  line-height: 1.7;
  color: var(--ui-muted);
}
.install-preset-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.install-preset-pills button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 11px;
  border: 1px solid var(--ui-border);
  border-radius: var(--ui-radius, 8px);
  background: var(--ui-canvas);
  color: var(--ui-muted);
  font-size: 12px;
  cursor: pointer;
}
.install-preset-pills button:hover {
  color: var(--ui-text);
  background: var(--ui-soft);
}
.install-preset-pills button[aria-pressed="true"] {
  color: var(--ui-accent);
  border-color: var(--ui-accent);
  background: var(--ui-accent-soft);
  font-weight: 600;
}
.install-preset-pills code {
  font-size: 11px;
  opacity: 0.8;
}
.install-quick-code {
  margin: 0;
  padding: 16px;
  overflow: auto;
  background: var(--ui-canvas);
  border: 1px solid var(--ui-border);
  border-radius: var(--ui-radius, 8px);
  font: 12px/1.85 var(--ui-font-mono);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
</style>
