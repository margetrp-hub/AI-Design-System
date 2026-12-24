<script setup lang="ts">
import { onBeforeUnmount, onMounted } from "vue";

export interface FamilyDrawerViewMeta {
  id: string;
  title: string;
}

const open = defineModel<boolean>("open", { default: false });
const activeView = defineModel<string>("activeView", { default: "" });

withDefaults(
  defineProps<{
    title?: string;
    views?: ReadonlyArray<FamilyDrawerViewMeta>;
    canGoBack?: boolean;
  }>(),
  {
    title: "工作区面板",
    views: () => [],
    canGoBack: false,
  },
);

const emit = defineEmits<{ back: [] }>();

function onKeyDown(ev: KeyboardEvent) {
  if (open.value && ev.key === "Escape") {
    ev.stopPropagation();
    open.value = false;
  }
}

onMounted(() => window.addEventListener("keydown", onKeyDown));
onBeforeUnmount(() => window.removeEventListener("keydown", onKeyDown));
</script>

<template>
  <div
    v-if="open"
    class="ui-family-drawer-backdrop"
    role="presentation"
    @click.self="open = false"
  >
    <section class="ui-family-drawer-sheet" role="dialog" aria-modal="true" :aria-label="title">
      <div class="ui-family-drawer-grab" aria-hidden="true" />
      <header class="ui-family-drawer-head">
        <div class="ui-family-drawer-title-wrap">
          <button
            v-if="canGoBack"
            type="button"
            class="ui-family-drawer-icon-btn"
            aria-label="返回上一级"
            @click="emit('back')"
          >
            ‹
          </button>
          <strong class="ui-family-drawer-title">{{ title }}</strong>
        </div>
        <button
          type="button"
          class="ui-family-drawer-icon-btn"
          aria-label="关闭抽屉"
          @click="open = false"
        >
          ×
        </button>
      </header>

      <div v-if="views.length > 1" class="ui-family-drawer-tabs" role="tablist" aria-label="切换面板视图">
        <button
          v-for="view in views"
          :key="view.id"
          type="button"
          role="tab"
          :aria-selected="view.id === (activeView || views[0]?.id)"
          class="ui-family-drawer-tab"
          @click="activeView = view.id"
        >
          {{ view.title }}
        </button>
      </div>

      <div :key="activeView || 'body'" class="ui-family-drawer-body">
        <slot />
      </div>
    </section>
  </div>
</template>
