<script setup lang="ts">
import { ref } from "vue";
import {
  UiTooltip,
  UiButton,
  UiPopover,
  UiPopconfirm,
  UiSwitch,
  UiSelect,
  UiDrawer,
  UiAvatar,
  UiSeparator,
  UiProgress,
  UiRadioGroup,
} from "@ai-design-system/ui";
import { Settings2, PanelRight } from "@lucide/vue";
import DemoCard from "../DemoCard.vue";
import {
  demoName,
  demoBio,
  demoScope,
  demoEnabled,
  demoChoice,
  demoProgress,
  demoOverlayResult,
  demoOptions,
  openDemoDialog,
} from "./demo-state";

const drawerOpen = ref(false);
const sheetOpen = ref(false);
const popoverOpen = ref(false);
const popconfirmResult = ref("");
const tooltipTriggerCount = ref(0);
</script>

<template>
  <div class="demo-grid">
    <DemoCard
      title="提示与浮层"
      names="UiTooltip · UiPopover"
      :code="`<UiTooltip text=&quot;辅助说明&quot;><UiButton>帮助</UiButton></UiTooltip>\n<UiPopover label=&quot;快速设置&quot;>\n  <template #trigger><UiButton>设置</UiButton></template>\n  <UiSwitch v-model=&quot;enabled&quot; label=&quot;提醒&quot; />\n</UiPopover>`"
    >
      <div class="ui-actions">
        <UiTooltip text="键盘聚焦也能看到提示">
          <UiButton @click="tooltipTriggerCount++">查看提示</UiButton>
        </UiTooltip>
        <UiPopover v-model:open="popoverOpen" label="快速设置">
          <template #trigger>
            <UiButton><Settings2 />快速设置</UiButton>
          </template>
          <div class="form-stack">
            <strong>空间显示</strong>
            <UiSwitch v-model="demoEnabled" label="显示活动提醒" />
            <UiSelect
              v-model="demoScope"
              label="访问范围"
              :options="[
                { value: 'private', label: '仅成员' },
                { value: 'public', label: '公开可见' },
              ]"
            />
            <UiButton @click="popoverOpen = false">完成设置</UiButton>
          </div>
        </UiPopover>
      </div>
      <p v-if="tooltipTriggerCount" class="demo-result" role="status">
        已触发 {{ tooltipTriggerCount }} 次
      </p>
    </DemoCard>
    <DemoCard
      title="就近气泡确认"
      names="UiPopconfirm"
      :code="`<UiPopconfirm title=&quot;移除成员访客权限？&quot;\n  confirm-label=&quot;移除权限&quot;\n  @confirm=&quot;removeMember&quot;>\n  <template #trigger><UiButton variant=&quot;danger&quot;>移除协作者</UiButton></template>\n</UiPopconfirm>`"
    >
      <div class="ui-actions">
        <UiPopconfirm
          title="移除成员访客权限？"
          confirm-label="移除权限"
          @confirm="popconfirmResult = '已就近确认移除协作者权限。'"
          @cancel="popconfirmResult = '已取消移除。'"
        >
          <template #trigger>
            <UiButton variant="danger">移除协作者</UiButton>
          </template>
        </UiPopconfirm>
      </div>
      <p v-if="popconfirmResult" class="demo-result" role="status">
        {{ popconfirmResult }}
      </p>
    </DemoCard>
    <DemoCard
      title="模态框与草稿保护"
      names="UiDialog"
      :code="`<UiDialog v-model:open=&quot;open&quot; title=&quot;编辑空间&quot;\n  :prevent-close=&quot;dirty&quot;\n  @close-request=&quot;confirmDiscard&quot;>…</UiDialog>`"
    >
      <div class="form-stack">
        <UiButton variant="primary" @click="openDemoDialog">编辑空间</UiButton>
        <p v-if="demoOverlayResult" class="demo-result" role="status">
          {{ demoOverlayResult }}
        </p>
      </div>
    </DemoCard>
    <DemoCard
      title="右侧抽屉"
      names="UiDrawer"
      :code="`<UiDrawer v-model:open=&quot;open&quot; title=&quot;空间详情&quot;>\n  <template #trigger><UiButton>查看详情</UiButton></template>\n  …\n</UiDrawer>`"
    >
      <UiDrawer
        v-model:open="drawerOpen"
        title="空间详情"
      >
        <template #trigger>
          <UiButton>打开右侧面板 <PanelRight /></UiButton>
        </template>
        <div class="form-stack">
          <div class="profile-row">
            <UiAvatar name="OHLAO" fallback="OHLAO" /><strong>{{ demoName }}</strong>
          </div>
          <UiSeparator />
          <p>{{ demoBio }}</p>
          <UiProgress label="演示用量" :value="demoProgress" />
        </div>
        <template #footer>
          <UiButton @click="drawerOpen = false">关闭详情</UiButton>
        </template>
      </UiDrawer>
    </DemoCard>
    <DemoCard
      class="settings-demo-card"
      title="底部面板"
      names="UiDrawer / bottom"
      :code="`<UiDrawer side=&quot;bottom&quot; v-model:open=&quot;open&quot; title=&quot;显示选项&quot;>…</UiDrawer>`"
    >
      <UiDrawer
        v-model:open="sheetOpen"
        side="bottom"
        title="显示选项"
      >
        <template #trigger>
          <UiButton>打开底部面板</UiButton>
        </template>
        <UiRadioGroup
          v-model="demoChoice"
          label="空间类型"
          :options="demoOptions"
        />
        <template #footer>
          <UiButton variant="primary" @click="sheetOpen = false">
            完成选择
          </UiButton>
        </template>
      </UiDrawer>
    </DemoCard>
  </div>
</template>
