<script setup lang="ts">
import { inject, ref, type Ref } from "vue";
import {
  UiButton,
  UiNumberInput,
  UiPinInput,
  UiSegmentedControl,
  UiSlider,
  UiSwitch,
  UiTagsInput,
  UiTheme,
  type DesignStyle,
} from "@ai-design-system/ui";
import DemoCard from "../DemoCard.vue";

const activeDesign = inject<Ref<DesignStyle>>("activeVisualLanguage");

const notify = ref(true);
const wifi = ref(false);
const seg = ref<string | number>("all");
const segMany = ref<string | number>("week");
const volume = ref([62]);
const budget = ref([20, 80]);
const seats = ref<number | undefined>(6);
const tags = ref(["设计", "前端", "词元"]);
const pin = ref<string[]>([]);
const pinMasked = ref<string[]>(["1", "2", "3"]);
const pinError = ref("");
const pinDone = ref("");

const segOptions = [
  { value: "all", label: "全部", badge: 128 },
  { value: "open", label: "进行中", badge: 12 },
  { value: "done", label: "已完成" },
  { value: "archived", label: "已归档", disabled: true },
];
const segManyOptions = [
  { value: "day", label: "今日" },
  { value: "week", label: "本周", badge: 7 },
  { value: "month", label: "本月" },
  { value: "quarter", label: "本季" },
  { value: "year", label: "全年" },
  { value: "custom", label: "自定义区间" },
];

function simulatePinError() {
  pinError.value = "";
  pinDone.value = "";
  requestAnimationFrame(() => {
    pinError.value = "验证码不正确，再试一次。";
  });
}
</script>

<template>
  <div class="demo-grid controls-grid">
    <DemoCard
      title="开关 Toggle"
      names="UiSwitch"
      code='<UiSwitch v-model="notify" label="活动提醒" show-state />'
      react-code='<UiSwitch label="活动提醒" checked={notify} onCheckedChange={setNotify} showState />'
    >
      <div class="controls-stack">
        <UiSwitch v-model="notify" label="活动提醒" show-state size="lg" />
        <div class="controls-row">
          <span class="controls-tag">状态</span>
          <UiSwitch v-model="wifi" label="Wi-Fi" />
          <UiSwitch :model-value="true" label="已开启" />
          <UiSwitch :model-value="false" label="禁用" disabled />
          <UiSwitch :model-value="true" label="禁用·开" disabled />
        </div>
        <div class="controls-row">
          <span class="controls-tag">尺寸</span>
          <UiSwitch :model-value="true" label="小" size="sm" />
          <UiSwitch :model-value="true" label="中" />
          <UiSwitch :model-value="false" label="大" size="lg" show-state />
        </div>
        <UiTheme mode="dark" :design="activeDesign" class="controls-dark">
          <UiSwitch :model-value="true" label="深色" show-state />
          <UiSwitch :model-value="false" label="深色·关" />
        </UiTheme>
      </div>
    </DemoCard>

    <DemoCard
      title="分段 Segmented"
      names="UiSegmentedControl"
      code='<UiSegmentedControl v-model="seg" :options="options" label="筛选" />'
      react-code='<UiSegmentedControl options={options} value={seg} onValueChange={setSeg} label="筛选" />'
    >
      <div class="controls-stack">
        <UiSegmentedControl v-model="seg" :options="segOptions" label="任务筛选" />
        <div class="controls-row">
          <span class="controls-tag">尺寸</span>
          <UiSegmentedControl
            :model-value="'open'"
            :options="segOptions.slice(0, 3)"
            label="小尺寸筛选"
            size="sm"
          />
        </div>
        <div class="controls-row">
          <span class="controls-tag">等宽</span>
          <div class="controls-grow">
            <UiSegmentedControl
              :model-value="'done'"
              :options="segOptions.slice(0, 3)"
              label="等宽筛选"
              block
            />
          </div>
        </div>
        <div class="controls-row">
          <span class="controls-tag">溢出</span>
          <div class="controls-narrow">
            <UiSegmentedControl
              v-model="segMany"
              :options="segManyOptions"
              label="时间范围"
            />
          </div>
        </div>
        <UiTheme mode="dark" :design="activeDesign" class="controls-dark">
          <UiSegmentedControl
            :model-value="'open'"
            :options="segOptions.slice(0, 3)"
            label="深色筛选"
          />
        </UiTheme>
      </div>
    </DemoCard>

    <DemoCard
      title="滑块 Range Slider"
      names="UiSlider"
      code='<UiSlider v-model="range" label="预算" :step="5" ticks unit="元" />'
      react-code='<UiSlider label="预算" value={range} onValueChange={setRange} step={5} ticks unit="元" />'
    >
      <div class="controls-stack">
        <UiSlider v-model="volume" label="音量" unit="%" />
        <UiSlider
          v-model="budget"
          label="预算范围"
          :step="5"
          unit="元"
          :ticks="5"
          tick-labels
        />
        <UiSlider :model-value="[30]" label="禁用" unit="%" disabled />
        <UiTheme mode="dark" :design="activeDesign" class="controls-dark">
          <UiSlider :model-value="[25, 75]" label="深色区间" unit="%" />
        </UiTheme>
      </div>
    </DemoCard>

    <DemoCard
      title="步进器 Stepper"
      names="UiNumberInput"
      code='<UiNumberInput v-model="seats" label="席位" :min="1" :max="50" unit="人" />'
      react-code='<UiNumberInput label="席位" value={seats} onValueChange={setSeats} min={1} max={50} unit="人" />'
    >
      <div class="controls-stack">
        <UiNumberInput
          v-model="seats"
          label="成员席位"
          :min="1"
          :max="50"
          unit="人"
          size="lg"
          hint="长按连发，键盘上下步进。"
        />
        <div class="controls-row">
          <span class="controls-tag">尺寸</span>
          <UiNumberInput :model-value="3" label="小" size="sm" unit="个" />
          <UiNumberInput :model-value="3" label="中" unit="个" />
        </div>
        <div class="controls-row">
          <span class="controls-tag">状态</span>
          <UiNumberInput :model-value="1" label="下限" :min="1" :max="9" />
          <UiNumberInput :model-value="9" label="上限" :min="1" :max="9" />
          <UiNumberInput :model-value="0" label="禁用" disabled />
        </div>
        <UiNumberInput
          :model-value="120"
          label="预算"
          unit="元"
          error="超出本月预算上限。"
        />
        <UiTheme mode="dark" :design="activeDesign" class="controls-dark">
          <UiNumberInput :model-value="8" label="深色席位" unit="人" />
        </UiTheme>
      </div>
    </DemoCard>

    <DemoCard
      title="标签 Tag Input"
      names="UiTagsInput"
      code='<UiTagsInput v-model="tags" label="项目标签" :max="5" />'
      react-code='<UiTagsInput label="项目标签" value={tags} onValueChange={setTags} max={5} />'
    >
      <div class="controls-stack">
        <UiTagsInput v-model="tags" label="项目标签" :max="5" />
        <UiTagsInput
          :model-value="['已满', '上限', '演示']"
          label="已达上限"
          :max="3"
          size="sm"
        />
        <UiTagsInput :model-value="['只读演示']" label="禁用" disabled />
        <UiTheme mode="dark" :design="activeDesign" class="controls-dark">
          <UiTagsInput :model-value="['深色', '标签']" label="深色标签" />
        </UiTheme>
      </div>
    </DemoCard>

    <DemoCard
      title="验证码 OTP"
      names="UiPinInput"
      code='<UiPinInput v-model="digits" label="验证码" :separator-after="3" @complete="verify" />'
      react-code='<UiPinInput label="验证码" value={digits} onValueChange={setDigits} separatorAfter={3} onComplete={verify} />'
    >
      <div class="controls-stack">
        <UiPinInput
          v-model="pin"
          label="短信验证码"
          :separator-after="3"
          :error="pinError"
          hint="粘贴整串自动填充，填满自动提交。"
          @complete="
            pinError = '';
            pinDone = '已填满 ' + $event.length + ' 位，等待校验。';
          "
        />
        <p v-if="pinDone" class="controls-note" role="status">{{ pinDone }}</p>
        <div class="controls-row">
          <UiButton size="sm" variant="ghost" @click="simulatePinError">
            模拟错误抖动
          </UiButton>
          <UiButton
            size="sm"
            variant="ghost"
            @click="
              pin = [];
              pinError = '';
              pinDone = '';
            "
          >
            清空
          </UiButton>
        </div>
        <div class="controls-row">
          <span class="controls-tag">掩码</span>
          <UiPinInput v-model="pinMasked" label="支付密码" :length="4" mask size="sm" />
        </div>
        <UiPinInput :model-value="['8', '8']" label="禁用" :length="4" disabled />
        <UiTheme mode="dark" :design="activeDesign" class="controls-dark">
          <UiPinInput :model-value="['6', '6', '6']" label="深色验证码" :length="4" />
        </UiTheme>
      </div>
    </DemoCard>
  </div>
</template>

<style scoped>
.controls-stack {
  display: grid;
  gap: 18px;
  min-width: 0;
}
.controls-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 18px;
  min-width: 0;
}
.controls-tag {
  flex: none;
  width: 36px;
  color: var(--ui-muted);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.08em;
}
.controls-grow {
  flex: 1;
  min-width: 220px;
}
.controls-narrow {
  max-width: 300px;
  min-width: 0;
  overflow: hidden;
}
.controls-note {
  margin: 0;
  color: var(--ui-muted);
  font-size: 13px;
}
.controls-dark {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px 22px;
  padding: 16px 18px;
  border-radius: min(var(--ui-panel-radius), 22px);
  background: var(--ui-surface);
  color: var(--ui-text);
}
.controls-dark :deep(.ui-field) {
  flex: 1;
  min-width: 200px;
}
@media (max-width: 520px) {
  .controls-row {
    flex-direction: column;
    align-items: stretch;
    gap: 6px;
  }
  .controls-tag {
    width: auto;
  }
  .controls-grow {
    min-width: 0;
    width: 100%;
  }
  .controls-narrow {
    max-width: 100%;
    width: 100%;
  }
}
</style>
