"use client";
import { useState, type CSSProperties } from "react";
import { classes, useUiLocale } from "../primitives/primitives.js";

export interface ToolParam {
  name: string;
  type: string;
  required?: boolean;
  description?: string;
}

export interface UiToolSchemaPreviewProps {
  toolName: string;
  description?: string;
  parameters: ReadonlyArray<ToolParam>;
  className?: string;
}

export function UiToolSchemaPreview({
  toolName,
  description,
  parameters,
  className,
}: UiToolSchemaPreviewProps) {
  return (
    <article className={classes("ui-tool-schema", className)} aria-label={toolName}>
      <header className="ui-endpoint-head">
        <code>{toolName}</code>
        <span className="ui-badge" data-tone="info">
          Tool Schema
        </span>
      </header>
      {description ? (
        <p style={{ margin: 0, fontSize: "var(--ui-font-caption)", color: "var(--ui-muted)" }}>
          {description}
        </p>
      ) : null}
      {parameters.map((param) => (
        <div key={param.name} className="ui-schema-row">
          <div className="ui-actions">
            <code className="ui-schema-name">{param.name}</code>
            <span className="ui-badge" data-tone="neutral">
              {param.type}
            </span>
            {param.required ? (
              <span className="ui-badge" data-tone="warning">
                必填
              </span>
            ) : null}
          </div>
          {param.description ? (
            <small style={{ color: "var(--ui-muted)" }}>{param.description}</small>
          ) : null}
        </div>
      ))}
    </article>
  );
}

export interface UiVoiceWaveBarProps {
  label?: string;
  active?: boolean;
  durationLabel?: string;
  levels?: ReadonlyArray<number>;
  className?: string;
}

export function UiVoiceWaveBar({
  label = "语音输入波形",
  active = false,
  durationLabel,
  levels = [28, 62, 85, 44, 92, 56, 70, 35],
  className,
}: UiVoiceWaveBarProps) {
  return (
    <section className={classes("ui-voice-wave", className)} aria-label={label}>
      <header className="ui-endpoint-head">
        <strong>{label}</strong>
        <div className="ui-actions">
          {durationLabel ? (
            <small style={{ fontFamily: "var(--ui-font-mono)", color: "var(--ui-muted)" }}>
              {durationLabel}
            </small>
          ) : null}
          <span className="ui-badge" data-tone={active ? "success" : "neutral"}>
            {active ? "采集监听中" : "已就绪"}
          </span>
        </div>
      </header>
      <div className="ui-voice-bars" aria-hidden="true">
        {levels.map((lvl, idx) => (
          <span
            key={idx}
            style={{
              height: `${Math.max(15, Math.min(100, lvl))}%`,
              opacity: active ? 1 : 0.45,
            }}
          />
        ))}
      </div>
    </section>
  );
}

export type PresenceOrbState =
  | "idle"
  | "connecting"
  | "listening"
  | "thinking"
  | "speaking"
  | "disconnected";

export interface UiPresenceOrbProps {
  state?: PresenceOrbState;
  size?: "sm" | "md" | "lg";
  level?: number;
  label?: string;
  compact?: boolean;
  className?: string;
}

export function UiPresenceOrb({
  state = "idle",
  size = "md",
  level = 0.25,
  label,
  compact = false,
  className,
}: UiPresenceOrbProps) {
  const { t } = useUiLocale();
  const clampedLevel = Math.max(0, Math.min(1, Number.isFinite(level) ? level : 0.25));
  const displayLabel = label ?? t(`presence.${state}`);
  const orbStyle = { "--ui-orb-level": String(clampedLevel) } as CSSProperties;

  return (
    <div
      className={classes("ui-presence-orb", className)}
      data-state={state}
      data-size={size}
      data-compact={compact ? "true" : "false"}
      style={orbStyle}
      role="status"
      aria-label={displayLabel}
    >
      <span className="ui-presence-orb-visual" aria-hidden="true">
        <span className="ui-presence-orb-ring" />
        <span className="ui-presence-orb-core" />
      </span>
      <span className="ui-presence-orb-label">{displayLabel}</span>
    </div>
  );
}

export interface VoiceOption {
  id: string;
  name: string;
  locale?: string;
  accent?: string;
  style?: string;
  description?: string;
  sampleText?: string;
}

export interface UiVoicePickerProps {
  voices: ReadonlyArray<VoiceOption>;
  value?: string;
  defaultValue?: string;
  previewingId?: string | null;
  filterLocale?: string;
  showLocaleFilter?: boolean;
  label?: string;
  onValueChange?: (id: string) => void;
  onPreview?: (id: string) => void;
  onStopPreview?: (id: string) => void;
  className?: string;
}

export function UiVoicePicker({
  voices,
  value,
  defaultValue = "",
  previewingId = null,
  filterLocale,
  showLocaleFilter = true,
  label,
  onValueChange,
  onPreview,
  onStopPreview,
  className,
}: UiVoicePickerProps) {
  const { t } = useUiLocale();
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [internalFilter, setInternalFilter] = useState("all");
  const currentValue = value !== undefined ? value : internalValue;
  const activeFilter = filterLocale ?? internalFilter;

  const availableLocales: string[] = [];
  for (const voice of voices) {
    if (voice.locale && !availableLocales.includes(voice.locale)) {
      availableLocales.push(voice.locale);
    }
  }
  const filteredVoices =
    activeFilter === "all" ? voices : voices.filter((voice) => voice.locale === activeFilter);
  const resolvedLabel = label ?? t("voice.pickerLabel");

  const choose = (id: string) => {
    if (value === undefined) setInternalValue(id);
    onValueChange?.(id);
  };

  return (
    <section className={classes("ui-voice-picker", className)} aria-label={resolvedLabel}>
      {showLocaleFilter && availableLocales.length > 0 ? (
        <div
          className="ui-voice-picker-filters"
          role="group"
          aria-label={t("voice.localeFilterLabel")}
        >
          <button
            type="button"
            className="ui-seg-btn"
            aria-pressed={activeFilter === "all"}
            onClick={() => setInternalFilter("all")}
          >
            {t("voice.allLocales")}
          </button>
          {availableLocales.map((loc) => (
            <button
              key={loc}
              type="button"
              className="ui-seg-btn"
              aria-pressed={activeFilter === loc}
              onClick={() => setInternalFilter(loc)}
            >
              {loc}
            </button>
          ))}
        </div>
      ) : null}

      {filteredVoices.length === 0 ? (
        <div className="ui-voice-picker-empty" role="status">
          {t("voice.emptyVoices")}
        </div>
      ) : (
        <div className="ui-voice-picker-grid" role="list">
          {filteredVoices.map((voice) => {
            const isSelected = currentValue === voice.id;
            const isPreviewing = previewingId === voice.id;
            const metaText = [voice.style, voice.accent, voice.description]
              .filter(Boolean)
              .join(" · ");
            return (
              <article
                key={voice.id}
                className="ui-voice-card"
                data-selected={isSelected ? "true" : "false"}
                role="listitem"
              >
                <button
                  type="button"
                  className="ui-voice-card-select"
                  aria-pressed={isSelected}
                  onClick={() => choose(voice.id)}
                >
                  <div className="ui-voice-card-head">
                    <strong>{voice.name}</strong>
                    {voice.locale ? (
                      <span className="ui-badge" data-tone="neutral">
                        {voice.locale}
                      </span>
                    ) : null}
                    {isSelected ? (
                      <span className="ui-badge" data-tone="success">
                        {t("voice.selected")}
                      </span>
                    ) : null}
                  </div>
                  {metaText ? <p className="ui-voice-card-meta">{metaText}</p> : null}
                  {voice.sampleText ? (
                    <small className="ui-voice-card-sample">
                      {t("voice.sampleLabel")}：{voice.sampleText}
                    </small>
                  ) : null}
                </button>
                <button
                  type="button"
                  className="ui-voice-preview-btn"
                  aria-pressed={isPreviewing}
                  aria-label={`${isPreviewing ? t("voice.stopPreview") : t("voice.preview")} ${voice.name}`}
                  onClick={() =>
                    isPreviewing ? onStopPreview?.(voice.id) : onPreview?.(voice.id)
                  }
                >
                  {isPreviewing ? t("voice.stopPreview") : t("voice.preview")}
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export interface UiVoiceCallBarProps {
  state?: PresenceOrbState;
  level?: number;
  durationLabel?: string;
  voiceName?: string;
  muted?: boolean;
  speakerMuted?: boolean;
  rate?: number;
  rates?: ReadonlyArray<number>;
  label?: string;
  onToggleMute?: () => void;
  onToggleSpeaker?: () => void;
  onRateChange?: (nextRate: number) => void;
  onEndCall?: () => void;
  className?: string;
}

export function UiVoiceCallBar({
  state = "listening",
  level = 0.35,
  durationLabel,
  voiceName,
  muted = false,
  speakerMuted = false,
  rate = 1,
  rates = [0.85, 1, 1.25, 1.5],
  label,
  onToggleMute,
  onToggleSpeaker,
  onRateChange,
  onEndCall,
  className,
}: UiVoiceCallBarProps) {
  const { t } = useUiLocale();
  const resolvedLabel = label ?? t("voice.callBarLabel");
  const cycleRate = () => {
    const list = rates.length ? rates : [1];
    const idx = list.indexOf(rate);
    const next = list[(idx + 1) % list.length];
    onRateChange?.(next);
  };

  return (
    <section className={classes("ui-voice-call-bar", className)} aria-label={resolvedLabel}>
      <div className="ui-voice-call-status">
        <UiPresenceOrb state={state} level={level} size="sm" compact />
        {voiceName ? <strong className="ui-voice-call-name">{voiceName}</strong> : null}
        {durationLabel ? (
          <small className="ui-voice-call-duration ui-tabular-nums">{durationLabel}</small>
        ) : null}
      </div>

      <div className="ui-voice-call-controls">
        <button
          type="button"
          className="ui-voice-call-btn"
          aria-pressed={muted}
          onClick={() => onToggleMute?.()}
        >
          {muted ? t("voice.unmuteMic") : t("voice.muteMic")}
        </button>
        <button
          type="button"
          className="ui-voice-call-btn"
          aria-pressed={speakerMuted}
          onClick={() => onToggleSpeaker?.()}
        >
          {speakerMuted ? t("voice.unmuteSpeaker") : t("voice.muteSpeaker")}
        </button>
        <button
          type="button"
          className="ui-voice-call-btn ui-tabular-nums"
          aria-label={`${t("voice.rateLabel")} ${rate}x`}
          onClick={cycleRate}
        >
          {rate}x
        </button>
        <button
          type="button"
          className="ui-voice-call-end"
          onClick={() => onEndCall?.()}
        >
          {t("voice.endCall")}
        </button>
      </div>
    </section>
  );
}
