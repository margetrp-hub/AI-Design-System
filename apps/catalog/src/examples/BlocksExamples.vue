<script setup lang="ts">
import { ref } from "vue";
import {
  UiPanel,
  UiButton,
  UiBadge,
  UiSelect,
  UiSwitch,
  UiSlider,
  UiTabs,
  UiPageHeader,
  UiCtaBand,
  UiSiteFooter,
  UiBentoGrid,
} from "@ai-design-system/ui";
import { ArrowRight } from "@lucide/vue";
import { catalogCounts } from "../catalog-meta";
import DemoCard from "../DemoCard.vue";
import SettingsExamples from "../SettingsExamples.vue";

const emit = defineEmits<{ navigate: [view: string] }>();
const tab = defineModel<"settings" | "header" | "cta" | "bento" | "all">("tab", {
  default: "settings",
});

const headerFrosted = ref(true);
const headerCollapsible = ref(true);
const headerProgress = ref([0]);
const headerTint = ref("#0f172a");
const headerDrag = ref(false);
const headerPublishNotice = ref("");

const ctaLayout = ref<"split" | "centered" | "banner">("split");
const ctaSurface = ref<"plain" | "tinted" | "contrast">("tinted");
const footerVariant = ref<"columns" | "minimal" | "wordmark">("columns");

const footerColumns = [
  {
    title: "组件与资产",
    links: [
      { label: "核心控件", href: "#overview" },
      { label: "视觉与特效", href: "#assets" },
      { label: "AI 交互流", href: "#ai" },
    ],
  },
  {
    title: "设计与工程",
    links: [
      { label: "参考锁定（DESIGN.md）", href: "#install" },
      { label: "安全与合规", href: "#install" },
    ],
  },
];
const footerLegal = [
  { label: "MIT 许可", href: "#install" },
  { label: "隐私说明", href: "#install" },
];
</script>

<template>
  <h2 class="ui-sr-only">区块演示</h2>
  <div class="catalog-subtabs">
    <UiTabs
      v-model="tab"
      label="区块分组切换"
      variant="segment"
      :items="[
        { value: 'settings', label: '分组设置' },
        { value: 'header', label: '吸顶页头' },
        { value: 'cta', label: 'CTA 与页脚' },
        { value: 'bento', label: 'Bento 网格' },
        { value: 'all', label: '全部展示' },
      ]"
    />
  </div>
  <div class="demo-grid">
    <DemoCard
      v-if="tab === 'settings' || tab === 'all'"
      class="settings-demo-card"
      title="分组设置：对齐、去框、留白"
      names="UiSettingsSection"
      code='<UiSettingsSection title="阅读" description="常用阅读偏好"><UiSelect v-model="font" label="字体" :options="fonts" /><UiSwitch v-model="sync" label="同步标注" /></UiSettingsSection>'
    >
      <SettingsExamples />
    </DemoCard>

    <DemoCard
      v-if="tab === 'header' || tab === 'all'"
      class="settings-demo-card"
      title="吸顶毛玻璃页头、滚动收缩与背景取色反色"
      names="UiPageHeader"
      :code="`<UiPageHeader\n  eyebrow=&quot;WORKSPACE / RUNTIME&quot;\n  title=&quot;全局服务与路由控制&quot;\n  description=&quot;支持毛玻璃 backdrop、滚动收缩与自适应反色对比&quot;\n  sticky\n  :frosted=&quot;${headerFrosted}&quot;\n  :collapsible=&quot;${headerCollapsible}&quot;\n  :collapse-progress=&quot;${((headerProgress[0] ?? 0) / 100).toFixed(2)}&quot;\n  ${headerTint ? `tint-color=&quot;${headerTint}&quot;\n  ` : ''}window-drag\n/>`"
    >
      <div class="form-stack">
        <div class="page-header-controls">
          <UiSwitch v-model="headerFrosted" label="24px 毛玻璃" />
          <UiSwitch v-model="headerCollapsible" label="滚动收缩" />
          <UiSwitch v-model="headerDrag" label="无边框窗口拖拽区" />
          <UiSelect
            v-model="headerTint"
            label="背景取色反色"
            :options="[
              { value: '', label: '默认语义底' },
              { value: '#0f172a', label: '深海蓝 (#0f172a · 自动白字)' },
              { value: '#fef3c7', label: '暖沙金 (#fef3c7 · 自动深字)' },
              { value: '#064e3b', label: '深翡翠 (#064e3b · 自动白字)' },
            ]"
          />
        </div>
        <UiSlider
          v-if="headerCollapsible"
          v-model="headerProgress"
          label="模拟滚动收缩进度"
          :min="0"
          :max="100"
          unit="%"
        />
        <div class="page-header-stage">
          <UiPageHeader
            eyebrow="OHLAO CRAFT · V1.9"
            title="自适应反色与收缩页头"
            description="根据背景亮度自动计算文字对比度，并随滚动平滑收敛高度。"
            :frosted="headerFrosted"
            :collapsible="headerCollapsible"
            :collapse-progress="headerCollapsible ? (headerProgress[0] ?? 0) / 100 : undefined"
            :tint-color="headerTint || undefined"
            :window-drag="headerDrag"
          >
            <template #actions>
              <UiBadge tone="info">contrast 自动校验</UiBadge>
              <UiButton
                size="sm"
                variant="primary"
                @click="headerPublishNotice = '已模拟触发页头「发布变更」动作（演示状态）'"
                >发布变更</UiButton
              >
            </template>
          </UiPageHeader>
        </div>
        <p v-if="headerPublishNotice" class="demo-result" role="status">
          {{ headerPublishNotice }}
        </p>
      </div>
    </DemoCard>

    <UiPanel
      v-if="tab === 'cta' || tab === 'all'"
      data-demo-names="UiCtaBand UiSiteFooter"
      style="grid-column: 1 / -1; min-width: 0; max-width: 100%"
      title="官网全链路：高转化 CTA 与站点页脚"
      description="遵循 60/30/10 配色角色、text-wrap: balance 排版平衡与语义化多栏响应式页脚"
    >
      <div class="form-stack">
        <div class="two-fields">
          <UiSelect
            v-model="ctaLayout"
            label="CTA 布局"
            :options="[
              { value: 'split', label: '左右分栏 (split)' },
              { value: 'centered', label: '居中聚焦 (centered)' },
              { value: 'banner', label: '紧凑横幅 (banner)' },
            ]"
          />
          <UiSelect
            v-model="ctaSurface"
            label="CTA 表面对比"
            :options="[
              { value: 'tinted', label: '柔和底色 (tinted)' },
              { value: 'plain', label: '纯净白底 (plain)' },
              { value: 'contrast', label: '高对比强调 (contrast)' },
            ]"
          />
        </div>
        <UiCtaBand
          eyebrow="DESIGN-FIRST WORKFLOW"
          title="先锁定真实产品规范，再交付一致组件"
          description="通过 ui brief 生成参考锁定与决策台账，直接映射当前主题色阶与语义组件。"
          note="支持桌面与窄屏自动堆叠，主次按钮不截断"
          :layout="ctaLayout"
          :surface="ctaSurface"
        >
          <template #meta>
            <UiBadge tone="info">60/30/10 角色分离</UiBadge>
            <UiBadge tone="success">双端 API 对齐</UiBadge>
          </template>
          <template #actions>
            <UiButton variant="primary" @click="emit('navigate', 'install')">
              获取接入配方 <ArrowRight />
            </UiButton>
            <UiButton variant="secondary" @click="emit('navigate', 'assets')">
              浏览动态背景
            </UiButton>
          </template>
        </UiCtaBand>
        <UiTabs
          v-model="footerVariant"
          label="页脚变体"
          variant="segment"
          :items="[
            { value: 'columns', label: '多栏导航' },
            { value: 'minimal', label: '极简底栏' },
            { value: 'wordmark', label: '超大品牌字标' },
          ]"
        />
        <UiSiteFooter
          brand="OHLao Craft UI"
          description="跨 Vue 与 React 的受控语义组件与视觉语言底座。"
          :columns="footerVariant === 'minimal' ? [] : footerColumns"
          :legal="footerLegal"
          copyright="© 2026 OHLao Craft UI · MIT"
          :wordmark="footerVariant === 'wordmark' ? 'OHLAO CRAFT UI' : undefined"
          :variant="footerVariant"
        />
      </div>
    </UiPanel>

    <UiPanel
      v-if="tab === 'bento' || tab === 'all'"
      data-demo-names="UiBentoGrid"
      style="grid-column: 1 / -1; min-width: 0; max-width: 100%"
      title="主次 Bento 信息网格"
      description="按业务权重分栏展示核心能力，响应式自动堆叠不截断"
    >
      <UiBentoGrid
        :tiles="[
          { id: 't1', title: `${catalogCounts.vue} Vue 组件`, summary: '覆盖核心工作台、MaaS 网关、数据平台与多模态收件箱', tag: 'CORE/AI' },
          { id: 't2', title: `${catalogCounts.react} React 组件`, summary: '零新增三方运行时依赖，全量 Typed Props 与 SSR 齐平', tag: 'PARITY' },
          { id: 't3', title: '10 套视觉语言', summary: '静序、液态、霜降、彩阶、墨界、格构、织光、素构、波普、玄枢支持按需打包', tag: 'TOKENS' },
          { id: 't4', title: '12 套旗舰案例', summary: '独立渲染架构，支持实时多端视口调试与 AI 简报一键导出', tag: 'CASES' },
        ]"
      />
    </UiPanel>
  </div>
</template>
