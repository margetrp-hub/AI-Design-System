<script setup lang="ts">
import { ref } from "vue";
import {
  UiTooltip,
  UiButton,
  UiPopover,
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
</script>

<template>
  <div class="demo-grid">
    <DemoCard
      title="贴近触发点"
      names="UiTooltip · UiPopover"
      :code="`<UiTooltip text=&quot;辅助说明&quot;><UiButton>帮助</UiButton></UiTooltip>\n<UiPopover label=&quot;快速设置&quot;>\n  <template #trigger><UiButton>设置</UiButton></template>\n  <UiSwitch v-model=&quot;enabled&quot; label=&quot;提醒&quot; />\n</UiPopover>`"
    >
      <div class="ui-actions">
        <UiTooltip text="键盘聚焦也能看到这条说明。">
          <UiButton>查看提示</UiButton>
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
      <p class="muted small">交互浮层可以聚焦、关闭并回到触发点。</p>
    </DemoCard>
    <DemoCard
      title="短编辑与草稿保护"
      names="UiDialog"
      :code="`<UiDialog v-model:open=&quot;open&quot; title=&quot;编辑空间&quot;\n  description=&quot;修改名称&quot; :prevent-close=&quot;dirty&quot;\n  @close-request=&quot;confirmDiscard&quot;>…</UiDialog>`"
    >
      <UiButton variant="primary" @click="openDemoDialog">编辑空间</UiButton>
      <p class="muted small">
        修改后按 Escape 或点遮罩，先处理草稿。取消与保存后焦点返回。
      </p>
      <p v-if="demoOverlayResult" class="demo-result" role="status">
        {{ demoOverlayResult }}
      </p>
    </DemoCard>
    <DemoCard
      title="保留上下文的侧面板"
      names="UiDrawer"
      :code="`<UiDrawer v-model:open=&quot;open&quot; title=&quot;空间详情&quot; description=&quot;当前记录&quot;>\n  <template #trigger><UiButton>查看详情</UiButton></template>\n  …\n</UiDrawer>`"
    >
      <UiDrawer
        v-model:open="drawerOpen"
        title="空间详情"
        description="侧面板使用同一套焦点、关闭和主题行为。"
      >
        <template #trigger>
          <UiButton>打开右侧面板 <PanelRight /></UiButton>
        </template>
        <div class="form-stack">
          <div class="profile-row">
            <UiAvatar name="林晓" /><strong>{{ demoName }}</strong>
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
      title="从底部展开"
      names="UiDrawer / bottom"
      :code="`<UiDrawer side=&quot;bottom&quot; v-model:open=&quot;open&quot;\n  title=&quot;显示选项&quot; description=&quot;移动端短设置&quot;>…</UiDrawer>`"
    >
      <UiDrawer
        v-model:open="sheetOpen"
        side="bottom"
        title="显示选项"
        description="底部面板适应屏幕与安全区域。"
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
