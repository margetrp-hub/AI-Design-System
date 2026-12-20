<script setup lang="ts">
import { computed, ref } from "vue";
import {
  colorRecipes,
  type ColorRecipe,
  type CategoryColor,
} from "@ai-design-system/tokens";
import {
  UiPanel,
  UiBadge,
  UiAvatar,
  UiProgress,
  UiSelect,
  UiSwitch,
  UiButton,
  UiPopover,
} from "@ai-design-system/ui";
import {
  FolderOpen,
  LayoutTemplate,
  Palette,
  BookOpen,
  ArrowUpRight,
  Check,
} from "@lucide/vue";
import DemoCard from "./DemoCard.vue";

const recipe = ref<ColorRecipe>("workbench");
const colorful = ref(true);
const colors = computed(() => colorRecipes[recipe.value].colors);
const color = (index: number) =>
  colorful.value ? colors.value[index] : undefined;
const names: Record<CategoryColor, string> = {
  blue: "湖蓝",
  violet: "鸢尾紫",
  teal: "青绿",
  amber: "琥珀",
  rose: "玫瑰",
  lime: "柠绿",
};
const tasks = [
  {
    id: "forms",
    name: "表单与流程",
    icon: LayoutTemplate,
    progress: 72,
    owner: "OHLAO",
  },
  {
    id: "styles",
    name: "主题与色彩",
    icon: Palette,
    progress: 48,
    owner: "陈雨",
  },
  {
    id: "docs",
    name: "接入指南",
    icon: BookOpen,
    progress: 90,
    owner: "周宁",
  },
];
const code = computed(
  () =>
    `import { colorRecipes } from '@ai-design-system/tokens'\nconst projectColor = colorRecipes.${recipe.value}.colors[0]\n\n<UiPanel :color="projectColor" title="项目">\n  <UiAvatar name="OHLAO" fallback="OHLAO" :color="projectColor" />\n  <UiBadge :color="projectColor">项目分类</UiBadge>\n  <UiProgress :color="projectColor" label="进度" :value="72" />\n  <UiBadge tone="success">已保存</UiBadge>\n</UiPanel>`,
);
</script>
<template>
  <section class="color-examples" aria-label="组件配色实验室">
    <div class="color-lab-controls">
      <UiSelect
        v-model="recipe"
        label="组件配色组合"
        :options="
          Object.entries(colorRecipes).map(([value, item]) => ({
            value,
            label: item.label,
          }))
        "
      />
      <UiSwitch v-model="colorful" label="启用组件配色" />
    </div>
    <DemoCard
      title="分类身份色与语义状态分离"
      names="UiPanel · UiBadge · UiAvatar · UiProgress"
      :code="code"
    >
      <div class="color-project-heading">
        <div class="profile-row">
          <span
            class="ui-color-icon"
            :data-ui-color="color(0)"
            aria-hidden="true"
            ><FolderOpen
          /></span>
          <strong>春日工作空间</strong>
        </div>
        <UiPopover label="组件配色说明"
          ><template #trigger
            ><UiButton>查看配色 <ArrowUpRight /></UiButton
          ></template>
          <div class="form-stack">
            <strong>分类色与状态色独立</strong>
            <div class="ui-actions">
              <UiBadge v-for="hue in colors" :key="hue" :color="hue">{{
                names[hue]
              }}</UiBadge>
            </div>
            <UiBadge tone="success">已保存</UiBadge>
          </div></UiPopover
        >
      </div>
      <div class="color-project-grid">
        <UiPanel
          v-for="(task, index) in tasks"
          :key="task.id"
          :color="color(index)"
          :title="task.name"
        >
          <div class="form-stack">
            <div class="color-project-meta">
              <span
                class="ui-color-icon"
                :data-ui-color="color(index)"
                aria-hidden="true"
                ><component :is="task.icon" /></span
              ><UiBadge :color="color(index)">项目 {{ index + 1 }}</UiBadge>
            </div>
            <UiProgress
              :label="task.name + '进度'"
              :value="task.progress"
              :color="color(index)"
            />
            <div class="color-project-meta">
              <div class="profile-row">
                <UiAvatar
                  :name="task.owner"
                  :color="color(index)"
                  size="sm"
                /><span>{{ task.owner }}</span>
              </div>
              <UiBadge :tone="index === 1 ? 'info' : 'success'"
                ><Check v-if="index !== 1" :size="12" aria-hidden="true" />{{
                  index === 1 ? "处理中" : "已同步"
                }}</UiBadge
              >
            </div>
          </div>
        </UiPanel>
      </div>
    </DemoCard>
    <div class="color-role-grid">
      <UiPanel title="品牌操作">
        <div class="ui-actions">
          <UiButton variant="primary">主操作</UiButton>
          <UiButton>次操作</UiButton>
        </div>
      </UiPanel>
      <UiPanel title="分类身份">
        <div class="ui-actions">
          <UiBadge v-for="(name, hue) in names" :key="hue" :color="hue">{{
            name
          }}</UiBadge>
        </div>
      </UiPanel>
      <UiPanel title="结果语义">
        <div class="ui-actions">
          <UiBadge tone="success">✓ 已完成</UiBadge>
          <UiBadge tone="info">处理中</UiBadge>
          <UiBadge tone="warning">! 待处理</UiBadge>
          <UiBadge tone="danger">× 未成功</UiBadge>
        </div>
      </UiPanel>
    </div>
  </section>
</template>
