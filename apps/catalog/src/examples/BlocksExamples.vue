<script setup lang="ts">
import { computed, ref } from "vue";
import {
  UiPanel,
  UiButton,
  UiBadge,
  UiCopyButton,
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
import { buildComponentAiMarkdown, workshopFramework } from "../workshop-context";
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
    title: "组件",
    links: [
      { label: "核心控件", href: "#overview" },
      { label: "动态背景", href: "#assets" },
      { label: "AI 套件", href: "#ai" },
    ],
  },
  {
    title: "工程",
    links: [
      { label: "DESIGN.md", href: "#install" },
      { label: "接入指南", href: "#install" },
    ],
  },
];
const footerLegal = [
  { label: "MIT", href: "#install" },
  { label: "隐私", href: "#install" },
];

const ctaAiMarkdown = computed(() =>
  buildComponentAiMarkdown({
    title: "CTA 与页脚",
    names: "UiCtaBand UiSiteFooter",
    framework: workshopFramework.value,
    code: `<UiCtaBand eyebrow="交付闭环" title="锁定产品规范，交付一致组件" layout="${ctaLayout.value}" surface="${ctaSurface.value}" />\n<UiSiteFooter brand="OHLao Craft UI" variant="${footerVariant.value}" />`,
  }),
);

const bentoAiMarkdown = computed(() =>
  buildComponentAiMarkdown({
    title: "Bento 信息网格",
    names: "UiBentoGrid",
    framework: workshopFramework.value,
    code: `<UiBentoGrid :tiles="tiles" />`,
  }),
);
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
        { value: 'all', label: '全部' },
      ]"
    />
  </div>
  <div class="demo-grid">
    <DemoCard
      v-if="tab === 'settings' || tab === 'all'"
      class="settings-demo-card"
      title="分组设置"
      names="UiSettingsSection"
      code='<UiSettingsSection title="阅读"><UiSelect v-model="font" label="字体" :options="fonts" /><UiSwitch v-model="sync" label="同步标注" /></UiSettingsSection>'
    >
      <SettingsExamples />
    </DemoCard>

    <DemoCard
      v-if="tab === 'header' || tab === 'all'"
      class="settings-demo-card"
      title="吸顶收缩页头"
      names="UiPageHeader"
      :code="`<UiPageHeader\n  eyebrow=&quot;空间路由&quot;\n  title=&quot;全局路由控制&quot;\n  sticky\n  :frosted=&quot;${headerFrosted}&quot;\n  :collapsible=&quot;${headerCollapsible}&quot;\n  :collapse-progress=&quot;${((headerProgress[0] ?? 0) / 100).toFixed(2)}&quot;\n  ${headerTint ? `tint-color=&quot;${headerTint}&quot;\n  ` : ''}window-drag\n/>`"
    >
      <div class="form-stack">
        <div class="page-header-controls">
          <UiSwitch v-model="headerFrosted" label="毛玻璃" />
          <UiSwitch v-model="headerCollapsible" label="滚动收缩" />
          <UiSwitch v-model="headerDrag" label="拖拽区" />
          <UiSelect
            v-model="headerTint"
            label="背景取色"
            :options="[
              { value: '', label: '默认语义底' },
              { value: '#0f172a', label: '深海蓝 (#0f172a)' },
              { value: '#fef3c7', label: '暖沙金 (#fef3c7)' },
              { value: '#064e3b', label: '深翡翠 (#064e3b)' },
            ]"
          />
        </div>
        <UiSlider
          v-if="headerCollapsible"
          v-model="headerProgress"
          label="收缩进度"
          :min="0"
          :max="100"
          unit="%"
        />
        <div class="page-header-stage">
          <UiPageHeader
            eyebrow="空间路由"
            title="自适应反色页头"
            :frosted="headerFrosted"
            :collapsible="headerCollapsible"
            :collapse-progress="headerCollapsible ? (headerProgress[0] ?? 0) / 100 : undefined"
            :tint-color="headerTint || undefined"
            :window-drag="headerDrag"
          >
            <template #actions>
              <UiBadge tone="info">自动反色</UiBadge>
              <UiButton
                size="sm"
                variant="primary"
                @click="headerPublishNotice = '已发布变更'"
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
      class="stage-panel-card"
      data-demo-names="UiCtaBand UiSiteFooter"
      style="grid-column: 1 / -1; min-width: 0; max-width: 100%"
      title="CTA 与页脚"
    >
      <template #actions>
        <UiCopyButton :text="ctaAiMarkdown" label="复制 AI Markdown" />
      </template>
      <div class="form-stack">
        <div class="two-fields">
          <UiSelect
            v-model="ctaLayout"
            label="CTA 布局"
            :options="[
              { value: 'split', label: '分栏 (split)' },
              { value: 'centered', label: '居中 (centered)' },
              { value: 'banner', label: '横幅 (banner)' },
            ]"
          />
          <UiSelect
            v-model="ctaSurface"
            label="表面对比"
            :options="[
              { value: 'tinted', label: '柔和底 (tinted)' },
              { value: 'plain', label: '白底 (plain)' },
              { value: 'contrast', label: '高对比 (contrast)' },
            ]"
          />
        </div>
        <UiCtaBand
          eyebrow="交付闭环"
          title="锁定产品规范，交付一致组件"
          :layout="ctaLayout"
          :surface="ctaSurface"
        >
          <template #meta>
            <UiBadge tone="info">60/30/10</UiBadge>
            <UiBadge tone="success">双端对齐</UiBadge>
          </template>
          <template #actions>
            <UiButton variant="primary" @click="emit('navigate', 'install')">
              接入项目 <ArrowRight />
            </UiButton>
            <UiButton variant="secondary" @click="emit('navigate', 'assets')">
              动态背景
            </UiButton>
          </template>
        </UiCtaBand>
        <UiTabs
          v-model="footerVariant"
          label="页脚变体"
          variant="segment"
          :items="[
            { value: 'columns', label: '多栏' },
            { value: 'minimal', label: '极简' },
            { value: 'wordmark', label: '字标' },
          ]"
        />
        <UiSiteFooter
          brand="OHLao Craft UI"
          :columns="footerVariant === 'minimal' ? [] : footerColumns"
          :legal="footerLegal"
          copyright="© 2026 OHLao Craft UI · MIT"
          :wordmark="footerVariant === 'wordmark' ? 'OHLao Craft' : undefined"
          :variant="footerVariant"
        />
      </div>
    </UiPanel>

    <UiPanel
      v-if="tab === 'bento' || tab === 'all'"
      class="stage-panel-card"
      data-demo-names="UiBentoGrid"
      style="grid-column: 1 / -1; min-width: 0; max-width: 100%"
      title="Bento 信息网格"
    >
      <template #actions>
        <UiCopyButton :text="bentoAiMarkdown" label="复制 AI Markdown" />
      </template>
      <UiBentoGrid
        :tiles="[
          { id: 't1', title: `${catalogCounts.vue} Vue`, summary: '核心工作台、MaaS 与 AI 套件', tag: '主力' },
          { id: 't2', title: `${catalogCounts.react} React`, summary: 'Typed Props 与双端齐平', tag: '齐平' },
          { id: 't3', title: '12 视觉语言', summary: '单语言 CSS 按需引入', tag: '令牌' },
          { id: 't4', title: '12 整页样板', summary: '多端视口与契约导出', tag: '样板' },
        ]"
      />
    </UiPanel>
  </div>
</template>
