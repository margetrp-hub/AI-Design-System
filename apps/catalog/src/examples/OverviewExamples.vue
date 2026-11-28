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
import manifest from "../../../../registry/manifest.json";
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
const vueCount = manifest.items.filter(
  (item) => item.framework === "vue" && item.kind === "component",
).length;
</script>

<template>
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
        <UiAvatar name="林晓" size="lg" color="violet" />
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
  </div>
</template>
