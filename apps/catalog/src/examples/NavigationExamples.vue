<script setup lang="ts">
import { ref } from "vue";
import {
  UiCombobox,
  UiSwitch,
  UiDropdownMenu,
  UiButton,
  UiTabs,
  UiSeparator,
  UiBreadcrumbs,
  UiAccordion,
  UiPageHeader,
  UiExpandableSearch,
  UiBadge,
  UiSlider,
  UiSelect,
} from "@ai-design-system/ui";
import { MoreHorizontal } from "@lucide/vue";
import DemoCard from "../DemoCard.vue";
import { demoComboError, demoMenus, demoOptions } from "./demo-state";

const selection = ref("team");
const tab = ref("all");
const segment = ref("month");
const expanded = ref(["sharing"]);
const menuResult = ref("尚未执行操作");
const headerFrosted = ref(true);
const headerCollapsible = ref(true);
const headerProgress = ref([0]);
const headerTint = ref("#0f172a");
const headerDrag = ref(false);
const navSearchQuery = ref("");
const navSearchSubmit = ref("");
const elasticTabs = ref(true);
const fadeTabs = ref(true);
const longTab = ref("core");

const accordionItems = [
  {
    value: "sharing",
    title: "组件如何跨项目共享？",
    description:
      "安装同一个包，在项目中组合组件；业务权限、请求和数据归项目管理。",
  },
  {
    value: "theme",
    title: "改主题需要改页面吗？",
    description:
      "切换 UiTheme 上的风格、配色与深浅色，菜单和弹窗继承相同主题。",
  },
  {
    value: "platform",
    title: "哪些平台现在可以直接用？",
    description:
      "Vue 和 React 分别提供组件包，覆盖范围不同。Next.js、Electron 需验证宿主；Uni-app、React Native 目前共享设计值。",
  },
];
</script>

<template>
  <div class="demo-grid">
    <DemoCard
      title="搜索选择器"
      names="UiCombobox"
      :code="`<UiCombobox v-model=&quot;selected&quot; label=&quot;空间&quot; :options=&quot;options&quot;\n  :error=&quot;error&quot; @retry=&quot;reload&quot; />`"
    >
      <div class="form-stack">
        <UiCombobox
          v-model="selection"
          label="选择空间"
          :options="demoOptions"
          :error="demoComboError ? '示例请求失败，保留当前选择。' : undefined"
          @retry="demoComboError = false"
        />
        <span class="muted small">选择值：{{ selection || "未选择" }}</span>
        <UiSwitch v-model="demoComboError" label="模拟选项加载失败" />
        <p class="muted small">
          输入搜索；方向键移动，Enter 选择，Escape 关闭。无匹配时显示空结果。
        </p>
      </div>
    </DemoCard>
    <DemoCard
      title="命令菜单"
      names="UiDropdownMenu"
      :code="`<UiDropdownMenu :items=&quot;actions&quot; @select=&quot;runAction&quot;>\n  <UiButton>更多操作</UiButton>\n</UiDropdownMenu>`"
    >
      <div class="form-stack">
        <UiDropdownMenu
          :items="demoMenus"
          label="当前空间"
          @select="menuResult = '已选择：' + $event"
        >
          <UiButton>更多操作 <MoreHorizontal /></UiButton>
        </UiDropdownMenu>
        <p class="demo-result" role="status">{{ menuResult }}</p>
        <p class="muted small">
          菜单触发动作。导出为禁用项，危险动作有分隔；示例仅回传动作 ID。
        </p>
      </div>
    </DemoCard>
    <DemoCard
      title="页签与分段选择"
      names="UiTabs"
      :code="`<UiTabs v-model=&quot;tab&quot; label=&quot;资源状态&quot; :items=&quot;tabs&quot;>\n  <template #all>全部内容</template>\n</UiTabs>`"
    >
      <UiTabs
        v-model="tab"
        label="资源状态"
        :items="[
          { value: 'all', label: '全部资源' },
          { value: 'active', label: '使用中' },
          { value: 'disabled', label: '未开放', disabled: true },
        ]"
      >
        <template #all><p>全部资源 · 26 个空间</p></template>
        <template #active><p>使用中 · 19 个空间</p></template>
      </UiTabs>
      <UiSeparator />
      <UiTabs
        v-model="segment"
        variant="segment"
        label="统计时段"
        :items="[
          { value: 'week', label: '本周' },
          { value: 'month', label: '本月' },
          { value: 'year', label: '本年' },
        ]"
      >
        <template #default="{ value }">
          <span class="muted small">当前时段：{{ value }}</span>
        </template>
      </UiTabs>
    </DemoCard>
    <DemoCard
      title="逐层展开"
      names="UiAccordion · UiBreadcrumbs · UiSeparator"
      :code="`<UiAccordion v-model=&quot;expanded&quot; :items=&quot;items&quot; />\n<UiBreadcrumbs :items=&quot;[{label:'项目'},{label:'设置'}]&quot; />`"
    >
      <UiBreadcrumbs
        :items="[
          { label: '工作空间' },
          { label: '项目设置' },
          { label: '共享组件' },
        ]"
      />
      <UiSeparator />
      <UiAccordion v-model="expanded" :items="accordionItems" />
    </DemoCard>
    <DemoCard
      class="settings-demo-card"
      title="v1.6.0 吸顶毛玻璃页头、滚动收缩与背景取色反色"
      names="UiPageHeader"
      :code="`<UiPageHeader\n  eyebrow=&quot;WORKSPACE / RUNTIME&quot;\n  title=&quot;全局服务与路由控制&quot;\n  description=&quot;支持毛玻璃 backdrop、滚动收缩与自适应反色对比&quot;\n  sticky\n  :frosted=&quot;${headerFrosted}&quot;\n  :collapsible=&quot;${headerCollapsible}&quot;\n  :collapse-progress=&quot;${(headerProgress[0] / 100).toFixed(2)}&quot;\n  ${headerTint ? `tint-color=&quot;${headerTint}&quot;\n  ` : ''}window-drag\n/>`"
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
            eyebrow="OHLAO CRAFT · V1.6"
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
              <UiButton size="sm" variant="primary">发布变更</UiButton>
            </template>
          </UiPageHeader>
        </div>
      </div>
    </DemoCard>
    <DemoCard
      title="v1.6.0 顶栏可展开搜索"
      names="UiExpandableSearch"
      :code="`<UiExpandableSearch\n  v-model=&quot;query&quot;\n  placeholder=&quot;输入组件或命令关键词...&quot;\n  @submit=&quot;onSearch&quot;\n/>`"
    >
      <div class="form-stack">
        <div class="expandable-navbar-mock">
          <strong>控制台顶栏</strong>
          <div class="ui-actions">
            <UiExpandableSearch
              v-model="navSearchQuery"
              label="顶栏示例搜索"
              placeholder="输入关键词按 Enter..."
              @submit="navSearchSubmit = $event"
            />
            <UiButton size="sm" variant="secondary">新建</UiButton>
          </div>
        </div>
        <p class="demo-result" role="status">
          {{
            navSearchSubmit
              ? `已提交顶栏搜索：${navSearchSubmit}`
              : navSearchQuery
                ? `实时输入：${navSearchQuery}（Escape 收起）`
                : "常态仅占 1 个图标位，点击 0.3s 展开输入框。"
          }}
        </p>
      </div>
    </DemoCard>
    <DemoCard
      title="v1.6.0 双弹簧弹性下划线与边缘渐隐"
      names="UiTabs (elastic · edgeFade)"
      :code="`<UiTabs\n  v-model=&quot;tab&quot;\n  label=&quot;产品工作域&quot;\n  :items=&quot;items&quot;\n  :elastic=&quot;${elasticTabs}&quot;\n  :edge-fade=&quot;${fadeTabs}&quot;\n/>`"
    >
      <div class="form-stack">
        <div class="ui-actions">
          <UiSwitch v-model="elasticTabs" label="双弹簧弹性指示器" />
          <UiSwitch v-model="fadeTabs" label="横向边缘渐隐" />
        </div>
        <UiTabs
          v-model="longTab"
          label="产品工作域"
          :elastic="elasticTabs"
          :edge-fade="fadeTabs"
          :items="[
            { value: 'core', label: '基础原语' },
            { value: 'maas', label: 'MaaS 网关' },
            { value: 'agent', label: '多智能体编排' },
            { value: 'governance', label: '权限与审计' },
            { value: 'billing', label: '计费对账' },
            { value: 'ops', label: '监控产线' },
            { value: 'media', label: '媒体收件箱' },
          ]"
        >
          <template #default="{ value }">
            <p class="muted small">
              当前激活域：{{ value }} · 窄屏横向滚动自动呈现边缘渐隐并保持指示线跟随。
            </p>
          </template>
        </UiTabs>
      </div>
    </DemoCard>
  </div>
</template>
