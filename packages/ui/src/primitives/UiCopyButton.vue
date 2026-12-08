<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from "vue";
import UiButton from "./UiButton.vue";
const props = withDefaults(defineProps<{ text: string; label?: string }>(), {
  label: "复制",
});
const emit = defineEmits<{ copied: []; error: [error: unknown] }>();
const state = ref<"idle" | "copying" | "copied" | "error">("idle");
let timer: ReturnType<typeof setTimeout> | undefined,
  revision = 0,
  mounted = true;
watch(
  () => props.text,
  () => {
    revision++;
    clearTimeout(timer);
    state.value = "idle";
  },
);
onBeforeUnmount(() => {
  mounted = false;
  clearTimeout(timer);
});
async function copy() {
  if (state.value === "copying") return;
  const current = ++revision;
  clearTimeout(timer);
  state.value = "copying";
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(props.text);
    } else if (typeof document !== "undefined" && typeof document.execCommand === "function") {
      const ta = document.createElement("textarea");
      ta.value = props.text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      if (!ok) throw new Error("Fallback copy command failed");
    } else {
      throw new Error("Clipboard unavailable");
    }
    if (!mounted || current !== revision) return;
    state.value = "copied";
    emit("copied");
    timer = setTimeout(() => {
      state.value = "idle";
    }, 2000);
  } catch (error) {
    if (mounted && current === revision) {
      state.value = "error";
      emit("error", error);
    }
  }
}
</script>
<template>
  <span class="ui-copy" :data-state="state"
    ><UiButton :loading="state === 'copying'" @click="copy"
      ><svg
        v-if="state !== 'copying'"
        class="ui-copy-icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <polyline v-if="state === 'copied'" points="20 6 9 17 4 12" />
        <path v-else-if="state === 'error'" d="M21 12a9 9 0 1 1-2.64-6.36M21 3v6h-6" />
        <template v-else>
          <rect x="9" y="9" width="13" height="13" rx="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </template></svg>{{
        state === "copied" ? "已复制" : state === "error" ? "重试复制" : label
      }}</UiButton
    ><span class="ui-sr-only" role="status">{{
      state === "copied"
        ? "复制成功"
        : state === "error"
          ? "复制失败，请重试或手动复制"
          : ""
    }}</span></span
  >
</template>
