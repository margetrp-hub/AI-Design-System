<script setup lang="ts">
import { ref } from "vue";
import {
  UiLiquidGlassDock,
  UiOpticalCommandBar,
  UiMagneticVernier,
  UiOrbitalMagnifier,
  UiLiquidMorphButton,
  UiGyroResonator,
  UiBadge,
  UiButton,
  UiSwitch,
  type MorphButtonPhase,
} from "@ai-design-system/ui";
import DemoCard from "../DemoCard.vue";

const paused = ref(false);
const dockLabel = ref("首页");
const activeCmd = ref("Search optical components");
const focalMm = ref(40.1);
const morphPhase = ref<MorphButtonPhase>("deploy");
</script>

<template>
  <section class="optical-examples" aria-label="WebGL2 光学与零 GC 画布组件">
    <div class="optical-header">
      <div>
        <span class="asset-kicker">WEBGL2 OPTICS · ZERO-GC CANVAS</span>
        <h2>光学折射与零分配精密交互</h2>
        <p class="asset-muted">
          静态 HiDPI 底图仅上传一次 GPU 纹理；片元着色器实时计算胶囊 SDF / 球面高度场凸透镜放大、RGB 1.12 / 1.00 / 0.88 色散与双方向菲涅尔亮边。
        </p>
      </div>
      <div class="optical-controls">
        <UiSwitch v-model="paused" label="暂停光学循环" />
        <UiBadge tone="info">{{ paused ? "已暂停" : "60fps 运行" }}</UiBadge>
      </div>
    </div>

    <div class="demo-grid">
      <DemoCard
        title="1 · 液态玻璃悬浮 Dock"
        names="UiLiquidGlassDock"
        code='<UiLiquidGlassDock :paused="paused" @select="(_, item) => selected = item.label" />'
      >
        <div class="form-stack">
          <UiLiquidGlassDock
            :paused="paused"
            @select="(_idx, item) => (dockLabel = item.label)"
          />
          <p class="muted small">
            禁用平面 blur；五次缓动滑行叠加最高 22% 速度拉伸、RGB 色散与双菲涅尔亮边。当前项：<code>{{ dockLabel }}</code>
          </p>
        </div>
      </DemoCard>

      <DemoCard
        title="2 · 光学扫光命令栏"
        names="UiOpticalCommandBar"
        code='<UiOpticalCommandBar :paused="paused" @command="(_, item) => cmd = item.cmd" />'
      >
        <div class="form-stack">
          <UiOpticalCommandBar
            :paused="paused"
            @command="(_idx, item) => (activeCmd = item.cmd)"
          />
          <p class="muted small">
            微点阵深黑画布，按圆角矩形精确弧长高速巡航天蓝至纯白渐变星芒与三拍节奏切换。当前指令：<code>{{ activeCmd }}</code>
          </p>
        </div>
      </DemoCard>

      <DemoCard
        title="3 · 精密磁吸游标尺"
        names="UiMagneticVernier"
        code='<UiMagneticVernier :paused="paused" @change="(mm) => focal = mm" />'
      >
        <div class="form-stack">
          <UiMagneticVernier
            :paused="paused"
            @change="(mm) => (focalMm = mm)"
          />
          <p class="muted small">
            49 根发丝刻度按高斯距离平滑拉长、增亮与磁力外推；支持水平拖拽与松手指数阻尼。当前读数：<code>{{ focalMm.toFixed(1) }} mm</code>
          </p>
        </div>
      </DemoCard>

      <DemoCard
        title="4 · 轨道光学放大镜"
        names="UiOrbitalMagnifier"
        code='<UiOrbitalMagnifier title="Optics" :paused="paused" />'
      >
        <div class="form-stack">
          <UiOrbitalMagnifier title="Optics" :paused="paused" />
          <p class="muted small">
            解析球面高度场实现中心凸透镜放大、RGB 1.12/1.00/0.88 边缘色散与动态投影；悬停可接管 8 字利萨如轨迹。
          </p>
        </div>
      </DemoCard>

      <DemoCard
        title="5 · 液态玻璃变形胶囊按钮"
        names="UiLiquidMorphButton"
        code='<UiLiquidMorphButton :phase="phase" :paused="paused" @phase-change="phase = $event" />'
      >
        <div class="form-stack">
          <UiLiquidMorphButton
            :phase="morphPhase"
            :paused="paused"
            @phase-change="morphPhase = $event"
          />
          <div class="ui-actions">
            <UiButton
              size="sm"
              :variant="morphPhase === 'deploy' ? 'primary' : 'secondary'"
              @click="morphPhase = 'deploy'"
              >Deploy</UiButton
            >
            <UiButton
              size="sm"
              :variant="morphPhase === 'syncing' ? 'primary' : 'secondary'"
              @click="morphPhase = 'syncing'"
              >Syncing</UiButton
            >
            <UiButton
              size="sm"
              :variant="morphPhase === 'complete' ? 'primary' : 'secondary'"
              @click="morphPhase = 'complete'"
              >Complete</UiButton
            >
          </div>
          <p class="muted small">
            点击胶囊或上方按钮以弹性过冲切换 Deploy → Syncing 液态波浪 → Complete 勾选光环。当前状态：<code>{{ morphPhase }}</code>
          </p>
        </div>
      </DemoCard>

      <DemoCard
        title="6 · 3D 陀螺光学谐振仪"
        names="UiGyroResonator"
        code='<UiGyroResonator :paused="paused" />'
      >
        <div class="form-stack">
          <UiGyroResonator :paused="paused" />
          <p class="muted small">
            预分配 Float32Array 零 GC 渲染三层轨道环、赤道刻度与 Z 轴景深彗尾光脉冲；指针悬停实时倾转 3D 视角并复位。
          </p>
        </div>
      </DemoCard>
    </div>
  </section>
</template>

<style>
.optical-examples {
  display: grid;
  gap: 16px;
}
.optical-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
}
.optical-header h2 {
  margin: 6px 0;
}
.optical-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}
</style>
