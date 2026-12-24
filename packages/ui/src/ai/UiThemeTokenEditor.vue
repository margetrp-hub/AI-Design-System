<script setup lang="ts">
import { computed, ref, watch } from "vue";

export interface ThemeTokenField {
  key: string;
  label: string;
  cssVar?: string;
  fallback?: string;
}

export interface ThemeTokenPreset {
  id: string;
  label: string;
  swatch?: string;
  tokens: Record<string, string>;
}

// Token exception: this editor edits raw hex values (native color inputs
// cannot take var(--ui-*)), so the default field values and preset swatches
// below are palette *data*, not component usage colors. Repeated defaults
// are named once here; every other literal lives in the preset table.
const THEME_EDITOR_DEFAULTS = Object.freeze({
  canvas: "#ffffff",
  sidebar: "#f4f4f5",
  surface: "#ffffff",
  text: "#18181b",
  accent: "#18181b",
  border: "#e4e4e7",
});
const THEME_EDITOR_FALLBACK = THEME_EDITOR_DEFAULTS.accent;

const DEFAULT_FIELDS: ReadonlyArray<ThemeTokenField> = [
  { key: "canvas", label: "画布底色", cssVar: "--ui-bg", fallback: THEME_EDITOR_DEFAULTS.canvas },
  { key: "sidebar", label: "侧栏底色", cssVar: "--ui-soft", fallback: THEME_EDITOR_DEFAULTS.sidebar },
  { key: "surface", label: "卡片表面", cssVar: "--ui-surface", fallback: THEME_EDITOR_DEFAULTS.surface },
  { key: "text", label: "正文文字", cssVar: "--ui-text", fallback: THEME_EDITOR_DEFAULTS.text },
  { key: "accent", label: "强调主色", cssVar: "--ui-primary", fallback: THEME_EDITOR_DEFAULTS.accent },
  { key: "border", label: "描边分隔", cssVar: "--ui-border", fallback: THEME_EDITOR_DEFAULTS.border },
];

const DEFAULT_PRESETS: ReadonlyArray<ThemeTokenPreset> = [
  {
    id: "ink",
    label: "墨界 Ink",
    swatch: THEME_EDITOR_DEFAULTS.accent,
    tokens: { ...THEME_EDITOR_DEFAULTS },
  },
  {
    id: "paper",
    label: "宣纸 Paper",
    swatch: "#8c6d46",
    tokens: { canvas: "#f8f5ef", sidebar: "#efe9de", surface: "#fffdf9", text: "#2c241b", accent: "#8c6d46", border: "#e2d8c8" },
  },
  {
    id: "frost-gold",
    label: "霜降黑金",
    swatch: "#d9b65b",
    tokens: { canvas: "#0d1016", sidebar: "#131722", surface: "#181d2b", text: "#eef2f8", accent: "#d9b65b", border: "#2a3142" },
  },
  {
    id: "liquid",
    label: "液态晴空",
    swatch: "#0ea5e9",
    tokens: { canvas: "#f4f8fc", sidebar: "#eaf2fa", surface: THEME_EDITOR_DEFAULTS.surface, text: "#0f172a", accent: "#0ea5e9", border: "#d6e4f0" },
  },
  {
    id: "matcha",
    label: "抹茶竹韵",
    swatch: "#2f6f4e",
    tokens: { canvas: "#f4f7f4", sidebar: "#e8efe9", surface: THEME_EDITOR_DEFAULTS.surface, text: "#1c2a22", accent: "#2f6f4e", border: "#d2dfd6" },
  },
];

function hexContrastInk(hex: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec((hex || "").trim());
  if (!m) return THEME_EDITOR_DEFAULTS.canvas;
  const n = parseInt(m[1], 16);
  const lum = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return lum > 0.6 ? THEME_EDITOR_FALLBACK : THEME_EDITOR_DEFAULTS.canvas;
}

const props = withDefaults(
  defineProps<{
    modelValue?: Record<string, string>;
    title?: string;
    fields?: ReadonlyArray<ThemeTokenField>;
    presets?: ReadonlyArray<ThemeTokenPreset>;
    showLivePreview?: boolean;
    previewTitle?: string;
    previewDescription?: string;
    tryonLabel?: string;
    exportLabel?: string;
    resetLabel?: string;
    showTryon?: boolean;
    showExport?: boolean;
    label?: string;
  }>(),
  {
    title: "可视化调色台",
    showLivePreview: true,
    previewTitle: "实时令牌预览",
    previewDescription: "即时核对底色、侧栏、卡片表面、正文与强调主色对比层级。",
    tryonLabel: "实时试穿",
    exportLabel: "导出令牌",
    resetLabel: "重置",
    showTryon: true,
    showExport: true,
    label: "可视化主题令牌编辑器",
  },
);

const emit = defineEmits<{
  "update:modelValue": [tokens: Record<string, string>];
  preset: [preset: ThemeTokenPreset];
  tryon: [tokens: Record<string, string>];
  export: [tokens: Record<string, string>];
  reset: [tokens: Record<string, string>];
}>();

const resolvedFields = computed(() =>
  props.fields && props.fields.length ? props.fields : DEFAULT_FIELDS,
);
const resolvedPresets = computed(() =>
  props.presets && props.presets.length ? props.presets : DEFAULT_PRESETS,
);

function buildDefaultTokens(): Record<string, string> {
  const base: Record<string, string> = {};
  for (const field of resolvedFields.value) {
    base[field.key] = field.fallback || THEME_EDITOR_FALLBACK;
  }
  return base;
}

const internal = ref<Record<string, string>>({
  ...buildDefaultTokens(),
  ...(props.modelValue || {}),
});

watch(
  () => props.modelValue,
  (next) => {
    if (next) internal.value = { ...buildDefaultTokens(), ...next };
  },
  { deep: true },
);

const currentTokens = computed<Record<string, string>>(() =>
  props.modelValue ? { ...buildDefaultTokens(), ...props.modelValue } : internal.value,
);

const activePresetId = computed(() => {
  const cur = currentTokens.value;
  for (const preset of resolvedPresets.value) {
    const keys = Object.keys(preset.tokens);
    if (
      keys.length &&
      keys.every((k) => (cur[k] || "").toLowerCase() === preset.tokens[k].toLowerCase())
    ) {
      return preset.id;
    }
  }
  return "";
});

function commit(next: Record<string, string>) {
  if (!props.modelValue) internal.value = next;
  emit("update:modelValue", next);
}

function updateToken(key: string, value: string) {
  commit({ ...currentTokens.value, [key]: value });
}

function applyPreset(preset: ThemeTokenPreset) {
  const next = { ...currentTokens.value, ...preset.tokens };
  commit(next);
  emit("preset", preset);
}

function handleReset() {
  const next = buildDefaultTokens();
  commit(next);
  emit("reset", next);
}

const previewStyle = computed(() => {
  const cur = currentTokens.value;
  const accent = cur.accent || THEME_EDITOR_FALLBACK;
  return {
    "--ui-te-canvas": cur.canvas || THEME_EDITOR_DEFAULTS.canvas,
    "--ui-te-sidebar": cur.sidebar || THEME_EDITOR_DEFAULTS.sidebar,
    "--ui-te-surface": cur.surface || THEME_EDITOR_DEFAULTS.surface,
    "--ui-te-text": cur.text || THEME_EDITOR_DEFAULTS.text,
    "--ui-te-accent": accent,
    "--ui-te-accent-ink": hexContrastInk(accent),
    "--ui-te-border": cur.border || THEME_EDITOR_DEFAULTS.border,
  } as Record<string, string>;
});
</script>

<template>
  <section class="ui-token-editor" :aria-label="label">
    <header class="ui-token-editor-head">
      <h3 class="ui-token-editor-title">{{ title }}</h3>
      <div class="ui-token-editor-presets" role="group" aria-label="快捷主题预设">
        <button
          v-for="preset in resolvedPresets"
          :key="preset.id"
          type="button"
          class="ui-token-preset-chip"
          :aria-pressed="activePresetId === preset.id ? 'true' : 'false'"
          @click="applyPreset(preset)"
        >
          <span
            class="ui-token-preset-swatch"
            :style="{ background: preset.swatch || preset.tokens.accent || THEME_EDITOR_FALLBACK }"
            aria-hidden="true"
          />
          <span>{{ preset.label }}</span>
        </button>
      </div>
    </header>

    <div class="ui-token-editor-grid">
      <label
        v-for="field in resolvedFields"
        :key="field.key"
        class="ui-token-color-ctl"
      >
        <input
          type="color"
          :aria-label="field.label"
          :value="currentTokens[field.key] || field.fallback || THEME_EDITOR_FALLBACK"
          @input="updateToken(field.key, ($event.target as HTMLInputElement).value)"
        />
        <span class="ui-token-color-meta">
          <span>{{ field.label }}</span>
          <code>{{ (currentTokens[field.key] || field.fallback || THEME_EDITOR_FALLBACK).toUpperCase() }}</code>
        </span>
      </label>
    </div>

    <div
      v-if="showLivePreview"
      class="ui-token-preview"
      :style="previewStyle"
      aria-label="令牌对比度实时沙箱"
    >
      <div class="ui-token-preview-rail" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div class="ui-token-preview-stage">
        <div class="ui-token-preview-card">
          <div class="ui-token-preview-card-head">
            <strong>{{ previewTitle }}</strong>
            <span class="ui-token-preview-pill">主按钮</span>
          </div>
          <p>{{ previewDescription }}</p>
        </div>
      </div>
    </div>

    <footer class="ui-token-editor-foot">
      <button type="button" class="ui-ai-btn" data-variant="ghost" @click="handleReset">
        {{ resetLabel }}
      </button>
      <div class="ui-token-editor-presets">
        <button
          v-if="showExport"
          type="button"
          class="ui-ai-btn"
          @click="emit('export', { ...currentTokens })"
        >
          {{ exportLabel }}
        </button>
        <button
          v-if="showTryon"
          type="button"
          class="ui-ai-btn"
          data-variant="primary"
          @click="emit('tryon', { ...currentTokens })"
        >
          {{ tryonLabel }}
        </button>
      </div>
    </footer>
  </section>
</template>
