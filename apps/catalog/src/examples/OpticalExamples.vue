<script setup lang="ts">
import { ref } from "vue";
import "@ai-design-system/styles/effects.css";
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
    <div class="catalog-subbar">
      <h2 class="catalog-subbar-title">WebGL2 光学透镜</h2>
      <div class="optical-controls">
        <UiSwitch v-model="paused" label="暂停循环" />
        <UiBadge tone="info">{{ paused ? "已暂停" : "60fps" }}</UiBadge>
      </div>
    </div>

    <div class="demo-grid">
      <DemoCard
        title="1 · 液态玻璃 Dock"
        names="UiLiquidGlassDock"
        code='<UiLiquidGlassDock :paused="paused" @select="(_, item) => selected = item.label" />'
      >
        <div class="form-stack">
          <UiLiquidGlassDock
            :paused="paused"
            @select="(_idx, item) => (dockLabel = item.label)"
          />
          <code class="small muted">{{ dockLabel }}</code>
        </div>
      </DemoCard>

      <DemoCard
        title="2 · 扫光命令栏"
        names="UiOpticalCommandBar"
        code='<UiOpticalCommandBar :paused="paused" @command="(_, item) => cmd = item.cmd" />'
      >
        <div class="form-stack">
          <UiOpticalCommandBar
            :paused="paused"
            @command="(_idx, item) => (activeCmd = item.cmd)"
          />
          <code class="small muted">{{ activeCmd }}</code>
        </div>
      </DemoCard>

      <DemoCard
        title="3 · 磁吸游标尺"
        names="UiMagneticVernier"
        code='<UiMagneticVernier :paused="paused" @change="(mm) => focal = mm" />'
      >
        <div class="form-stack">
          <UiMagneticVernier
            :paused="paused"
            @change="(mm) => (focalMm = mm)"
          />
          <code class="small muted">{{ focalMm.toFixed(1) }} mm</code>
        </div>
      </DemoCard>

      <DemoCard
        title="4 · 轨道光学放大镜"
        names="UiOrbitalMagnifier"
        code='<UiOrbitalMagnifier title="Optics" :paused="paused" />'
      >
        <UiOrbitalMagnifier title="Optics" :paused="paused" />
      </DemoCard>

      <DemoCard
        title="5 · 液态变形胶囊"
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
        </div>
      </DemoCard>

      <DemoCard
        title="6 · 3D 陀螺谐振仪"
        names="UiGyroResonator"
        code='<UiGyroResonator :paused="paused" />'
      >
        <UiGyroResonator :paused="paused" />
      </DemoCard>
    </div>
  </section>
</template>

<style scoped>
.optical-examples {
  display: grid;
  gap: 16px;
  min-width: 0;
}
.optical-examples .demo-grid > * {
  min-width: 0;
}
.optical-controls {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
</style>
