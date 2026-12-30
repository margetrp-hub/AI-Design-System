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
  UiExpandableSearch,
  UiPaginationDots,
} from "@ai-design-system/ui";
import { MoreHorizontal } from "@lucide/vue";
import DemoCard from "../DemoCard.vue";
import { pushWorkshopUndo } from "../workshop-context";
import { demoComboError, demoMenus, demoOptions } from "./demo-state";

const selection = ref("team");
const tab = ref("all");
const segment = ref("month");
const folderTab = ref("design");
const expanded = ref(["sharing"]);
const menuResult = ref("未执行");
const navSearchQuery = ref("");
const navSearchSubmit = ref("");
const elasticTabs = ref(true);
const fadeTabs = ref(true);
const longTab = ref("core");
const activeDot = ref(1);
const menuMorphed = ref(false);

function handleMenuSelect(id: string) {
  const prev = menuResult.value;
  menuResult.value = "已选择：" + id;
  if (id === "archive") {
    pushWorkshopUndo({
      title: "已归档空间",
      rollback: () => {
        menuResult.value = prev;
      },
    });
  }
}

const accordionItems = [
  {
    value: "sharing",
    title: "组件如何跨项目共享？",
    description: "安装离线 .tgz 或执行 ui sync 同步。",
  },
  {
    value: "theme",
    title: "改主题需要改页面吗？",
    description: "UiTheme 自动向菜单与弹层透传令牌。",
  },
  {
    value: "platform",
    title: "哪些平台可以直接用？",
    description: "Vue 3 与 React 19 共享分层 CSS。",
  },
];
</script>

<template>
  <div class="demo-grid">
    <DemoCard
      title="搜索选择"
      names="UiCombobox"
      :code="`<UiCombobox v-model=&quot;selected&quot; label=&quot;空间&quot; :options=&quot;options&quot;\n  :error=&quot;error&quot; @retry=&quot;reload&quot; />`"
    >
      <div class="form-stack">
        <UiCombobox
          v-model="selection"
          label="选择空间"
          :options="demoOptions"
          :error="demoComboError ? '加载失败，保留当前选择。' : undefined"
          @retry="demoComboError = false"
        />
        <UiSwitch v-model="demoComboError" label="模拟选项加载失败" />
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
          @select="handleMenuSelect"
        >
          <UiButton>更多操作 <MoreHorizontal /></UiButton>
        </UiDropdownMenu>
        <p class="demo-result" role="status">{{ menuResult }}</p>
      </div>
    </DemoCard>
    <DemoCard
      title="页签与分段"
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
          <span class="muted small">当前周期：{{ { week: "本周", month: "本月", year: "本年" }[value] ?? value }}</span>
        </template>
      </UiTabs>
    </DemoCard>
    <DemoCard
      title="文件夹标签栏"
      names="UiTabs (variant=folder)"
      :code="`<UiTabs v-model=&quot;folderTab&quot; variant=&quot;folder&quot; label=&quot;文档工作区&quot; :items=&quot;[\n  { value: 'home', label: '首页' },\n  { value: 'design', label: '设计稿', badge: 3 },\n  { value: 'notes', label: '会议纪要' },\n]&quot;>\n  <template #design>...</template>\n</UiTabs>`"
    >
      <UiTabs
        v-model="folderTab"
        variant="folder"
        label="文档工作区"
        :items="[
          { value: 'home', label: '首页' },
          { value: 'design', label: '设计稿', badge: 3 },
          { value: 'notes', label: '会议纪要' },
        ]"
      >
        <template #home>
          <p class="small" style="margin: 0">左右背景块普通圆角扣出外凹连接，切换时只改宽度、文字零位移。</p>
        </template>
        <template #design>
          <p class="small" style="margin: 0">向右切右块 240ms 先让位、左块 420ms 后跟上；向左切互换形成橡皮筋拉伸感。</p>
        </template>
        <template #notes>
          <p class="small" style="margin: 0">首末项贴边自动收敛外侧凹角，保留亚像素精度并适配 12 套主题与减少动态模式。</p>
        </template>
      </UiTabs>
    </DemoCard>
    <DemoCard
      title="路径与手风琴"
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
      title="可展开搜索"
      names="UiExpandableSearch"
      :code="`<UiExpandableSearch\n  v-model=&quot;query&quot;\n  placeholder=&quot;输入关键词...&quot;\n  @submit=&quot;onSearch&quot;\n/>`"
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
            <UiButton
              size="sm"
              variant="secondary"
              @click="navSearchSubmit = '已触发新建'"
              >新建</UiButton
            >
          </div>
        </div>
        <p v-if="navSearchSubmit || navSearchQuery" class="demo-result" role="status">
          {{ navSearchSubmit ? `已提交：${navSearchSubmit}` : `输入：${navSearchQuery}` }}
        </p>
      </div>
    </DemoCard>
    <DemoCard
      title="弹性下划线页签"
      names="UiTabs (elastic · edgeFade)"
      :code="`<UiTabs\n  v-model=&quot;tab&quot;\n  label=&quot;产品工作域&quot;\n  :items=&quot;items&quot;\n  :elastic=&quot;${elasticTabs}&quot;\n  :edge-fade=&quot;${fadeTabs}&quot;\n/>`"
    >
      <div class="form-stack">
        <div class="ui-actions">
          <UiSwitch v-model="elasticTabs" label="弹性指示器" />
          <UiSwitch v-model="fadeTabs" label="边缘渐隐" />
        </div>
        <UiTabs
          v-model="longTab"
          label="产品工作域"
          :elastic="elasticTabs"
          :edge-fade="fadeTabs"
          :items="[
            { value: 'core', label: '基础原语' },
            { value: 'maas', label: 'MaaS 网关' },
            { value: 'agent', label: '智能体编排' },
            { value: 'governance', label: '权限审计' },
            { value: 'billing', label: '计费对账' },
            { value: 'ops', label: '监控产线' },
            { value: 'media', label: '媒体收件箱' },
          ]"
        >
          <template #default="{ value }">
            <span class="muted small">{{ value }}</span>
          </template>
        </UiTabs>
      </div>
    </DemoCard>
    <DemoCard
      class="settings-demo-card"
      title="分页圆点与菜单变形"
      names="UiPaginationDots · .ui-menu-morph"
      :recommended-designs="['ios', 'glass', 'bento']"
      code='<UiPaginationDots v-model="step" :total="5" label="引导步骤" />'
    >
      <div class="ui-actions" style="justify-content: space-between; flex-wrap: wrap">
        <UiPaginationDots v-model="activeDot" :total="5" label="引导步骤" />
        <button
          type="button"
          class="ui-button"
          data-variant="secondary"
          :aria-pressed="menuMorphed"
          aria-label="切换汉堡菜单变形"
          @click="menuMorphed = !menuMorphed"
        >
          <span class="ui-menu-morph" :data-open="menuMorphed ? 'true' : undefined" aria-hidden="true">
            <i /><i /><i />
          </span>
          {{ menuMorphed ? "关闭" : "菜单" }}
        </button>
      </div>
    </DemoCard>
  </div>
</template>
