<script setup lang="ts">
import { ref } from "vue";
import {
  UiPanel,
  UiInput,
  UiCombobox,
  UiSelect,
  UiSwitch,
  UiSeparator,
  UiButton,
  UiAvatar,
  UiDropdownMenu,
  UiBadge,
  UiProgress,
  UiTabs,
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

const emit = defineEmits<{ navigate: [view: string] }>();
const toast = useToast();
const selection = ref("team");
const segment = ref("month");
const holdResult = ref("");
const deLang = ref(false);
const vueCount = catalogCounts.vue;
</script>

<template>
  <h2 class="ui-sr-only">核心交互总览</h2>
  <div class="overview-grid">
    <UiPanel
      color="blue"
      title="每个细节，都能带走"
      description="表单、导航和反馈，来自同一个组件包。"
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
        <UiSwitch v-model="demoEnabled" label="启用活动提醒" />
        <UiSeparator />
        <div class="ui-actions">
          <UiButton variant="primary" @click="saveDemoSettings">
            保存设置 <ArrowRight />
          </UiButton>
          <UiButton @click="emit('navigate', 'forms')">查看表单组件</UiButton>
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
          <strong>设计工作空间</strong>
          <p class="muted small">让界面跟随任务，而不是模板。</p>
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
        <div>
          <UiBadge tone="success">Vue 导出</UiBadge>
          <p class="muted small">包含主题与通知提供器</p>
        </div>
      </div>
      <UiProgress label="演示用量" :value="demoProgress" color="blue" />
      <UiSeparator />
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
          <p class="muted small">
            {{ value === "week" ? "本周" : value === "month" ? "本月" : "本年" }}视图 · 组件交互示例
          </p>
        </template>
      </UiTabs>
      <div class="ui-actions">
        <UiButton
          @click="
            toast.notify({
              title: '通知示例',
              description: '重要结果仍应保留在页面中。',
              tone: 'success',
            })
          "
        >
          显示通知
        </UiButton>
        <UiButton variant="ghost" @click="emit('navigate', 'overlays')">
          试试弹层 <ArrowUpRight />
        </UiButton>
      </div>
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
