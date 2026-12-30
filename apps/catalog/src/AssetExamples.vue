<script setup lang="ts">
import { computed, ref } from "vue";
import "@ai-design-system/styles/effects.css";
import "./assets.css";
import {
  UiBackdrop,
  UiAuthCharacters,
  UiAuthLayout,
  UiGlowBorder,
  UiSignalOrbit,
  UiTerminal,
  UiCommandDock,
  UiTimeline,
  UiButton,
  UiInput,
  UiSelect,
  UiSwitch,
  UiCopyButton,
  UiTransition,
  type BackdropKind,
  type CharacterMode,
  type TimelineStep,
  type TerminalLine,
} from "@ai-design-system/ui";
import DemoCard from "./DemoCard.vue";

const scene = ref<"admin" | "field" | "split">("admin"),
  progress = ref(0),
  adminName = ref(""),
  adminPassword = ref(""),
  adminRevealed = ref(false),
  adminNotice = ref(""),
  backdrop = ref<BackdropKind>("rays"),
  paused = ref(false),
  name = ref(""),
  password = ref(""),
  revealed = ref(false),
  focus = ref(""),
  selectedNode = ref("web"),
  dock = ref("design"),
  retryKey = ref(0),
  effectState = ref(""),
  step = ref(false);
const shapes = ["流带", "球体", "螺旋", "环阵", "星系"];
const currentBackdrop = computed(() =>
  scene.value === "admin"
    ? "grid"
    : scene.value === "field"
      ? "particle-field"
      : backdrop.value,
);
const characterMode = computed<CharacterMode>(() =>
  revealed.value
    ? "reveal"
    : focus.value === "password"
      ? "password"
      : focus.value === "name"
        ? "typing"
        : "idle",
);
const nodes = [
  { id: "web", label: "网页", symbol: "W" },
  { id: "native", label: "移动端", symbol: "N" },
  { id: "desktop", label: "桌面", symbol: "D" },
  { id: "data", label: "数据", symbol: "◈" },
  { id: "ai", label: "智能体", symbol: "✳" },
];
const steps = computed<TimelineStep[]>(() => [
  { id: "read", title: "读取设计令牌", status: "done" },
  {
    id: "review",
    title: "确认交互细节",
    status: step.value ? "done" : "current",
    action: step.value ? "重新检查" : "标记已检",
  },
  { id: "next", title: "接入宿主工程", status: step.value ? "current" : "pending" },
]);
const lines = computed<TerminalLine[]>(() => [
  { id: "scope", text: "ai-design-system / workspace" },
  { id: "pick", text: "node: " + selectedNode.value, tone: "plain" },
  { id: "mode", text: "character: " + characterMode.value },
  {
    id: "canvas",
    text: "backdrop: " + currentBackdrop.value + " · " + effectState.value,
    tone: effectState.value === "fallback" ? "warning" : "plain",
  },
]);
const code = computed(() =>
  scene.value === "admin"
    ? `<UiAuthLayout pattern="centered" class="ui-auth-console" label="管理员登录">\n  <template #visual>\n    <UiBackdrop kind="grid" color="#3a82ff" :paused="paused" />\n  </template>\n  <UiGlowBorder class="ui-auth-console-card" color="#60a5fa" :paused="paused">\n    <!-- 表单内容 -->\n  </UiGlowBorder>\n</UiAuthLayout>`
    : scene.value === "field"
      ? `<section style="position: relative; isolation: isolate; min-height: 680px">\n  <UiBackdrop kind="particle-field" color="#ffffff" :progress="progress" :paused="paused" />\n</section>`
      : `<UiAuthLayout>\n  <template #visual>\n    <UiBackdrop kind="${backdrop.value}" :paused="paused" />\n    <UiAuthCharacters :mode="focusMode" :paused="paused" />\n  </template>\n</UiAuthLayout>`,
);
const dockCode = '<UiCommandDock v-model="view" :items="items" />';
</script>
<template>
  <div class="asset-stack">
    <div class="catalog-subbar">
      <div class="asset-scene-picker" role="group" aria-label="选择场景资产">
        <UiButton
          size="sm"
          :aria-pressed="scene === 'admin'"
          :variant="scene === 'admin' ? 'primary' : 'secondary'"
          @click="scene = 'admin'"
          >管理员登录</UiButton
        >
        <UiButton
          size="sm"
          :aria-pressed="scene === 'field'"
          :variant="scene === 'field' ? 'primary' : 'secondary'"
          @click="scene = 'field'"
          >企业首页粒子</UiButton
        >
        <UiButton
          size="sm"
          :aria-pressed="scene === 'split'"
          :variant="scene === 'split' ? 'primary' : 'secondary'"
          @click="scene = 'split'"
          >左右分屏登录</UiButton
        >
      </div>
      <div class="asset-toolbar">
        <UiSelect
          v-if="scene === 'split'"
          v-model="backdrop"
          label="背景资产"
          :options="[
            { value: 'rays', label: '穿云光束' },
            { value: 'particles', label: '星尘粒子' },
            { value: 'fluid', label: '流体着色器' },
            { value: 'fluted-glass', label: '棱纹玻璃' },
            { value: 'nebula', label: '星雾光晕' },
          ]"
        /><UiSwitch v-model="paused" label="暂停动态" /><UiButton
          size="sm"
          @click="retryKey++"
          >重载</UiButton
        >
      </div>
    </div>
    <UiAuthLayout
      v-if="scene === 'admin'"
      data-demo-names="UiAuthLayout UiBackdrop UiGlowBorder"
      pattern="centered"
      label="管理员登录视觉资产"
      class="ui-auth-console"
    >
      <template #visual
        ><UiBackdrop
          :key="retryKey"
          kind="grid"
          color="#3a82ff"
          :paused="paused"
          @state="effectState = $event"
      /></template>
      <span class="ui-auth-console-kicker">CONSOLE</span>
      <UiGlowBorder
        color="#60a5fa"
        :duration="3.8"
        :paused="paused"
        class="ui-auth-console-card"
      >
        <header>
          <h2>管理员登录</h2>
        </header>
        <form
          class="ui-auth-console-form"
          @submit.prevent="adminNotice = '视觉演示，不提交凭据。'"
        >
          <UiInput
            v-model="adminName"
            label="管理员邮箱"
            placeholder="admin@example.com"
            autocomplete="off"
          />
          <div class="ui-auth-console-password">
            <UiInput
              v-model="adminPassword"
              label="管理员密码"
              :type="adminRevealed ? 'text' : 'password'"
              autocomplete="off"
            />
            <button
              type="button"
              :aria-pressed="adminRevealed"
              :aria-label="adminRevealed ? '隐藏管理员密码' : '显示管理员密码'"
              @click="adminRevealed = !adminRevealed"
            >
              {{ adminRevealed ? "隐藏" : "显示" }}
            </button>
          </div>
          <UiButton type="submit" class="ui-auth-console-submit"
            >进入控制台</UiButton
          >
          <p v-if="adminNotice" class="ui-auth-console-notice" role="status">
            {{ adminNotice }}
          </p>
        </form>
      </UiGlowBorder>
    </UiAuthLayout>
    <section
      v-else-if="scene === 'field'"
      data-demo-names="UiBackdrop"
      class="asset-particle-home"
      aria-label="OHLAOO 企业首页粒子背景"
    >
      <UiBackdrop
        :key="retryKey"
        kind="particle-field"
        color="#ffffff"
        :progress="progress"
        :paused="paused"
        @state="effectState = $event"
      />
      <header class="asset-particle-header">
        <strong>OHLAOO<span>®</span></strong><span>01</span>
      </header>
      <div class="asset-particle-copy">
        <span>PARTICLE MORPH</span>
        <h2>五态粒子场</h2>
      </div>
      <div class="asset-particle-controls">
        <div role="group" aria-label="粒子形态">
          <button
            v-for="(shape, index) in shapes"
            :key="shape"
            type="button"
            :aria-pressed="progress === index / 4"
            @click="progress = index / 4"
          >
            <span>0{{ index + 1 }}</span>{{ shape }}
          </button>
        </div>
        <label
          >进度<input
            v-model.number="progress"
            type="range"
            min="0"
            max="1"
            step=".01"
            aria-label="形态进度"
        /></label>
      </div>
    </section>
    <UiAuthLayout
      v-else
      data-demo-names="UiAuthLayout UiBackdrop UiAuthCharacters"
      label="代理登录视觉资产"
    >
      <template #visual
        ><UiBackdrop
          :key="retryKey"
          :kind="backdrop"
          :paused="paused"
          @state="effectState = $event"
        />
        <div class="asset-brand">
          <span>◈</span><strong>STUDIO</strong>
        </div>
        <UiAuthCharacters :mode="characterMode" :paused="paused" />
        <div class="asset-visual-caption">
          <span>AUTH CHARACTERS</span>
          <h2>视线跟随角色</h2>
        </div></template
      >
      <div class="asset-form-heading">
        <h2>欢迎回来</h2>
      </div>
      <div class="form-stack">
        <UiInput
          v-model="name"
          label="称呼"
          autocomplete="off"
          placeholder="输入触发跟随"
          @focus="focus = 'name'"
          @blur="focus = ''"
        /><UiInput
          v-model="password"
          label="演示密码"
          autocomplete="off"
          :type="revealed ? 'text' : 'password'"
          placeholder="聚焦闭眼"
          @focus="focus = 'password'"
          @blur="focus = ''"
        /><UiSwitch v-model="revealed" label="显示演示密码" /><UiButton
          variant="primary"
          @click="name = '设计伙伴'"
          >填入示例称呼</UiButton
        >
      </div>
    </UiAuthLayout>
    <div class="asset-showcase-grid">
      <UiGlowBorder data-demo-names="UiGlowBorder UiSignalOrbit" :paused="paused"
        ><span class="asset-kicker">SIGNAL ORBIT</span>
        <h2>关系轨道</h2>
        <UiSignalOrbit
          :nodes="nodes"
          label="平台关系"
          :selected-id="selectedNode"
          :paused="paused"
          center="DESIGN"
          @select="selectedNode = $event"
      /></UiGlowBorder>
      <div class="asset-stack">
        <UiTerminal data-demo-names="UiTerminal" :lines="lines" title="运行态" />
        <div class="ui-surface" data-demo-names="UiTimeline">
          <h3>步骤流</h3>
          <UiTimeline :steps="steps" @action="step = !step" />
        </div>
      </div>
    </div>
    <DemoCard
      title="命令坞导航"
      names="UiCommandDock · UiTransition"
      :code="dockCode"
      ><div class="asset-stack">
        <UiCommandDock
          v-model="dock"
          :items="[
            { id: 'design', label: '设计', symbol: '◇' },
            { id: 'build', label: '构建', symbol: '⌘' },
            { id: 'inspect', label: '检查', symbol: '◎' },
          ]"
        /><UiTransition preset="page" mode="out-in"
          ><div :key="dock" class="asset-dock-detail">
            <strong>{{
              dock === "design"
                ? "视觉语言"
                : dock === "build"
                  ? "组件组合"
                  : "门禁自检"
            }}</strong>
          </div></UiTransition
        >
      </div></DemoCard
    >
    <details class="overview-disclosure">
      <summary class="overview-disclosure-summary">
        <span>布局代码片段</span>
        <small>{{ scene }}</small>
      </summary>
      <div class="asset-code-row" style="margin-top: 10px">
        <pre class="code-block"><code>{{ code }}</code></pre>
        <UiCopyButton :text="code" label="复制代码" />
      </div>
    </details>
  </div>
</template>
