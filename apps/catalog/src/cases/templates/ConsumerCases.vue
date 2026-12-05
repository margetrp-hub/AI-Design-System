<script setup lang="ts">
import { computed, ref } from "vue";
import {
  UiMagneticVernier,
  UiRotaryDial,
  UiRadioGroup,
  UiNumberInput,
  UiMetadataList,
  UiDitherCanvas,
  UiFocusCards,
  UiGlowBorder,
  UiSignalOrbit,
  UiButton,
  UiBadge,
  type UiOption,
  type MetadataItem,
  type FocusCardItem,
} from "@ai-design-system/ui";
import type { OrbitNode } from "@ai-design-system/effects";

const props = withDefaults(
  defineProps<{
    caseId: "astryx" | "kinetic";
    preview?: boolean;
  }>(),
  { preview: false },
);

const emit = defineEmits<{ action: [name: string] }>();

/* --- Astryx · 素构 · 精密光学选配台 --- */
const focalMm = ref(35);
const ndStops = ref(3); // 内置可变减光 / 光圈整档刻度 1..8 EV
const filterThreadMm = ref<number | undefined>(58);
const mountType = ref("leica-m");
const coatingType = ref("amber");

const mountOptions: UiOption[] = [
  {
    value: "leica-m",
    label: "M 旁轴卡口",
    description: "黄铜镀铬卡口环 · 0.7m 黄斑联动校准",
  },
  {
    value: "sony-e",
    label: "E 触点卡口",
    description: "写入逐帧 EXIF 元数据 · 机身防抖协同",
  },
  {
    value: "nikon-z",
    label: "Z 宽口卡口",
    description: "近摄浮动镜片优化 · 边缘像场平坦增强",
  },
];

const coatingOptions: UiOption[] = [
  { value: "amber", label: "琥珀暖调单层" },
  { value: "neutral", label: "中性七层消光" },
  { value: "mono", label: "黑白高反差" },
];

const tStopMap = ["T1.4", "T2.0", "T2.8", "T4.0", "T5.6", "T8.0", "T11", "T16"] as const;
const tStopDisplay = computed(() => tStopMap[Math.min(7, Math.max(0, ndStops.value - 1))]);

const angleOfView = computed(() => {
  const rad = 2 * Math.atan(43.27 / (2 * focalMm.value));
  return `${((rad * 180) / Math.PI).toFixed(1)}°`;
});

const estimatedWeightG = computed(() => {
  const base = 268 + Math.round((focalMm.value - 18) * 2.3);
  const threadExtra = ((filterThreadMm.value ?? 58) - 49) * 1.8;
  return `${Math.round(base + threadExtra)} g`;
});

const estimatedPrice = computed(() => {
  const base = 5680 + Math.round((focalMm.value - 18) * 18);
  const coatingExtra = coatingType.value === "neutral" ? 420 : coatingType.value === "mono" ? 260 : 0;
  return `¥ ${(base + coatingExtra).toLocaleString("zh-CN")}`;
});

const lensMetadata = computed<MetadataItem[]>(() => [
  { id: "focal", label: "标定焦距 / 全画幅对角线视角", value: `${focalMm.value} mm · ${angleOfView.value}` },
  { id: "tstop", label: "当前设定通光档位", value: `${tStopDisplay.value}（第 ${ndStops.value} 档 · 11 片弧形叶片）` },
  { id: "mount", label: "机身卡口制式", value: mountOptions.find((m) => m.value === mountType.value)?.label },
  { id: "filter", label: "前组滤镜螺纹规格", value: `${filterThreadMm.value ?? 58} mm × P0.75` },
  { id: "weight", label: "整镜配重 / 定制工坊估价", value: `${estimatedWeightG.value} · ${estimatedPrice.value}` },
]);

function onFocalChange(mm: number) {
  focalMm.value = Math.round(mm);
  emit("action", `焦段游标已锁定至 ${focalMm.value} mm（视角 ${angleOfView.value}）`);
}

function onApertureChange(val: number) {
  ndStops.value = val;
  emit("action", `光圈阻尼旋钮已锁定至 ${tStopDisplay.value}（${val} EV）`);
}

function saveConfiguration() {
  emit(
    "action",
    `已生成选配标定单：${focalMm.value}mm ${tStopDisplay.value} · ${coatingOptions.find((c) => c.value === coatingType.value)?.label}（本地演示）`,
  );
}

/* --- Kinetic · 光域 · 着色器先锋画报 --- */
const ditherMode = ref<"bayer" | "halftone">("bayer");
const activeIssueId = ref("loop-01");
const activeStemId = ref("sub");
const stemPlaying = ref(false);

const issueCards: FocusCardItem[] = [
  {
    id: "loop-01",
    eyebrow: "ISSUE 09 · A SIDE · 128.4 BPM",
    title: "零点环线：高架桥夜跑配速声场",
    summary: "采集凌晨 00:40 沥青路面步频共振与模拟多复音合成器琶音，随心率区间平滑切换滤波截止频率。",
    actionLabel: "载入母带切片",
    primary: true,
  },
  {
    id: "loop-02",
    eyebrow: "ISSUE 09 · B SIDE · 94.5 BPM",
    title: "混凝土回声：地下通道脉冲混响志",
    summary: "以气球爆破采样提取真实隧道卷积核，叠加磁带饱和底噪与亚低频正弦扫频。",
    actionLabel: "载入母带切片",
  },
  {
    id: "loop-03",
    eyebrow: "ISSUE 09 · C SIDE · 112.0 BPM",
    title: "海岸测风塔：短波电台与金属索具采样",
    summary: "记录七级海风掠过拉索的泛音列，通过颗粒合成器重组为可交互的四轨节拍矩阵。",
    actionLabel: "载入母带切片",
  },
];

const orbitNodes: OrbitNode[] = [
  { id: "sub", label: "SUB 亚低频基音", symbol: "SB" },
  { id: "syn", label: "SYN 颗粒琶音轨", symbol: "SY" },
  { id: "amb", label: "AMB 实地环境场", symbol: "AM" },
  { id: "pace", label: "PACE 步频触发器", symbol: "PC" },
];

const selectedIssue = computed(
  () => issueCards.find((item) => item.id === activeIssueId.value) ?? issueCards[0],
);

const selectedStem = computed(
  () => orbitNodes.find((item) => item.id === activeStemId.value) ?? orbitNodes[0],
);

function switchDither(mode: "bayer" | "halftone") {
  ditherMode.value = mode;
  emit("action", `画报着色器已切换为：${mode === "bayer" ? "Bayer 有序抖动矩阵" : "半色调网点光场"}`);
}

function onSelectIssue(id: string) {
  activeIssueId.value = id;
  const found = issueCards.find((item) => item.id === id);
  if (found) emit("action", `已选通先锋企划：${found.title}`);
}

function onSelectStem(id: string) {
  activeStemId.value = id;
  const found = orbitNodes.find((item) => item.id === id);
  if (found) emit("action", `已独奏监听分轨：${found.label}`);
}

function toggleStemMonitor() {
  stemPlaying.value = !stemPlaying.value;
  emit("action", stemPlaying.value ? "已启动本地分轨电平模拟（无外部音频输出）" : "已暂停分轨电平模拟");
}
</script>

<template>
  <article v-if="caseId === 'astryx'" class="case-astryx-root">
    <header class="case-astryx-header">
      <div class="case-brand-cluster">
        <strong>ASTRYX OPTIK</strong>
        <span>手动定焦镜头按需装配与光学标定工坊</span>
      </div>
      <UiBadge tone="success">手工装配周期 5 工作日</UiBadge>
    </header>

    <section class="case-astryx-grid">
      <div class="case-astryx-stage-col">
        <span class="case-kicker">TACTILE INSTRUMENTATION · SERIES II</span>
        <h2>毫米级机械刻度，亲手标定你的取景透视。</h2>
        <p>
          拖动磁吸焦段游标或调节 T 制通光阻尼环，右侧出厂标定单将同步重算全画幅对角线视角、配重与装配估价。
        </p>

        <div class="case-astryx-instrument">
          <div class="case-line">
            <strong>焦段磁吸游标尺</strong>
            <span class="case-mono-readout">{{ focalMm }} mm · {{ angleOfView }}</span>
          </div>
          <UiMagneticVernier
            :min-mm="18"
            :max-mm="85"
            :value-mm="focalMm"
            :paused="preview"
            label="镜头焦段磁吸游标尺"
            @change="onFocalChange"
          />
        </div>

        <div class="case-astryx-dial-row">
          <div class="case-astryx-dial-box">
            <div class="case-line">
              <strong>光圈档位阻尼环</strong>
              <span class="case-mono-readout">{{ tStopDisplay }} · {{ ndStops }} EV</span>
            </div>
            <UiRotaryDial
              v-model="ndStops"
              :min="1"
              :max="8"
              :step="1"
              unit=" EV"
              label="光圈档位阻尼旋钮"
              @change="onApertureChange"
            />
          </div>

          <div class="case-astryx-number-box">
            <UiNumberInput
              v-model="filterThreadMm"
              label="前组滤镜口径"
              :min="49"
              :max="82"
              :step="3"
              unit="mm"
              hint="可选范围 49 – 82 mm"
            />
            <p class="case-astryx-note">
              标准 P0.75 消光阳极氧化内螺纹，叠加圆形偏振镜与遮光罩仍保持全画幅边缘零机械暗角。
            </p>
          </div>
        </div>
      </div>

      <aside class="case-astryx-config-col" aria-label="镜组定制参数与标定单">
        <UiRadioGroup
          v-model="mountType"
          label="机身卡口制式"
          variant="cards"
          :options="mountOptions"
        />

        <UiRadioGroup
          v-model="coatingType"
          label="镜片镀膜配方"
          variant="segment"
          :options="coatingOptions"
        />

        <div class="case-astryx-sheet">
          <div class="case-line">
            <h3>出厂光学标定单</h3>
            <span class="case-kicker">CALIBRATION SHEET</span>
          </div>
          <UiMetadataList
            label="当前镜组出厂标定参数"
            :items="lensMetadata"
          />
          <UiButton variant="primary" @click="saveConfiguration">
            锁定当前选配编号 →
          </UiButton>
        </div>
      </aside>
    </section>
  </article>

  <article v-else class="case-kinetic-root">
    <header class="case-kinetic-header">
      <div class="case-brand-cluster">
        <strong>KINETIC // ZINE</strong>
        <span>声像合成与城市夜行竞速特辑 · ISSUE 09</span>
      </div>
      <div class="case-segment" role="group" aria-label="网点光影模式">
        <button
          type="button"
          :aria-pressed="ditherMode === 'bayer'"
          @click="switchDither('bayer')"
        >
          Bayer 矩阵
        </button>
        <button
          type="button"
          :aria-pressed="ditherMode === 'halftone'"
          @click="switchDither('halftone')"
        >
          半色调网点
        </button>
      </div>
    </header>

    <section class="case-kinetic-hero">
      <UiDitherCanvas
        :mode="ditherMode"
        color="#38bdf8"
        :intensity="0.88"
        :paused="preview"
        label="光域有序抖动先锋画报主舞台"
      >
        <div class="case-kinetic-copy">
          <span class="case-kicker">SHADER EDITORIAL · SOUND & MOTION</span>
          <h2>在有序网点与低频脉冲之间，记录夜行配速。</h2>
          <p>
            本期收录三组实地环境采样与模块化合成器母带。切换上方网点算法或点选下方企划卡片，实时检视多轨空间声场路由。
          </p>
        </div>
      </UiDitherCanvas>
    </section>

    <section class="case-kinetic-cards">
      <UiFocusCards
        :items="issueCards"
        label="本期先锋声像企划卡片"
        @select="onSelectIssue"
      />
    </section>

    <section v-if="!preview" class="case-kinetic-stage-grid">
      <UiGlowBorder :paused="preview" color="#38bdf8" :duration="7">
        <div class="case-kinetic-master-card">
          <div class="case-line">
            <span class="case-kicker">MASTER TAPE · 96 KHZ / 24-BIT</span>
            <UiBadge :tone="stemPlaying ? 'success' : 'neutral'">
              {{ stemPlaying ? "电平模拟中" : "待命" }}
            </UiBadge>
          </div>
          <h3>{{ selectedIssue.title }}</h3>
          <p>{{ selectedIssue.summary }}</p>
          <div class="case-kinetic-stem-bar">
            <span>当前监听分轨：<strong>{{ selectedStem.label }}</strong></span>
            <UiButton variant="primary" size="sm" @click="toggleStemMonitor">
              {{ stemPlaying ? "暂停母带模拟" : "启动母带模拟 ▷" }}
            </UiButton>
          </div>
        </div>
      </UiGlowBorder>

      <UiSignalOrbit
        label="四轨空间声场信号路由环"
        center="STEM"
        :nodes="orbitNodes"
        :selected-id="activeStemId"
        :paused="preview"
        @select="onSelectStem"
      />
    </section>
  </article>
</template>
