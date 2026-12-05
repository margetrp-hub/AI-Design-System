<script setup lang="ts">
import { computed, ref } from "vue";
import {
  UiDitherCanvas,
  UiProgressiveBlur,
  UiMorphPopover,
  UiSlotCounter,
  UiRotaryDial,
  UiTaglineReveal,
  UiPullCordSwitch,
  UiElasticSlider,
  UiWaveLoader,
  UiBadge,
  UiButton,
  UiSwitch,
  UiSlider,
} from "@ai-design-system/ui";
import DemoCard from "../DemoCard.vue";

const ditherMode = ref<"bayer" | "halftone">("bayer");
const ditherColor = ref("#3b82f6");
const ditherPaused = ref(false);

const blurDirection = ref<"bottom" | "top">("bottom");
const blurRadius = ref(18);

const morphOpen = ref(false);
const morphChannel = ref("canary-eu");
const morphNote = ref("等待选择发布通道");

const slotRevenue = ref(48290.65);
const dialGain = ref(64);
const cordLampOn = ref(true);
const elasticLevel = ref(68);
const waveVariant = ref<"bars" | "rings" | "orbit" | "pulse" | "heartbeat">("bars");
const wavePaused = ref(false);
const boardClicks = ref(128);

const taglineControlled = ref(true);
const taglineStep = ref([68]);
const taglineProgress = computed(() =>
  taglineControlled.value ? (taglineStep.value[0] ?? 68) / 100 : undefined,
);
</script>

<template>
  <section
    class="craft-primitives-examples"
    aria-label="着色器抖动与精工微交互原语"
  >
    <div class="catalog-subbar">
      <div class="catalog-subbar-meta">
        <h2 class="catalog-subbar-title">着色器抖动、景深羽化与仪器级微交互</h2>
        <span class="catalog-subbar-desc">有序抖动光场、渐进羽化、变形浮层、滚轮跳字、阻尼旋钮与拉绳/弹性/声波原语；均支持减少动态</span>
      </div>
      <div class="craft-primitives-controls">
        <UiSwitch v-model="ditherPaused" label="暂停着色器帧循环" />
        <UiBadge tone="info">{{ ditherPaused ? "静态帧" : "实时着色" }}</UiBadge>
      </div>
    </div>

    <div class="demo-grid">
      <DemoCard
        title="1 · 有序抖动与半色调着色器画布"
        names="UiDitherCanvas"
        code='<UiDitherCanvas :mode="ditherMode" :color="ditherColor" :paused="paused" />'
      >
        <div class="form-stack">
          <UiDitherCanvas
            class="craft-dither-preview"
            :mode="ditherMode"
            :color="ditherColor"
            :paused="ditherPaused"
            label="Bayer 矩阵与半色调网点光场演示"
          >
            <div class="craft-dither-chip">
              <strong>{{ ditherMode === "bayer" ? "Bayer 8×8 有序矩阵" : "Halftone 印刷半色调" }}</strong>
              <span>移动指针观察光场扩散响应</span>
            </div>
          </UiDitherCanvas>
          <div class="ui-actions">
            <UiButton
              size="sm"
              :variant="ditherMode === 'bayer' ? 'primary' : 'secondary'"
              @click="ditherMode = 'bayer'"
              >Bayer 抖动</UiButton
            >
            <UiButton
              size="sm"
              :variant="ditherMode === 'halftone' ? 'primary' : 'secondary'"
              @click="ditherMode = 'halftone'"
              >Halftone 网点</UiButton
            >
            <UiButton
              size="sm"
              variant="ghost"
              @click="
                ditherColor =
                  ditherColor === '#3b82f6' ? '#10b981' : '#3b82f6'
              "
              >切换光谱色</UiButton
            >
          </div>
          <p class="muted small">
            优先使用 WebGL2 片元着色器计算矩阵阈值，无 WebGL2 环境自动回退 Canvas 2D。
          </p>
        </div>
      </DemoCard>

      <DemoCard
        title="2 · 指数阶梯渐进景深羽化遮罩"
        names="UiProgressiveBlur"
        code='<UiProgressiveBlur :direction="dir" :blur-px="18" :height="76"><div class="feed">...</div></UiProgressiveBlur>'
      >
        <div class="form-stack">
          <UiProgressiveBlur
            class="craft-blur-stage"
            :direction="blurDirection"
            :blur-px="blurRadius"
            :height="76"
            label="渐进景深羽化滚动视窗"
          >
            <div class="craft-blur-feed">
              <div class="craft-blur-row">
                <strong>01 · 核心色彩语义层</strong>
                <span>Light / Dark 双模式自动映射</span>
              </div>
              <div class="craft-blur-row">
                <strong>02 · 同心圆角几何约束</strong>
                <span>innerRadius = outerRadius - gap</span>
              </div>
              <div class="craft-blur-row">
                <strong>03 · 指数递增模糊阶梯</strong>
                <span>5 层线性遮罩消除毛玻璃硬切边</span>
              </div>
              <div class="craft-blur-row">
                <strong>04 · 减少透明无障碍回退</strong>
                <span>自动切换为实色表面柔和渐隐</span>
              </div>
            </div>
          </UiProgressiveBlur>
          <div class="ui-actions">
            <UiButton
              size="sm"
              :variant="blurDirection === 'bottom' ? 'primary' : 'secondary'"
              @click="blurDirection = 'bottom'"
              >底部羽化</UiButton
            >
            <UiButton
              size="sm"
              :variant="blurDirection === 'top' ? 'primary' : 'secondary'"
              @click="blurDirection = 'top'"
              >顶部羽化</UiButton
            >
            <UiButton
              size="sm"
              variant="ghost"
              @click="blurRadius = blurRadius === 18 ? 28 : 18"
              >强度 {{ blurRadius }}px</UiButton
            >
          </div>
        </div>
      </DemoCard>

      <DemoCard
        title="3 · 同心圆角平滑变形弹出层"
        names="UiMorphPopover"
        code='<UiMorphPopover v-model:open="open" trigger-label="配置发布通道">...</UiMorphPopover>'
      >
        <div class="form-stack">
          <div class="craft-morph-stage">
            <UiMorphPopover
              v-model:open="morphOpen"
              trigger-label="配置灰度发布通道"
              label="选择灰度发布通道"
            >
              <div class="craft-morph-body">
                <strong>选择目标边缘集群</strong>
                <p class="muted small">
                  展开面板遵循同心圆角几何，按 Escape 或点击外部归还焦点。
                </p>
                <div class="ui-actions">
                  <UiButton
                    size="sm"
                    :variant="morphChannel === 'canary-eu' ? 'primary' : 'secondary'"
                    @click="
                      morphChannel = 'canary-eu';
                      morphNote = '已切换至欧洲灰度节点 (canary-eu)';
                      morphOpen = false;
                    "
                    >canary-eu</UiButton
                  >
                  <UiButton
                    size="sm"
                    :variant="morphChannel === 'prod-apac' ? 'primary' : 'secondary'"
                    @click="
                      morphChannel = 'prod-apac';
                      morphNote = '已切换至亚太生产节点 (prod-apac)';
                      morphOpen = false;
                    "
                    >prod-apac</UiButton
                  >
                </div>
              </div>
            </UiMorphPopover>
          </div>
          <p class="muted small" role="status">
            当前回执：<code>{{ morphNote }}</code>
          </p>
        </div>
      </DemoCard>

      <DemoCard
        title="4 · 十进制独立滚轮槽数字跳字器"
        names="UiSlotCounter"
        code='<UiSlotCounter :value="revenue" :decimals="2" prefix="¥" label="实时结算金额" />'
      >
        <div class="form-stack">
          <div class="craft-slot-stage">
            <UiSlotCounter
              :value="slotRevenue"
              :decimals="2"
              prefix="¥"
              label="实时结算净额"
            />
          </div>
          <div class="ui-actions">
            <UiButton
              size="sm"
              variant="primary"
              @click="slotRevenue = Number((slotRevenue + 347.85).toFixed(2))"
              >+ ¥347.85</UiButton
            >
            <UiButton
              size="sm"
              variant="secondary"
              @click="slotRevenue = Number(Math.max(0, slotRevenue - 129.4).toFixed(2))"
              >- ¥129.40</UiButton
            >
            <UiButton
              size="sm"
              variant="ghost"
              @click="slotRevenue = 48290.65"
              >重置读数</UiButton
            >
          </div>
          <p class="muted small">
            每位十进制数字拥有独立 0–9 垂直滚轮轨道；读屏端仅播报单一完整格式化数值。
          </p>
        </div>
      </DemoCard>

      <DemoCard
        title="5 · 精密仪器光学阻尼旋钮"
        names="UiRotaryDial"
        code='<UiRotaryDial v-model="gain" :min="0" :max="100" unit=" dB" label="主通道增益" />'
      >
        <div class="form-stack">
          <div class="craft-dial-stage">
            <UiRotaryDial
              v-model="dialGain"
              :min="0"
              :max="100"
              :step="1"
              unit=" dB"
              label="主通道输入增益"
            />
          </div>
          <div class="ui-actions">
            <UiButton size="sm" variant="secondary" @click="dialGain = 24"
              >24 dB</UiButton
            >
            <UiButton size="sm" variant="secondary" @click="dialGain = 64"
              >64 dB</UiButton
            >
            <UiButton size="sm" variant="secondary" @click="dialGain = 88"
              >88 dB</UiButton
            >
          </div>
          <p class="muted small">
            支持指针圆周拖拽、方向键微调及 Home/End 极值跳转，完整具备 <code>role="slider"</code> 语义。
          </p>
        </div>
      </DemoCard>

      <DemoCard
        title="6 · 中段大字逐词聚光揭示"
        names="UiTaglineReveal"
        code='<UiTaglineReveal :text="copy" :progress="progress" max-width="640px" />'
      >
        <div class="form-stack">
          <UiTaglineReveal
            text="好设计把视觉语言、几何秩序与真实状态收进可复用资产，让每一次交付清晰克制。"
            max-width="640px"
            :progress="taglineProgress"
            label="设计理念逐词聚光揭示"
          />
          <UiSwitch
            v-model="taglineControlled"
            label="使用手动进度滑块（关闭后随页面滚动自动揭示）"
          />
          <UiSlider
            v-if="taglineControlled"
            v-model="taglineStep"
            label="揭示进度"
            :min="0"
            :max="100"
            unit="%"
          />
        </div>
      </DemoCard>

      <DemoCard
        title="7 · 物理拉绳开关与五形态波形加载器"
        names="UiPullCordSwitch, UiWaveLoader"
        code='<UiPullCordSwitch v-model="on" /><UiWaveLoader :variant="variant" show-pause-toggle />'
      >
        <div class="form-stack">
          <div class="ui-actions" style="align-items: center; gap: 14px">
            <UiPullCordSwitch v-model="cordLampOn" label="环境光开关" />
            <UiWaveLoader
              :variant="waveVariant"
              v-model:paused="wavePaused"
              show-pause-toggle
              :label="wavePaused ? '已暂停波形' : '合成层实时运行'"
            />
          </div>
          <div class="ui-actions">
            <UiButton
              v-for="v in (['bars', 'rings', 'orbit', 'pulse', 'heartbeat'] as const)"
              :key="v"
              size="sm"
              :variant="waveVariant === v ? 'primary' : 'secondary'"
              @click="waveVariant = v"
            >
              {{ v }}
            </UiButton>
          </div>
        </div>
      </DemoCard>

      <DemoCard
        title="8 · 弹性鼓胀滑块与 UI Moments 精选微交互板"
        names="UiElasticSlider"
        code='<UiElasticSlider v-model="level" unit="%" label="阻尼音量滑块" />'
      >
        <div class="form-stack">
          <UiElasticSlider
            v-model="elasticLevel"
            :min="0"
            :max="100"
            unit="%"
            label="弹性阻尼调节（拖拽至边缘外拉触发拉伸回弹）"
          />
          <div class="craft-moments-board" aria-label="UI Moments 微交互精选展板">
            <div class="craft-moment-tile">
              <span class="craft-moment-code">01 · CORD</span>
              <UiPullCordSwitch v-model="cordLampOn" label="拉绳" :cord-length="24" />
            </div>
            <div class="craft-moment-tile">
              <span class="craft-moment-code">02 · PULSE</span>
              <UiWaveLoader variant="rings" size="sm" label="呼吸环" />
            </div>
            <div class="craft-moment-tile">
              <span class="craft-moment-code">03 · SLOT</span>
              <UiSlotCounter :value="boardClicks" label="交互次数" />
              <UiButton size="sm" variant="secondary" @click="boardClicks += 1">+1</UiButton>
            </div>
            <div class="craft-moment-tile">
              <span class="craft-moment-code">04 · HEART</span>
              <UiWaveLoader variant="heartbeat" size="sm" label="72 bpm" />
            </div>
          </div>
        </div>
      </DemoCard>
    </div>
  </section>
</template>

<style scoped>
.craft-primitives-examples {
  display: grid;
  gap: 18px;
}

.craft-primitives-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 20px;
  border: 1px solid var(--ui-border);
  border-radius: var(--ui-panel-radius);
  background: var(--ui-surface);
}

.craft-primitives-header h2 {
  margin: 6px 0;
  font-size: 20px;
  font-weight: 600;
}

.craft-primitives-header p {
  margin: 0;
  max-width: 66ch;
  font-size: 13px;
  line-height: 1.7;
}

.craft-primitives-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

.craft-dither-preview {
  min-height: 168px;
  border-radius: var(--ui-radius);
  overflow: hidden;
}

.craft-dither-chip {
  display: inline-grid;
  gap: 2px;
  padding: 10px 14px;
  border-radius: var(--ui-radius);
  border: 1px solid var(--ui-border);
  background: var(--ui-surface);
  color: var(--ui-text);
  font-size: 12px;
}

.craft-dither-chip span {
  color: var(--ui-muted);
  font-size: 11px;
}

.craft-blur-stage {
  border: 1px solid var(--ui-border);
  border-radius: var(--ui-radius);
  background: var(--ui-soft);
  max-height: 176px;
  overflow: hidden;
}

.craft-blur-feed {
  display: grid;
  gap: 8px;
  padding: 12px;
}

.craft-blur-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 12px;
  border-radius: calc(var(--ui-radius) - 2px);
  border: 1px solid var(--ui-border);
  background: var(--ui-surface);
  font-size: 12px;
}

.craft-blur-row span {
  color: var(--ui-muted);
}

.craft-morph-stage {
  min-height: 84px;
  display: flex;
  align-items: flex-start;
}

.craft-morph-body {
  display: grid;
  gap: 10px;
  min-width: min(280px, 72vw);
}

.craft-slot-stage {
  padding: 18px 16px;
  border-radius: var(--ui-radius);
  border: 1px solid var(--ui-border);
  background: var(--ui-soft);
  font-size: 28px;
  font-weight: 600;
}

.craft-dial-stage {
  display: flex;
  justify-content: center;
  padding: 8px 0;
}

.craft-moments-board {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  padding: 10px;
  border-radius: var(--ui-radius);
  border: 1px solid var(--ui-border);
  background: color-mix(in srgb, var(--ui-soft) 75%, var(--ui-canvas));
}

.craft-moment-tile {
  display: grid;
  gap: 6px;
  align-content: start;
  padding: 10px;
  border-radius: calc(var(--ui-radius) - 2px);
  border: 1px solid var(--ui-border);
  background: var(--ui-surface);
  min-width: 0;
}

.craft-moment-code {
  font-family: var(--ui-font-mono);
  font-size: 11px;
  color: var(--ui-muted);
}

@media (max-width: 540px) {
  .craft-moments-board {
    grid-template-columns: 1fr;
  }
}
</style>
