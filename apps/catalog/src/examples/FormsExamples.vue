<script setup lang="ts">
import { computed, onUnmounted, ref } from "vue";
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
  UiLiquidActionButton,
  UiSlideToConfirm,
  UiActionFeedbackButton,
  UiBookmarkToggle,
  type ActionFeedbackState,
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
  demoNameStatus,
  demoSavedMessage,
  demoFailNext,
  demoOptions,
  blurDemoName,
  saveDemoSettings,
  openDemoDialog,
} from "./demo-state";

const toast = useToast();
const buttonLocale = ref("de");
const compactActions = ref(false);
const actionFeedback = ref("");
const agreed = ref<boolean | "indeterminate">(true);
const duration = ref<number | undefined>(1.5);
const slideConfirmed = ref(false);
const bookmarked = ref(false);
const liked = ref(true);
const downloadState = ref<ActionFeedbackState>("idle");
const downloadPct = ref(0);
const sendState = ref<ActionFeedbackState>("idle");
let dlTimer: ReturnType<typeof setInterval> | null = null;

function startDownload(shouldFail = false) {
  if (dlTimer) clearInterval(dlTimer);
  downloadState.value = "progress";
  downloadPct.value = 18;
  dlTimer = setInterval(() => {
    downloadPct.value += 28;
    if (shouldFail && downloadPct.value >= 60) {
      clearInterval(dlTimer!);
      dlTimer = null;
      downloadState.value = "error";
    } else if (downloadPct.value >= 100) {
      clearInterval(dlTimer!);
      dlTimer = null;
      downloadPct.value = 100;
      downloadState.value = "success";
    }
  }, 240);
}

function cancelDownload() {
  if (dlTimer) clearInterval(dlTimer);
  dlTimer = null;
  downloadState.value = "idle";
  downloadPct.value = 0;
}

function triggerSend() {
  sendState.value = "pending";
  setTimeout(() => {
    sendState.value = "success";
  }, 320);
}

onUnmounted(() => {
  if (dlTimer) {
    clearInterval(dlTimer);
    dlTimer = null;
  }
});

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
        { value: 'all', label: '全部 (12)' },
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
          :data-validation="demoNameStatus === 'valid' ? 'valid' : undefined"
          hint="遵循「早奖励晚惩罚」：失焦时校验并自动清洗多余空格，改对瞬间立即确认。"
          @blur="blurDemoName"
        />
        <span
          v-if="demoNameStatus === 'valid' && !demoFieldError"
          class="form-valid-hint"
          role="status"
        >
          ✓ 名称格式有效
        </span>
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
    <DemoCard
      v-if="tab === 'all' || tab === 'choices'"
      class="settings-demo-card"
      title="液态按钮与四问状态机反馈"
      names="UiLiquidActionButton · UiActionFeedbackButton · UiBookmarkToggle"
      :recommended-designs="['ios', 'atelier', 'brutal']"
      :code="`<UiLiquidActionButton variant=&quot;primary&quot;>部署构建</UiLiquidActionButton>\n<UiActionFeedbackButton variant=&quot;download&quot; :state=&quot;state&quot; :progress=&quot;pct&quot; @trigger=&quot;start&quot; @retry=&quot;retry&quot; @cancel=&quot;cancel&quot; />\n<UiBookmarkToggle v-model=&quot;saved&quot; icon=&quot;bookmark&quot; :count=&quot;128&quot; />`"
    >
      <div class="form-stack">
        <div class="ui-actions">
          <UiLiquidActionButton variant="primary" @click="toast.notify({ title: '已触发液态主动作', tone: 'success' })">
            液态主操作
          </UiLiquidActionButton>
          <UiLiquidActionButton variant="glass" @click="toast.notify({ title: '已触发玻璃高光态动作', tone: 'info' })">
            玻璃高光态
          </UiLiquidActionButton>
          <UiLiquidActionButton variant="ghost" @click="toast.notify({ title: '已触发轻量边界动作' })">
            轻量边界
          </UiLiquidActionButton>
        </div>
        <UiSeparator label="四问状态机（触发 → 进度 → 完成 / 失败重试）" />
        <div class="ui-actions">
          <UiActionFeedbackButton
            variant="download"
            :state="downloadState"
            :progress="downloadPct"
            @trigger="startDownload(false)"
            @retry="startDownload(false)"
            @cancel="cancelDownload"
          />
          <UiButton size="sm" variant="ghost" @click="startDownload(true)">模拟中断失败</UiButton>
          <UiActionFeedbackButton
            variant="send"
            :state="sendState"
            @trigger="triggerSend"
            @retry="triggerSend"
          />
          <UiButton v-if="sendState !== 'idle'" size="sm" variant="ghost" @click="sendState = 'idle'">重置发送</UiButton>
        </div>
        <UiSeparator label="收藏与微粒开关" />
        <div class="ui-actions">
          <UiBookmarkToggle v-model="bookmarked" icon="bookmark" label="收藏组件" :count="128" />
          <UiBookmarkToggle v-model="liked" icon="heart" label="赞同" :count="64" />
        </div>
      </div>
    </DemoCard>
    <DemoCard
      v-if="tab === 'all' || tab === 'choices'"
      class="settings-demo-card"
      title="防误触滑动确认轨"
      names="UiSlideToConfirm"
      :recommended-designs="['ios', 'nexus', 'brutal']"
      code='<UiSlideToConfirm v-model="confirmed" label="向右滑动确认发布生产版本" confirmed-label="已确认发布" />'
    >
      <div class="form-stack">
        <UiSlideToConfirm
          v-model="slideConfirmed"
          label="向右滑动确认变更（支持方向键）"
          confirmed-label="已完成二次确认"
        />
        <p class="muted small">
          未滑到 86% 阈值松手自动弹性归零；已确认状态支持一键重置或 Escape 重置。当前：<code>{{ slideConfirmed ? "已确认" : "待确认" }}</code>
        </p>
      </div>
    </DemoCard>
  </div>
</template>
