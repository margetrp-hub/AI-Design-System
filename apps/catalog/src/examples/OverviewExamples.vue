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
  UiAvatar,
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
  { module: "Button / Switch", spec: "胶囊 / 阻尼", state: "已对齐", tone: "success" as const, ratio: "98%" },
  { module: "Input / Select", spec: "填充 / 描边", state: "实时跟随", tone: "accent" as const, ratio: "100%" },
  { module: "Tabs / Table", spec: "等宽 / 吸顶", state: "零溢出", tone: "warning" as const, ratio: "96%" },
];
</script>

<template>
  <h2 class="ui-sr-only">核心交互总览</h2>
  <div class="overview-grid">
    <UiPanel
      color="blue"
      title="交互控件变脸矩阵"
      description="Button、Input、Select、Switch、Checkbox 与 Slider 实时联动当前主题。"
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
          <UiButton variant="ghost" @click="emit('navigate', 'compose')">设计组合器</UiButton>
        </div>
        <p v-if="demoSavedMessage" class="demo-result" role="status">
          {{ demoSavedMessage }}
        </p>
      </div>
    </UiPanel>
    <UiPanel color="violet">
      <div class="profile-row">
        <UiAvatar name="OHLAO" fallback="OHLAO" size="lg" color="violet" />
        <div>
          <strong>全景主题剧场</strong>
          <p class="muted small">卡片、徽标、页签与迷你数据表同屏换血。</p>
        </div>
        <UiDropdownMenu
          :items="demoMenus"
          label="空间操作"
          @select="toast.notify({ title: '已选择：' + $event })"
        >
          <UiButton variant="ghost" aria-label="空间操作">
            <MoreHorizontal />
          </UiButton>
        </UiDropdownMenu>
      </div>
      <div class="metric-row">
        <span class="metric-number">{{ vueCount }}<span>个</span></span>
        <div class="overview-badges">
          <UiBadge tone="accent">7 维主题</UiBadge>
          <UiBadge tone="success">双端同步</UiBadge>
          <UiBadge tone="warning">对比度校核</UiBadge>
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
          <div class="ui-concentric">
            <div class="ui-panel-inset overview-mini-card">
              <div class="overview-mini-card-head">
                <span class="muted small">
                  {{ value === "week" ? "本周" : value === "month" ? "本月" : "本年" }}主题采纳与令牌覆盖
                </span>
                <div class="ui-actions">
                  <UiButton
                    size="sm"
                    variant="secondary"
                    @click="
                      toast.notify({
                        title: '通知示例',
                        description: '主题变量已同步至浮层与卡片。',
                        tone: 'success',
                      })
                    "
                  >
                    通知示例
                  </UiButton>
                  <UiButton size="sm" variant="ghost" @click="emit('navigate', 'overlays')">
                    弹层 <ArrowUpRight />
                  </UiButton>
                </div>
              </div>
              <UiProgress label="演示用量" :value="value === 'week' ? 48 : value === 'month' ? demoProgress : 88" color="blue" />
            </div>
          </div>
        </template>
      </UiTabs>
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
          <td><UiBadge :tone="row.tone">{{ row.state }}</UiBadge></td>
          <td class="overview-num-cell">{{ row.ratio }}</td>
        </tr>
      </UiTable>
    </UiPanel>
    <UiPanel
      style="grid-column: 1 / -1"
      title="结构几何与交互韧性"
      description="统一 32px 图标档位、同心圆角、首行垂直居中与长按/多语言自适应"
    >
      <div class="two-fields" style="align-items: start; gap: 18px">
        <div class="ui-concentric">
          <div class="ui-panel-inset">
            <div class="ui-media-list">
              <div class="ui-media-row">
                <span class="ui-color-icon" data-color="blue" data-size="lg">
                  <ArrowRight />
                </span>
                <div class="ui-media-copy">
                  <strong>共享组件与同心圆角</strong>
                  <small>内圆角由外圆角减去容器内边距自动推导（--ui-inner-radius），行内图标始终对齐首行文字中心。</small>
                </div>
              </div>
              <div class="ui-media-row">
                <span class="ui-color-icon" data-color="teal" data-size="lg">
                  <MoreHorizontal />
                </span>
                <div class="ui-media-copy">
                  <strong>多语言与长按防误触</strong>
                  <small>长译文按钮启用 block 自适应增高不裁切；高危清理动作支持按满 1200ms 才触发确认。</small>
                </div>
              </div>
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
              {{ deLang ? "切换中文标签" : "切换德语长译文" }}
            </UiButton>
            <UiButton
              variant="danger"
              :hold-duration="1200"
              @hold-confirm="holdResult = '已完成长按确认重置。'"
            >
              按住 1.2 秒清空草稿
            </UiButton>
          </div>
          <UiButton
            variant="primary"
            block
            @click="holdResult = deLang ? 'Herunterladen und lokale Einstellungen synchronisieren' : '同步当前设计变量'"
          >
            {{ deLang ? "Herunterladen und lokale Design-Tokens sofort synchronisieren" : "邀请团队成员协同" }}
          </UiButton>
          <p v-if="holdResult" class="demo-result" role="status">
            {{ holdResult }}
          </p>
        </div>
      </div>
    </UiPanel>
    <CatalogSearchPanel @navigate="emit('navigate', $event)" />
  </div>
</template>
