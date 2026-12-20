<script setup lang="ts">
import { ref } from "vue";
import {
  UiButton,
  UiInput,
  UiSlider,
  UiPinInput,
  UiTagsInput,
  UiCommand,
  UiFilePicker,
  UiResizable,
} from "@ai-design-system/ui";
import DemoCard from "./DemoCard.vue";
import { pushWorkshopUndo } from "./workshop-context";

const props = defineProps<{ view: string; tab?: string }>();
const amount = ref([40]),
  range = ref([20, 80]),
  pin = ref<string[]>([]),
  pinResult = ref(""),
  tags = ref(["设计", "前端"]),
  files = ref<File[]>([]),
  command = ref(false),
  commandResult = ref(""),
  splitTitle = ref("保留在面板内的草稿");
const commands = [
  { id: "create", label: "新建空间" },
  { id: "settings", label: "打开设置" },
  { id: "export", label: "导出记录", disabled: true },
  { id: "search", label: "搜索组件" },
];
const codes = {
  slider: '<UiSlider v-model="range" label="预算范围" :min="0" :max="100" />',
  pin: '<UiPinInput v-model="digits" label="验证码" :length="6" @complete="onComplete" />',
  tags: '<UiTagsInput v-model="tags" label="标签" :max="5" />',
  files:
    '<UiFilePicker v-model="files" label="附件" accept=".pdf,.txt,image/*"\n  :max-files="3" :max-bytes="5 * 1024 * 1024" />',
  command:
    '<UiCommand v-model:open="open" :items="commands" @select="run">\n  <template #trigger><UiButton>快捷命令</UiButton></template>\n</UiCommand>',
  split:
    '<UiResizable label="编辑与预览" :default-size="40">\n  <template #first>编辑区</template>\n  <template #second>预览区</template>\n</UiResizable>',
};

function clearPin() {
  const prev = [...pin.value];
  const prevRes = pinResult.value;
  pin.value = [];
  pinResult.value = "";
  if (prev.some(Boolean)) {
    pushWorkshopUndo({
      title: "已清空验证码",
      rollback: () => {
        pin.value = prev;
        pinResult.value = prevRes;
      },
    });
  }
}
</script>
<template>
  <div
    v-if="view === 'forms' && (!props.tab || props.tab === 'all' || props.tab === 'advanced')"
    class="demo-grid supplementary"
  >
    <DemoCard title="数值与区间滑块" names="UiSlider" :code="codes.slider"
      ><div class="form-stack">
        <UiSlider v-model="amount" label="音量" unit="%" /><UiSlider
          v-model="range"
          label="预算范围"
          :step="5"
          unit="元"
        />
      </div></DemoCard
    >
    <DemoCard title="分格验证码" names="UiPinInput" :code="codes.pin"
      ><div class="form-stack">
        <UiPinInput
          v-model="pin"
          label="验证码"
          @complete="
            pinResult = '已填满 ' + $event.length + ' 位，等待业务校验。'
          "
        />
        <p v-if="pinResult" class="muted small" role="status">
          {{ pinResult }}
        </p>
        <UiButton @click="clearPin">清空验证码</UiButton>
      </div></DemoCard
    >
    <DemoCard title="多标签去重" names="UiTagsInput" :code="codes.tags"
      ><div class="form-stack">
        <UiTagsInput v-model="tags" label="项目标签" :max="5" />
        <p class="muted small">当前 {{ tags.length }} / 5 个标签</p>
      </div></DemoCard
    >
    <DemoCard title="附件选择校验" names="UiFilePicker" :code="codes.files"
      ><UiFilePicker
        v-model="files"
        label="项目附件"
        accept=".pdf,.txt,image/*"
        :max-files="3"
        :max-bytes="5 * 1024 * 1024"
    /></DemoCard>
  </div>
  <div v-else-if="view === 'navigation'" class="supplementary">
    <DemoCard title="命令面板原语" names="UiCommand" :code="codes.command"
      ><UiCommand
        v-model:open="command"
        :items="commands"
        @select="commandResult = '已选择命令：' + $event"
        ><template #trigger
          ><UiButton>打开快捷命令</UiButton></template
        ></UiCommand
      >
      <p v-if="commandResult" class="muted small" role="status">
        {{ commandResult }}
      </p></DemoCard
    >
  </div>
  <div
    v-else-if="view === 'data' && (!props.tab || props.tab === 'all' || props.tab === 'focus')"
    class="supplementary"
  >
    <DemoCard title="可调分栏" names="UiResizable" :code="codes.split"
      ><UiResizable label="编辑与预览"
        ><template #first
          ><div class="form-stack">
            <strong>编辑区</strong
            ><UiInput v-model="splitTitle" label="分栏草稿" />
          </div></template
        ><template #second
          ><div class="form-stack">
            <strong>预览区</strong>
            <p>{{ splitTitle }}</p>
          </div></template
        ></UiResizable
      ></DemoCard
    >
  </div>
</template>
