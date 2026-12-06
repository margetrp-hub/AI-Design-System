<script setup lang="ts">
import { computed, ref } from "vue";
import { useUiLocale } from "../core/theme";

export interface VoiceOption {
  id: string;
  name: string;
  locale?: string;
  accent?: string;
  style?: string;
  description?: string;
  sampleText?: string;
}

const props = withDefaults(
  defineProps<{
    voices: ReadonlyArray<VoiceOption>;
    modelValue?: string;
    previewingId?: string | null;
    filterLocale?: string;
    showLocaleFilter?: boolean;
    label?: string;
  }>(),
  {
    showLocaleFilter: true,
    previewingId: null,
  },
);

const emit = defineEmits<{
  (e: "update:modelValue", id: string): void;
  (e: "preview", id: string): void;
  (e: "stop-preview", id: string): void;
}>();

const { t } = useUiLocale();
const internalLocaleFilter = ref("all");
const activeLocaleFilter = computed(() => props.filterLocale ?? internalLocaleFilter.value);
const availableLocales = computed(() => {
  const seen = new Set<string>();
  for (const voice of props.voices) {
    if (voice.locale) seen.add(voice.locale);
  }
  return [...seen];
});
const filteredVoices = computed(() => {
  if (activeLocaleFilter.value === "all") return props.voices;
  return props.voices.filter((voice) => voice.locale === activeLocaleFilter.value);
});
const resolvedLabel = computed(() => props.label ?? t("voice.pickerLabel"));
const togglePreview = (id: string) => {
  if (props.previewingId === id) {
    emit("stop-preview", id);
  } else {
    emit("preview", id);
  }
};
</script>

<template>
  <section class="ui-voice-picker" :aria-label="resolvedLabel">
    <div
      v-if="showLocaleFilter && availableLocales.length > 0"
      class="ui-voice-picker-filters"
      role="group"
      :aria-label="t('voice.localeFilterLabel')"
    >
      <button
        type="button"
        class="ui-seg-btn"
        :aria-pressed="activeLocaleFilter === 'all'"
        @click="internalLocaleFilter = 'all'"
      >
        {{ t("voice.allLocales") }}
      </button>
      <button
        v-for="loc in availableLocales"
        :key="loc"
        type="button"
        class="ui-seg-btn"
        :aria-pressed="activeLocaleFilter === loc"
        @click="internalLocaleFilter = loc"
      >
        {{ loc }}
      </button>
    </div>

    <div v-if="filteredVoices.length === 0" class="ui-voice-picker-empty" role="status">
      {{ t("voice.emptyVoices") }}
    </div>

    <div v-else class="ui-voice-picker-grid" role="list">
      <article
        v-for="voice in filteredVoices"
        :key="voice.id"
        class="ui-voice-card"
        :data-selected="modelValue === voice.id ? 'true' : 'false'"
        role="listitem"
      >
        <button
          type="button"
          class="ui-voice-card-select"
          :aria-pressed="modelValue === voice.id"
          @click="emit('update:modelValue', voice.id)"
        >
          <div class="ui-voice-card-head">
            <strong>{{ voice.name }}</strong>
            <span v-if="voice.locale" class="ui-badge" data-tone="neutral">
              {{ voice.locale }}
            </span>
            <span v-if="modelValue === voice.id" class="ui-badge" data-tone="success">
              {{ t("voice.selected") }}
            </span>
          </div>
          <p v-if="voice.style || voice.accent || voice.description" class="ui-voice-card-meta">
            {{ [voice.style, voice.accent, voice.description].filter(Boolean).join(" · ") }}
          </p>
          <small v-if="voice.sampleText" class="ui-voice-card-sample">
            {{ t("voice.sampleLabel") }}：{{ voice.sampleText }}
          </small>
        </button>

        <button
          type="button"
          class="ui-voice-preview-btn"
          :aria-pressed="previewingId === voice.id"
          :aria-label="`${previewingId === voice.id ? t('voice.stopPreview') : t('voice.preview')} ${voice.name}`"
          @click="togglePreview(voice.id)"
        >
          {{ previewingId === voice.id ? t("voice.stopPreview") : t("voice.preview") }}
        </button>
      </article>
    </div>
  </section>
</template>
