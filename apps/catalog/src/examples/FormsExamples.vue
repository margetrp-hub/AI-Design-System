<script setup lang="ts">
import { computed, ref } from "vue";
import {
  UiNumberInput,
  UiInput,
  UiTextarea,
  UiField,
  UiButton,
  UiSwitch,
  UiAlert,
  UiSeparator,
  UiCopyButton,
  UiSelect,
  UiCheckbox,
  UiRadioGroup,
  UiTabs,
  useToast,
} from "@ai-design-system/ui";
import { Plus } from "@lucide/vue";
import DemoCard from "../DemoCard.vue";
import ChoiceExamples from "../ChoiceExamples.vue";
const tab = defineModel<"all" | "inputs" | "choices" | "advanced">("tab", {
  default: "all",
});
import {
  demoName,
  demoBio,
  demoChoice,
  demoEnabled,
  demoScope,
  demoFieldError,
  demoSavedMessage,
  demoFailNext,
  demoOptions,
  saveDemoSettings,
  openDemoDialog,
} from "./demo-state";

const toast = useToast();
const buttonLocale = ref("de");
const compactActions = ref(false);
const actionFeedback = ref("");
const agreed = ref<boolean | "indeterminate">(true);
const duration = ref<number | undefined>(1.5);

const buttonTranslations: Record<string, { cancel: string; action: string }> = {
  zh: { cancel: "取消", action: "下载全部文件" },
  en: { cancel: "Cancel", action: "Download all files" },
  de: { cancel: "Abbrechen", action: "Alle Dateien herunterladen" },
};
const buttonLabels = computed(() => buttonTranslations[buttonLocale.value]);

const choiceCode = `<script setup lang="ts">
import { ref } from "vue";
import { UiNumberInput, UiRadioGroup, UiMetadataList } from "@ai-design-system/ui";
const seats = ref<number | undefined>(6), plan = ref("team"), period = ref("month");
const plans = [{ value: "personal", label: "个人", description: "独立创作" }, { value: "team", label: "团队", description: "共享资源" }];
<\/script>
<template>
  <UiRadioGroup v-model="plan" label="方案" :options="plans" variant="cards" />
  <UiRadioGroup v-model="period" label="周期" :options="[{ value: 'month', label: '按月' }, { value: 'year', label: '按年' }]" variant="segment" />
  <UiNumberInput v-model="seats" label="成员席位" :min="1" :max="50" unit="人" :error="seats === undefined ? '请填写席位' : undefined" />
  <UiMetadataList label="配置摘要" :items="[{ id: 'seats', label: '席位', value: seats }, { id: 'fee', label: '服务费', value: 0 }]" />
</template>`;
</script>

<template>
  <div class="catalog-subtabs">
    <UiTabs
      v-model="tab"
      label="表单分组筛选"
      variant="segment"
      :items="[
        { value: 'all', label: '全部 (10)' },
        { value: 'inputs', label: '输入与校验' },
        { value: 'choices', label: '选择与动作' },
        { value: 'advanced', label: '滑块与上传' },
      ]"
    />
  </div>
  <div v-if="tab !== 'advanced'" class="demo-grid">
    <DemoCard
      v-if="tab === 'all' || tab === 'inputs'"
      class="settings-demo-card"
      title="数量与方案选择"
      names="UiNumberInput · UiRadioGroup · UiMetadataList"
      :code="choiceCode"
    >
      <ChoiceExamples />
    </DemoCard>
    <DemoCard
      v-if="tab === 'all' || tab === 'inputs'"
      title="数值输入的状态"
      names="UiNumberInput"
      code='<UiNumberInput v-model="hours" label="预计时长" :min="0" :max="4" :step="0.25" locale="de-DE" unit="小时" />'
    >
      <div class="form-stack">
        <UiNumberInput
          v-model="duration"
          label="预计时长"
          :min="0"
          :max="4"
          :step="0.25"
          locale="de-DE"
          unit="小时"
          hint="德语小数格式；每步 0.25，范围 0–4"
        />
        <UiNumberInput
          :model-value="12"
          label="已分配席位"
          unit="人"
          readonly
          hint="只读；可聚焦并复制"
        />
        <UiNumberInput
          :model-value="0"
          label="追加席位"
          unit="人"
          disabled
          hint="当前方案不可追加"
        />
      </div>
    </DemoCard>
    <DemoCard
      v-if="tab === 'all' || tab === 'inputs'"
      title="输入与表单"
      names="UiInput · UiTextarea · UiField"
      :code="`<UiInput v-model=&quot;name&quot; label=&quot;名称&quot; :error=&quot;error&quot; />\n<UiTextarea v-model=&quot;description&quot; label=&quot;说明&quot; />\n<UiField label=&quot;日期&quot; v-slot=&quot;field&quot;>\n  <input :id=&quot;field.id&quot; type=&quot;date&quot; class=&quot;ui-input&quot; />\n</UiField>`"
    >
      <form class="form-stack" @submit.prevent="saveDemoSettings">
        <UiInput
          v-model="demoName"
          label="空间名称"
          :error="demoFieldError"
          hint="清空后保存，可查看校验状态。"
        />
        <UiTextarea
          v-model="demoBio"
          label="说明"
          hint="输入不会因保存失败而丢失。"
        />
        <UiField label="开始日期" v-slot="field">
          <input
            :id="field.id"
            class="ui-input"
            type="date"
            :aria-describedby="field.describedby"
          />
        </UiField>
        <UiButton type="submit" variant="primary">保存表单</UiButton>
        <UiSwitch v-model="demoFailNext" label="模拟下次保存失败" />
        <UiAlert
          v-if="demoSavedMessage"
          :title="demoSavedMessage"
          :tone="demoSavedMessage.includes('失败') ? 'danger' : 'success'"
          live
        />
      </form>
    </DemoCard>
    <DemoCard
      v-if="tab === 'all' || tab === 'inputs'"
      title="勾选与偏好"
      names="UiCheckbox · UiSwitch"
      :code="`<UiCheckbox v-model=&quot;checked&quot; label=&quot;共享组件&quot; />\n<UiSwitch v-model=&quot;enabled&quot; label=&quot;活动提醒&quot; />`"
    >
      <div class="form-stack">
        <UiCheckbox v-model="agreed" label="允许团队成员复用组件" />
        <UiCheckbox model-value="indeterminate" label="部分成员已选择" />
        <UiCheckbox :model-value="false" label="由管理员管理" disabled />
        <UiSeparator />
        <UiSwitch v-model="demoEnabled" label="接收活动提醒" />
        <span class="muted small">
          当前：{{ demoEnabled ? "开启" : "关闭" }} ·
          {{ agreed ? "已勾选" : "未勾选" }}
        </span>
      </div>
    </DemoCard>
    <DemoCard
      v-if="tab === 'all' || tab === 'choices'"
      title="明确选择一个值"
      names="UiRadioGroup · UiSelect"
      :code="`<UiRadioGroup v-model=&quot;type&quot; label=&quot;空间类型&quot; :options=&quot;options&quot; />\n<UiSelect v-model=&quot;scope&quot; label=&quot;访问范围&quot; :options=&quot;scopes&quot; />`"
    >
      <div class="form-stack">
        <UiRadioGroup
          v-model="demoChoice"
          label="空间类型"
          :options="demoOptions"
        />
        <UiSeparator />
        <UiSelect
          v-model="demoScope"
          label="访问范围"
          :options="[
            { value: 'private', label: '仅成员' },
            { value: 'public', label: '公开可见' },
          ]"
        />
      </div>
    </DemoCard>
    <DemoCard
      v-if="tab === 'all' || tab === 'choices'"
      class="settings-demo-card"
      title="动作与轻重"
      names="UiButton · UiCopyButton"
      :code="`<UiButton variant=&quot;primary&quot; :loading=&quot;saving&quot;>保存</UiButton>\n<UiCopyButton :text=&quot;value&quot; />`"
    >
      <div class="form-stack">
        <div class="ui-actions">
          <UiButton
            variant="primary"
            @click="toast.notify({ title: '主要动作已触发' })"
          >
            <Plus />新建空间
          </UiButton>
          <UiButton @click="toast.notify({ title: '次要动作已触发' })">
            次要动作
          </UiButton>
          <UiButton
            variant="ghost"
            @click="toast.notify({ title: '轻量动作已触发' })"
          >
            轻量动作
          </UiButton>
        </div>
        <div class="ui-actions">
          <UiButton variant="danger" @click="openDemoDialog">需要确认</UiButton>
          <UiButton disabled>不可用</UiButton>
          <UiButton loading>加载态</UiButton>
        </div>
        <UiSeparator label="复制成功后才显示反馈" />
        <div class="copy-example">
          <code>@ai-design-system/ui</code>
          <UiCopyButton text="@ai-design-system/ui" />
        </div>
        <UiSeparator label="长译文与窄容器" />
        <UiSelect
          v-model="buttonLocale"
          label="按钮文案语言"
          :options="[
            { value: 'zh', label: '中文' },
            { value: 'en', label: 'English' },
            { value: 'de', label: 'Deutsch' },
          ]"
        />
        <UiSwitch v-model="compactActions" label="窄容器预览" />
        <div
          class="translation-example"
          :class="{ 'is-narrow': compactActions }"
          :lang="buttonLocale"
        >
          <div class="translation-actions">
            <UiButton @click="actionFeedback = '已取消演示操作'">
              {{ buttonLabels.cancel }}
            </UiButton>
            <UiButton
              variant="primary"
              @click="actionFeedback = '已触发演示操作，不下载文件'"
            >
              {{ buttonLabels.action }}
            </UiButton>
          </div>
        </div>
        <span v-if="actionFeedback" class="small muted" role="status">
          {{ actionFeedback }}
        </span>
      </div>
    </DemoCard>
  </div>
</template>
