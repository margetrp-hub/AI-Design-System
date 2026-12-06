<script setup lang="ts">
import { computed } from "vue";
import { useUiLocale } from "../core/theme";
import UiPresenceOrb, { type PresenceOrbState } from "./UiPresenceOrb.vue";

const props = withDefaults(
  defineProps<{
    state?: PresenceOrbState;
    level?: number;
    durationLabel?: string;
    voiceName?: string;
    muted?: boolean;
    speakerMuted?: boolean;
    rate?: number;
    rates?: ReadonlyArray<number>;
    label?: string;
  }>(),
  {
    state: "listening",
    level: 0.35,
    muted: false,
    speakerMuted: false,
    rate: 1,
    rates: () => [0.85, 1, 1.25, 1.5],
  },
);

const emit = defineEmits<{
  (e: "toggle-mute"): void;
  (e: "toggle-speaker"): void;
  (e: "update:rate", nextRate: number): void;
  (e: "end-call"): void;
}>();

const { t } = useUiLocale();
const resolvedLabel = computed(() => props.label ?? t("voice.callBarLabel"));

const cycleRate = () => {
  const list = props.rates.length ? props.rates : [1];
  const idx = list.indexOf(props.rate);
  const next = list[(idx + 1) % list.length];
  emit("update:rate", next);
};
</script>

<template>
  <section class="ui-voice-call-bar" :aria-label="resolvedLabel">
    <div class="ui-voice-call-status">
      <UiPresenceOrb :state="state" :level="level" size="sm" compact />
      <strong v-if="voiceName" class="ui-voice-call-name">{{ voiceName }}</strong>
      <small v-if="durationLabel" class="ui-voice-call-duration ui-tabular-nums">
        {{ durationLabel }}
      </small>
    </div>

    <div class="ui-voice-call-controls">
      <button
        type="button"
        class="ui-voice-call-btn"
        :aria-pressed="muted"
        @click="emit('toggle-mute')"
      >
        {{ muted ? t("voice.unmuteMic") : t("voice.muteMic") }}
      </button>
      <button
        type="button"
        class="ui-voice-call-btn"
        :aria-pressed="speakerMuted"
        @click="emit('toggle-speaker')"
      >
        {{ speakerMuted ? t("voice.unmuteSpeaker") : t("voice.muteSpeaker") }}
      </button>
      <button
        type="button"
        class="ui-voice-call-btn ui-tabular-nums"
        :aria-label="`${t('voice.rateLabel')} ${rate}x`"
        @click="cycleRate"
      >
        {{ rate }}x
      </button>
      <button
        type="button"
        class="ui-voice-call-end"
        @click="emit('end-call')"
      >
        {{ t("voice.endCall") }}
      </button>
    </div>
  </section>
</template>
