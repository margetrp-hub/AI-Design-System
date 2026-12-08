<script setup lang="ts">
import { ref } from "vue";
import {
  UiPanel,
  UiInput,
  UiCombobox,
  UiSelect,
  UiSwitch,
  UiCheckbox,
  UiSlider,
  UiSeparator,
  UiButton,
  UiDropdownMenu,
  UiBadge,
  UiProgress,
  UiTabs,
  UiTable,
  useToast,
} from "@ai-design-system/ui";
import { ArrowRight, ArrowUpRight, MoreHorizontal } from "@lucide/vue";
import { catalogCounts } from "../catalog-meta";
import CatalogSearchPanel from "./CatalogSearchPanel.vue";
import {
  demoName,
  demoScope,
  demoEnabled,
  demoFieldError,
  demoSavedMessage,
  demoProgress,
  demoOptions,
  demoMenus,
  saveDemoSettings,
} from "./demo-state";

const emit = defineEmits<{
  navigate: [target: string | { view: string; component?: string }];
}>();
const toast = useToast();
const selection = ref("team");
const segment = ref("month");
const holdResult = ref("");
const deLang = ref(false);
const autoSync = ref(true);
const matrixThreshold = ref([68]);
const vueCount = catalogCounts.vue;

const matrixRows = [
  { module: "Button / Switch", spec: "胶囊 · 阻尼", state: "已对齐", ratio: "98%" },
  { module: "Input / Select", spec: "描边 · 聚焦环", state: "实时同步", ratio: "100%" },
  { module: "Tabs / Table", spec: "等宽 · 吸顶", state: "零溢出", ratio: "96%" },
];
</script>

<template>
  <h2 class="ui-sr-only">核心交互总览</h2>
  <div class="overview-grid">
    <UiPanel
      title="交互控件预览"
      description="输入、选择、滑块与开关随主题令牌实时联动。"
    >
      <div class="form-stack">
        <UiInput v-model="demoName" label="工作空间名称" :error="demoFieldError" />
        <div class="two-fields">
          <UiCombobox
            v-model="selection"
            label="空间类型"
            :options="demoOptions"
          />
          <UiSelect
            v-model="demoScope"
            label="访问范围"
            :options="[
              { value: 'private', label: '仅成员' },
              { value: 'public', label: '公开可见' },
            ]"
          />
        </div>
        <UiSlider
          v-model="matrixThreshold"
          label="采样精度阈值"
          :min="0"
          :max="100"
          unit="%"
        />
        <div class="overview-toggle-row">
          <UiSwitch v-model="demoEnabled" label="启用活动提醒" />
          <UiCheckbox v-model="autoSync" label="同步主题令牌" />
        </div>
        <UiSeparator />
        <div class="ui-actions">
          <UiButton variant="primary" @click="saveDemoSettings">
            保存设置 <ArrowRight />
          </UiButton>
          <UiButton variant="secondary" @click="emit('navigate', 'forms')">查看表单</UiButton>
          <UiButton variant="ghost" @click="emit('navigate', 'compose')">组合器</UiButton>
        </div>
        <p v-if="demoSavedMessage" class="demo-result" role="status">
          {{ demoSavedMessage }}
        </p>
      </div>
    </UiPanel>
    <UiPanel
      title="组件与数据联动"
      description="指标、徽标、页签与数据表统一响应主题切换。"
    >
      <div class="metric-row" style="margin-top: 0">
        <span class="metric-number">{{ vueCount }}<span>个组件</span></span>
        <div class="overview-badges">
          <UiBadge>Vue · React 同步</UiBadge>
          <UiBadge>AA 对比度</UiBadge>
        </div>
      </div>
      <UiTabs
        v-model="segment"
        label="用量时段"
        variant="segment"
        :items="[
          { value: 'week', label: '本周' },
          { value: 'month', label: '本月' },
          { value: 'year', label: '本年' },
        ]"
      >
        <template #default="{ value }">
          <div class="overview-mini-flat">
            <div class="overview-mini-card-head">
              <span class="muted small">
                {{ value === "week" ? "本周" : value === "month" ? "本月" : "本年" }}令牌采纳率
              </span>
              <div class="ui-actions">
                <UiButton
                  size="sm"
                  variant="ghost"
                  @click="
                    toast.notify({
                      title: '主题状态已同步',
                      description: '当前令牌已应用至浮层与卡片。',
                      tone: 'success',
                    })
                  "
                >
                  触发通知
                </UiButton>
                <UiButton size="sm" variant="ghost" @click="emit('navigate', 'overlays')">
                  弹层 <ArrowUpRight />
                </UiButton>
              </div>
            </div>
            <UiProgress label="令牌覆盖率" :value="value === 'week' ? 48 : value === 'month' ? demoProgress : 88" />
          </div>
        </template>
      </UiTabs>
      <UiSeparator />
      <UiTable caption="主题控件状态矩阵" class="overview-mini-table">
        <template #head>
          <tr>
            <th scope="col">控件簇</th>
            <th scope="col">造型特征</th>
            <th scope="col">状态</th>
            <th scope="col">覆盖率</th>
          </tr>
        </template>
        <tr v-for="row in matrixRows" :key="row.module">
          <td><strong>{{ row.module }}</strong></td>
          <td class="muted">{{ row.spec }}</td>
          <td><UiBadge>{{ row.state }}</UiBadge></td>
          <td class="overview-num-cell">{{ row.ratio }}</td>
        </tr>
      </UiTable>
    </UiPanel>
    <UiPanel
      style="grid-column: 1 / -1"
      title="同心圆角与交互细节"
      description="统一 32px 图标档位、自动内圆角推导（--ui-inner-radius）与长按防误触。"
    >
      <div class="two-fields" style="align-items: start; gap: 22px">
        <div class="ui-media-list">
          <div class="ui-media-row">
            <span class="ui-color-icon" data-size="lg">
              <ArrowRight />
            </span>
            <div class="ui-media-copy">
              <strong>共享组件与同心圆角</strong>
              <small>内圆角由外圆角减去内边距自动计算，行内图标始终对齐首行文字中线。</small>
            </div>
          </div>
          <div class="ui-media-row">
            <span class="ui-color-icon" data-size="lg">
              <MoreHorizontal />
            </span>
            <div class="ui-media-copy">
              <strong>多语言扩展与长按确认</strong>
              <small>按钮支持自适应折行不裁切；高危操作支持按住 1200ms 才触发提交。</small>
            </div>
          </div>
        </div>
        <div class="form-stack">
          <div class="ui-actions">
            <UiButton
              variant="secondary"
              size="sm"
              @click="deLang = !deLang"
            >
              {{ deLang ? "切换中文标签" : "测试长译文" }}
            </UiButton>
            <UiButton
              variant="danger"
              :hold-duration="1200"
              @hold-confirm="holdResult = '已完成长按确认重置。'"
            >
              按住 1.2 秒清空草稿
            </UiButton>
          </div>
          <div class="ui-actions">
            <UiButton
              variant="primary"
              @click="holdResult = deLang ? 'Herunterladen und lokale Einstellungen synchronisieren' : '已同步当前设计变量'"
            >
              {{ deLang ? "Herunterladen und Design-Tokens synchronisieren" : "邀请成员协同" }}
            </UiButton>
          </div>
          <p v-if="holdResult" class="demo-result" role="status">
            {{ holdResult }}
          </p>
        </div>
      </div>
    </UiPanel>
    <CatalogSearchPanel @navigate="emit('navigate', $event)" />
  </div>
</template>
