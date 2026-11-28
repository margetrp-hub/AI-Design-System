<script setup lang="ts">
import { onMounted, ref } from "vue";
import {
  UiTheme,
  UiInput,
  UiTextarea,
  UiButton,
  UiDialog,
  UiAuthLayout,
  UiBackdrop,
  UiAuthCharacters,
  UiCommandDock,
  UiDataTable,
  UiSettingsSection,
  UiMotionSurface,
  UiTextScramble,
  UiNumberInput,
  UiMetadataList,
  UiRadioGroup,
} from "@ai-design-system/ui";
import { defaults, readSettings, saveSettings } from "../shared/settings";
const key = "ai-design-system-integration-vue-v1",
  seats = ref<number | undefined>(3),
  plan = ref("team"),
  draft = ref({ ...defaults }),
  status = ref("idle"),
  message = ref(""),
  dark = ref(false),
  dialog = ref(false),
  focus = ref(false),
  layout = ref<"split" | "centered">("split"),
  field = ref(false),
  progress = ref(0),
  view = ref("profile");
function load() {
  try {
    draft.value = readSettings(key);
    status.value = "idle";
    message.value = "";
  } catch (error) {
    status.value = "read-error";
    message.value =
      "无法读取本机设置，当前输入已保留。" + (error as Error).message;
  }
}
async function save() {
  if (status.value === "saving") return;
  status.value = "saving";
  try {
    const receipt = await saveSettings(key, draft.value);
    status.value = "saved";
    message.value = "已保存到本机：" + receipt.name;
  } catch (error) {
    status.value = "error";
    message.value = "保存失败，草稿已保留。" + (error as Error).message;
  }
}
onMounted(load);
</script>
<template>
  <UiTheme
    skin="console"
    design="geist"
    palette="cobalt"
    :mode="dark ? 'dark' : 'light'"
    class="integration-page"
    ><header class="integration-header">
      <h1>Vue · 真实包接入</h1>
      <UiButton @click="dark = !dark">{{
        dark ? "切换浅色" : "切换深色"
      }}</UiButton>
    </header>
    <div class="integration-actions">
      <label
        >入口布局
        <select v-model="layout">
          <option value="split">左右分屏</option>
          <option value="centered">中央浮层</option>
        </select></label
      >
      <label><input v-model="field" type="checkbox" />五形态粒子背景</label>
      <label v-if="field"
        >形态进度
        <input
          v-model.number="progress"
          type="range"
          min="0"
          max="1"
          step=".25"
      /></label>
    </div>
    <UiAuthLayout label="Vue 设置示例" :pattern="layout"
      ><template #visual
        ><UiBackdrop
          :kind="
            field ? 'particle-field' : layout === 'centered' ? 'grid' : 'rays'
          "
          :color="field ? '#ffffff' : '#579eff'"
          :progress="progress"
        /><strong v-if="layout === 'split'">AI Design System / VUE</strong
        ><UiAuthCharacters
          v-if="layout === 'split'"
          :mode="focus ? 'typing' : 'idle'"
        />
        <h2 v-if="layout === 'split'" class="integration-visual-title">
          让组件回应你，<br />也记住你的输入。
        </h2></template
      ><UiCommandDock
        v-model="view"
        :items="[
          { id: 'profile', label: '资料', symbol: '◇' },
          { id: 'about', label: '说明', symbol: '◎' },
        ]"
      />
      <form
        v-show="view === 'profile'"
        class="integration-stack"
        @submit.prevent="save"
      >
        <UiInput
          v-model="draft.name"
          label="工作室名称"
          required
          @focus="focus = true"
          @blur="focus = false"
        /><UiTextarea v-model="draft.note" label="介绍" :rows="3" />
        <div class="integration-actions">
          <UiButton
            type="submit"
            variant="primary"
            :disabled="status === 'saving'"
            :loading="status === 'saving'"
            >{{
              status === "saving" ? "保存中" : "保存到本机"
            }}</UiButton><UiButton type="button" @click="dialog = true"
            >查看预览</UiButton
          >
        </div>
      </form>
      <p v-show="view === 'about'" class="integration-muted">
        此示例导入构建后的 @ai-design-system/ui。切换导航保留草稿；保存写入独立
        localStorage 键，刷新后恢复。
      </p>
      <div
        v-if="message"
        class="integration-message"
        :data-error="status === 'error' || status === 'read-error'"
        role="status"
      >
        {{ message }}
        <div class="integration-actions">
          <UiButton v-if="status === 'error'" @click="save">重试保存</UiButton
          ><UiButton v-if="status === 'read-error'" @click="load"
            >重试读取</UiButton
          >
        </div>
      </div>
      <UiDialog
        v-model:open="dialog"
        title="工作室预览"
        description="查看当前草稿，关闭后继续编辑。"
        ><strong>{{ draft.name }}</strong>
        <p>{{ draft.note }}</p>
        <template #footer
          ><UiButton @click="dialog = false">继续编辑</UiButton></template
        ></UiDialog
      ><template #footer
        >本地演示 · 保存结果来自实际写入回执</template
      ></UiAuthLayout
    ></UiTheme
  >
  <UiTheme skin="console" design="astryx" palette="neutral-black" mode="light" class="integration-extra">
    <UiRadioGroup v-model="plan" label="接入方案" variant="cards" :options="[{ value: 'personal', label: '个人' }, { value: 'team', label: '团队' }]" />
    <UiNumberInput v-model="seats" label="接入席位" :min="1" :max="10" unit="人" />
    <UiMetadataList label="接入摘要" :items="[{ id: 'seats', label: '席位', value: seats }, { id: 'fee', label: '服务费', value: 0 }]" />
    <UiSettingsSection title="复用设置分组"><UiInput v-model="draft.name" label="分组内名称" /></UiSettingsSection>
    <UiMotionSurface effect="tilt"><UiTextScramble text="REUSABLE BY DESIGN" /></UiMotionSurface>
    <UiDataTable
      caption="节点配置"
      row-key="id"
      :columns="[{ key: 'name', label: '节点', sortable: true }, { key: 'status', label: '状态' }]"
      :rows="[{ id: 'sh', name: '上海节点', status: '可用' }, { id: 'sg', name: '新加坡节点', status: '待核对' }]"
    />
  </UiTheme>
</template>
