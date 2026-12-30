<script setup lang="ts">
import { computed, ref } from "vue";
import "@ai-design-system/styles/studio.css";
import {
  UiStudioScene,
  UiStudioAvatar,
  UiStudioWorkbench,
  UiWordSwitch,
  UiFoldedNote,
  UiButton,
  UiCopyButton,
  type StudioMember,
} from "@ai-design-system/ui";

const members: StudioMember[] = [
  { id: "fern", name: "小苔", role: "整理灵感", color: "sage", state: "working" },
  { id: "clay", name: "陶陶", role: "打磨细节", color: "coral", state: "idle" },
  { id: "cloud", name: "云仔", role: "观察变化", color: "sky", state: "working" },
  { id: "grain", name: "麦粒", role: "午后小憩", color: "sand", state: "resting" },
];
const selectedId = ref("fern"),
  paused = ref(false),
  notes = ref<Record<string, string>>({}),
  notice = ref("");
const selected = computed(() =>
  members.find((m) => m.id === selectedId.value)!,
);
const code = `import { UiStudioScene, UiStudioAvatar } from '@ai-design-system/ui/studio'\nimport '@ai-design-system/ui/tokens.css'\nimport '@ai-design-system/ui/core.css'\nimport '@ai-design-system/ui/studio.css'\n\n<UiStudioScene :members="members" :selected-id="selectedId"\n  @select="selectedId = $event.id" />`;
</script>
<template>
  <div class="asset-stack">
    <div class="catalog-subbar" data-demo-names="UiWordSwitch">
      <div class="catalog-subbar-meta">
        <h2 class="catalog-subbar-title">栖间 Studio</h2>
        <span class="catalog-subbar-desc"
          ><UiWordSwitch :words="['灵感', '专注', '好奇心']" :paused="paused"
        /></span>
      </div>
      <UiButton size="sm" @click="paused = !paused">{{
        paused ? "播放文字" : "暂停文字"
      }}</UiButton>
    </div>
    <UiStudioWorkbench data-demo-names="UiStudioWorkbench UiStudioScene UiStudioAvatar" title="栖间创作室">
      <template #header
        ><div class="studio-wordmark">
          <span>⌑</span><strong>栖间 / Studio 01</strong>
        </div>
        <small class="asset-muted">4 角色</small></template
      >
      <UiStudioScene
        :members="members"
        :selected-id="selectedId"
        @select="
          selectedId = $event.id;
          notice = '';
        "
      />
      <template #inspector
        ><div class="studio-inspector">
          <UiStudioAvatar
            :name="selected.name"
            :color="selected.color"
            :state="selected.state"
            :size="104"
          /><span class="asset-kicker">COMPANION</span>
          <h3>{{ selected.name }}</h3>
          <p>{{ selected.role }}</p>
          <hr />
          <label
            >给{{ selected.name }}的便签<textarea
              v-model="notes[selected.id]"
              rows="3"
              placeholder="按角色独立保留"
            /></label
          ><UiButton @click="notice = '已保留便签'"
            >保留便签</UiButton
          >
          <p v-if="notice" role="status" class="asset-muted">{{ notice }}</p>
        </div></template
      >
    </UiStudioWorkbench>
    <div class="studio-notes" data-demo-names="UiFoldedNote">
      <UiFoldedNote title="形状先于配色" label="NOTE / 01"
        >几何结构与留白决定空间气质。<template #detail
          >同一色板下比较几何与材质层级。</template
        ></UiFoldedNote
      ><UiFoldedNote title="按角色保持草稿" label="NOTE / 02"
        >切换工位保留各自便签。<template #detail
          >键盘可达，开启减少动态自动静止。</template
        ></UiFoldedNote
      >
    </div>
    <details class="overview-disclosure">
      <summary class="overview-disclosure-summary">
        <span>场景接入代码</span>
        <small>studio.css</small>
      </summary>
      <div class="asset-code-row" style="margin-top: 10px">
        <pre class="code-block"><code>{{ code }}</code></pre>
        <UiCopyButton :text="code" label="复制代码" />
      </div>
    </details>
  </div>
</template>
<style scoped>
.studio-wordmark {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
}
.studio-wordmark > span {
  font-size: 30px;
  color: var(--ui-accent);
}
.studio-inspector {
  display: grid;
  gap: 10px;
  justify-items: start;
}
.studio-inspector h3 {
  font-size: 24px;
  font-weight: 550;
  margin: 0;
}
.studio-inspector p {
  margin: 0;
  font-size: 13px;
  color: var(--ui-muted);
}
.studio-inspector hr {
  width: 100%;
  border: 0;
  border-top: 1px solid var(--ui-border);
  margin: 8px 0;
}
.studio-inspector label {
  display: grid;
  gap: 8px;
  font-size: 12px;
  width: 100%;
}
.studio-inspector textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 10px;
  background: var(--ui-surface);
  border: 1px solid var(--ui-border);
  border-radius: 8px;
  color: var(--ui-text);
  font: inherit;
  resize: vertical;
}
.studio-notes {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
}
@media (max-width: 650px) {
  .studio-notes {
    grid-template-columns: 1fr;
  }
}
</style>
