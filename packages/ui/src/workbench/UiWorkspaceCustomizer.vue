<script setup lang="ts">
import { computed, ref, watch } from "vue";
import UiButton from "../primitives/UiButton.vue";
import UiCheckbox from "../forms/UiCheckbox.vue";
import UiPopover from "../overlay/UiPopover.vue";

export interface WorkspaceSection {
  id: string;
  label: string;
  locked?: boolean;
  defaultHidden?: boolean;
}

const props = withDefaults(
  defineProps<{
    sections: ReadonlyArray<WorkspaceSection>;
    showDensity?: boolean;
    triggerLabel?: string;
    label?: string;
  }>(),
  {
    showDensity: true,
    triggerLabel: "自定义工作台",
    label: "自定义工作台布局",
  },
);

const visibleIds = defineModel<string[]>("visibleIds", { default: () => [] });
const order = defineModel<string[]>("order", { default: () => [] });
const density = defineModel<"comfortable" | "compact">("density", {
  default: "comfortable",
});
const emit = defineEmits<{ reset: [] }>();

const open = ref(false);
const draggingId = ref<string | null>(null);
const dragOverId = ref<string | null>(null);

function syncDefaults() {
  const valid = new Set(props.sections.map((s) => s.id));
  if (!order.value.length) {
    order.value = props.sections.map((s) => s.id);
  } else {
    const kept = order.value.filter((id) => valid.has(id));
    const added = props.sections.map((s) => s.id).filter((id) => !kept.includes(id));
    if (kept.length !== order.value.length || added.length) {
      order.value = [...kept, ...added];
    }
  }
  if (!visibleIds.value.length && props.sections.length) {
    visibleIds.value = props.sections
      .filter((s) => s.locked || !s.defaultHidden)
      .map((s) => s.id);
  }
}

watch(() => props.sections.map((s) => s.id).join("|"), syncDefaults, {
  immediate: true,
});

const orderedSections = computed(() => {
  const byId = new Map(props.sections.map((s) => [s.id, s]));
  const out: WorkspaceSection[] = [];
  for (const id of order.value) {
    const sec = byId.get(id);
    if (sec) out.push(sec);
  }
  for (const sec of props.sections) {
    if (!out.includes(sec)) out.push(sec);
  }
  return out;
});

const visibleCount = computed(
  () =>
    orderedSections.value.filter(
      (s) => s.locked || visibleIds.value.includes(s.id),
    ).length,
);

function toggleSection(sec: WorkspaceSection, checked: boolean | "indeterminate") {
  if (sec.locked) return;
  const on = checked === true;
  if (on) {
    if (!visibleIds.value.includes(sec.id)) {
      visibleIds.value = [...visibleIds.value, sec.id];
    }
  } else if (visibleCount.value > 1) {
    visibleIds.value = visibleIds.value.filter((id) => id !== sec.id);
  }
}

function moveSection(id: string, delta: -1 | 1) {
  const list = orderedSections.value.map((s) => s.id);
  const idx = list.indexOf(id);
  const nextIdx = idx + delta;
  if (idx < 0 || nextIdx < 0 || nextIdx >= list.length) return;
  const next = [...list];
  [next[idx], next[nextIdx]] = [next[nextIdx], next[idx]];
  order.value = next;
}

function dropSection(targetId: string) {
  const sourceId = draggingId.value;
  draggingId.value = null;
  dragOverId.value = null;
  if (!sourceId || sourceId === targetId) return;
  const list = orderedSections.value.map((s) => s.id);
  const from = list.indexOf(sourceId);
  const to = list.indexOf(targetId);
  if (from < 0 || to < 0) return;
  list.splice(from, 1);
  list.splice(to, 0, sourceId);
  order.value = list;
}

function resetLayout() {
  order.value = props.sections.map((s) => s.id);
  visibleIds.value = props.sections
    .filter((s) => s.locked || !s.defaultHidden)
    .map((s) => s.id);
  density.value = "comfortable";
  emit("reset");
}
</script>

<template>
  <div class="ui-ws-customizer">
    <UiPopover v-model:open="open" :label="label" side="bottom" align="end">
      <template #trigger>
        <UiButton size="sm" variant="secondary">
          {{ triggerLabel }} {{ visibleCount }}/{{ sections.length }}
        </UiButton>
      </template>
      <div class="ui-ws-customizer-panel">
        <div class="ui-ws-customizer-head">
          <span>已显示 {{ visibleCount }}/{{ sections.length }} 个模块</span>
          <UiButton size="sm" variant="ghost" @click="resetLayout">恢复默认</UiButton>
        </div>

        <div v-if="showDensity" class="ui-ws-customizer-density" role="group" aria-label="布局密度">
          <button
            type="button"
            :aria-pressed="density === 'comfortable'"
            @click="density = 'comfortable'"
          >
            舒展布局
          </button>
          <button
            type="button"
            :aria-pressed="density === 'compact'"
            @click="density = 'compact'"
          >
            紧凑布局
          </button>
        </div>

        <ul class="ui-ws-customizer-list">
          <li
            v-for="(sec, idx) in orderedSections"
            :key="sec.id"
            class="ui-ws-customizer-row"
            draggable="true"
            :data-drag-over="dragOverId === sec.id || undefined"
            @dragstart="draggingId = sec.id"
            @dragover.prevent="dragOverId = sec.id"
            @dragleave="dragOverId = dragOverId === sec.id ? null : dragOverId"
            @drop.prevent="dropSection(sec.id)"
            @dragend="draggingId = null; dragOverId = null"
          >
            <UiCheckbox
              :model-value="sec.locked || visibleIds.includes(sec.id)"
              :label="sec.label"
              :disabled="sec.locked || (visibleIds.includes(sec.id) && visibleCount <= 1)"
              @update:model-value="toggleSection(sec, $event)"
            />
            <span class="ui-ws-customizer-move">
              <button
                type="button"
                :disabled="idx === 0"
                :aria-label="`上移 ${sec.label}`"
                @click="moveSection(sec.id, -1)"
              >
                ↑
              </button>
              <button
                type="button"
                :disabled="idx === orderedSections.length - 1"
                :aria-label="`下移 ${sec.label}`"
                @click="moveSection(sec.id, 1)"
              >
                ↓
              </button>
            </span>
          </li>
        </ul>
      </div>
    </UiPopover>
  </div>
</template>
