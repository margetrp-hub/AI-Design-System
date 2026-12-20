<script setup lang="ts">
import { computed } from "vue";
import { computeWordDiff } from "@ai-design-system/effects";

export interface CritiqueHistoryItem {
  round: number;
  score: number;
}

export type CritiqueStatus = "critiquing" | "passed" | "needs-tune" | "error";

const props = withDefaults(
  defineProps<{
    round?: number;
    status?: CritiqueStatus;
    title?: string;
    score?: number;
    targetScore?: number;
    history?: ReadonlyArray<CritiqueHistoryItem>;
    summary?: string;
    issues?: ReadonlyArray<string>;
    suggestions?: ReadonlyArray<string>;
    originalText?: string;
    tunedText?: string;
    tunedLabel?: string;
    issuesTitle?: string;
    suggestionsTitle?: string;
    applyLabel?: string;
    rerunLabel?: string;
    dismissLabel?: string;
    errorMessage?: string;
    label?: string;
  }>(),
  {
    round: 1,
    targetScore: 85,
    history: () => [],
    issues: () => [],
    suggestions: () => [],
    tunedLabel: "调优后提示词",
    issuesTitle: "发现问题",
    suggestionsTitle: "改进建议",
    applyLabel: "采纳优化",
    rerunLabel: "采纳并重跑",
    dismissLabel: "收起诊断",
    label: "AI 审片与调优诊断",
  },
);

const emit = defineEmits<{
  apply: [rerun: boolean];
  dismiss: [];
}>();

const resolvedStatus = computed<CritiqueStatus>(() => {
  if (props.status) return props.status;
  if (props.errorMessage && props.score === undefined) return "error";
  if (typeof props.score === "number" && props.score >= props.targetScore) {
    return "passed";
  }
  return "needs-tune";
});

const headingText = computed(() => {
  if (props.title) return props.title;
  if (resolvedStatus.value === "critiquing") return "AI 审片中...";
  if (resolvedStatus.value === "error") return props.errorMessage || "评审异常";
  return resolvedStatus.value === "passed" ? "已达标" : "待优化";
});

const scoreTone = computed(() => {
  if (resolvedStatus.value === "passed") return "success";
  if (resolvedStatus.value === "error") return "danger";
  return "warning";
});

const historyText = computed(() =>
  props.history.length > 1
    ? props.history.map((item) => `R${item.round}:${item.score}`).join(" / ")
    : "",
);

const diffParts = computed(() => {
  const before = (props.originalText || "").trim();
  const after = (props.tunedText || "").trim();
  if (!before || !after || before === after) return null;
  return computeWordDiff(before, after);
});
</script>

<template>
  <section
    class="ui-critique-card"
    :data-status="resolvedStatus"
    aria-live="polite"
    :aria-label="label"
  >
    <header class="ui-critique-head">
      <div class="ui-critique-title-group">
        <span class="ui-critique-round">R{{ round }}</span>
        <strong class="ui-critique-heading">{{ headingText }}</strong>
        <span v-if="historyText" class="ui-critique-trail">{{ historyText }}</span>
      </div>
      <div class="ui-critique-head-right">
        <span v-if="typeof score === 'number'" class="ui-badge" :data-tone="scoreTone">
          {{ score }} 分
        </span>
        <button
          type="button"
          class="ui-ai-btn"
          data-variant="ghost"
          :aria-label="dismissLabel"
          @click="emit('dismiss')"
        >
          {{ dismissLabel }}
        </button>
      </div>
    </header>

    <p v-if="summary" class="ui-critique-summary">{{ summary }}</p>

    <div v-if="issues.length || suggestions.length" class="ui-critique-lists">
      <div v-if="issues.length" class="ui-critique-list-block">
        <span class="ui-critique-list-title">{{ issuesTitle }}</span>
        <ul>
          <li v-for="(item, idx) in issues" :key="`${idx}-${item}`">{{ item }}</li>
        </ul>
      </div>
      <div v-if="suggestions.length" class="ui-critique-list-block">
        <span class="ui-critique-list-title">{{ suggestionsTitle }}</span>
        <ul>
          <li v-for="(item, idx) in suggestions" :key="`${idx}-${item}`">{{ item }}</li>
        </ul>
      </div>
    </div>

    <div v-if="tunedText" class="ui-critique-diff-wrap">
      <span class="ui-critique-list-title">{{ tunedLabel }}</span>
      <p class="ui-critique-diff-box">
        <template v-if="diffParts">
          <template v-for="(part, idx) in diffParts" :key="idx">
            <ins v-if="part.type === 'added'" class="ui-critique-diff-add">{{ part.text }}</ins>
            <del v-else-if="part.type === 'removed'" class="ui-critique-diff-del">{{ part.text }}</del>
            <span v-else>{{ part.text }}</span>
          </template>
        </template>
        <template v-else>{{ tunedText }}</template>
      </p>
      <div class="ui-critique-actions">
        <button type="button" class="ui-ai-btn" @click="emit('apply', false)">
          {{ applyLabel }}
        </button>
        <button
          type="button"
          class="ui-ai-btn"
          data-variant="primary"
          @click="emit('apply', true)"
        >
          {{ rerunLabel }}
        </button>
      </div>
    </div>
  </section>
</template>
