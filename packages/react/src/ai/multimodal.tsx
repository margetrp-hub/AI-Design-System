"use client";
import { classes } from "../primitives.js";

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
