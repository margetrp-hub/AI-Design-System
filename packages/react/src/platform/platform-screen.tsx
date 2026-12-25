"use client";
import { classes, UiButton } from "../primitives/primitives.js";

export interface UiResourceSlotTileProps {
  code: string;
  label: string;
  state?: "idle" | "allocated" | "maintenance";
  assignee?: string;
  windowLabel?: string;
  className?: string;
}

const SLOT_TEXT = {
  idle: "空闲",
  allocated: "占用中",
  maintenance: "维护中",
} as const;

export function UiResourceSlotTile({
  code,
  label,
  state = "idle",
  assignee,
  windowLabel,
  className,
}: UiResourceSlotTileProps) {
  return (
    <article
      className={classes("ui-resource-slot", className)}
      data-state={state}
      aria-label={label}
    >
      <header className="ui-endpoint-head">
        <strong>{code}</strong>
        <span
          className="ui-badge"
          data-tone={
            state === "allocated" ? "accent" : state === "maintenance" ? "warning" : "neutral"
          }
        >
          {SLOT_TEXT[state]}
        </span>
      </header>
      <span style={{ fontSize: "var(--ui-font-caption)" }}>{label}</span>
      {assignee || windowLabel ? (
        <div className="ui-model-meta">
          {assignee ? <span>{assignee}</span> : null}
          {windowLabel ? <span>{windowLabel}</span> : null}
        </div>
      ) : null}
    </article>
  );
}

export interface UiScreenKpiHeroProps {
  label: string;
  value: string | number;
  suffix?: string;
  delta?: string;
  deltaTone?: "neutral" | "success" | "warning" | "danger";
  footnote?: string;
  className?: string;
}

export function UiScreenKpiHero({
  label,
  value,
  suffix,
  delta,
  deltaTone = "neutral",
  footnote,
  className,
}: UiScreenKpiHeroProps) {
  return (
    <article className={classes("ui-screen-kpi", className)} aria-label={label}>
      <div className="ui-endpoint-head">
        <span style={{ fontSize: "var(--ui-font-caption)", color: "var(--ui-muted)" }}>
          {label}
        </span>
        {delta ? (
          <span className="ui-badge" data-tone={deltaTone}>
            {delta}
          </span>
        ) : null}
      </div>
      <div className="ui-screen-kpi-num">
        {value}
        {suffix ? (
          <small style={{ fontSize: "0.45em", fontWeight: 500, color: "var(--ui-muted)" }}>
            {" "}
            {suffix}
          </small>
        ) : null}
      </div>
      {footnote ? <small style={{ color: "var(--ui-muted)" }}>{footnote}</small> : null}
    </article>
  );
}

export interface TickerItem {
  id: string;
  tag: string;
  text: string;
  time: string;
  tone?: "neutral" | "info" | "success" | "warning" | "danger";
}

export interface UiScreenTickerListProps {
  title?: string;
  items: ReadonlyArray<TickerItem>;
  className?: string;
}

export function UiScreenTickerList({
  title = "实时播报流",
  items,
  className,
}: UiScreenTickerListProps) {
  return (
    <section className={classes("ui-screen-ticker", className)} aria-label={title}>
      <header className="ui-endpoint-head">
        <strong>{title}</strong>
        <span className="ui-badge" data-tone="info">
          {items.length} 条
        </span>
      </header>
      <ul className="ui-screen-ticker-list">
        {items.map((item) => (
          <li key={item.id} className="ui-screen-ticker-item">
            <div className="ui-actions">
              <span className="ui-badge" data-tone={item.tone ?? "neutral"}>
                {item.tag}
              </span>
              <span>{item.text}</span>
            </div>
            <small style={{ color: "var(--ui-muted)", fontVariantNumeric: "tabular-nums" }}>
              {item.time}
            </small>
          </li>
        ))}
      </ul>
    </section>
  );
}

export interface UiEdgeDeviceCardProps {
  name: string;
  deviceType: string;
  firmware?: string;
  status?: "online" | "syncing" | "offline";
  lastHeartbeat?: string;
  onInspect?: () => void;
  className?: string;
}

export function UiEdgeDeviceCard({
  name,
  deviceType,
  firmware,
  status = "online",
  lastHeartbeat,
  onInspect,
  className,
}: UiEdgeDeviceCardProps) {
  return (
    <article className={classes("ui-edge-device", className)} aria-label={name}>
      <header className="ui-endpoint-head">
        <div className="ui-actions">
          <strong>{name}</strong>
          <span className="ui-badge" data-tone="neutral">
            {deviceType}
          </span>
        </div>
        <span
          className="ui-badge"
          data-tone={status === "online" ? "success" : status === "syncing" ? "info" : "danger"}
        >
          {status === "online" ? "在线" : status === "syncing" ? "同步中" : "离线"}
        </span>
      </header>
      <div className="ui-model-meta">
        {firmware ? <span>固件 {firmware}</span> : null}
        {lastHeartbeat ? <span>最近心跳 {lastHeartbeat}</span> : null}
      </div>
      <div className="ui-actions">
        <UiButton size="sm" variant="ghost" onClick={onInspect}>
          查看终端详情
        </UiButton>
      </div>
    </article>
  );
}

export interface UiAuditStampProps {
  actor: string;
  action: string;
  timestamp: string;
  digest?: string;
  className?: string;
}

export function UiAuditStamp({
  actor,
  action,
  timestamp,
  digest,
  className,
}: UiAuditStampProps) {
  return (
    <span className={classes("ui-audit-stamp", className)}>
      <strong>{actor}</strong>
      <span>{action}</span>
      <small style={{ color: "var(--ui-muted)" }}>{timestamp}</small>
      {digest ? (
        <code style={{ fontSize: "var(--ui-font-micro)", color: "var(--ui-muted)" }}>{digest}</code>
      ) : null}
    </span>
  );
}

export interface MilestoneNode {
  id: string;
  title: string;
  date: string;
  status: "done" | "active" | "upcoming";
  note?: string;
}

export interface UiMilestoneTrackProps {
  milestones: ReadonlyArray<MilestoneNode>;
  label?: string;
  className?: string;
}

export function UiMilestoneTrack({
  milestones,
  label = "交付里程碑",
  className,
}: UiMilestoneTrackProps) {
  return (
    <ol className={classes("ui-milestone-track", className)} aria-label={label}>
      {milestones.map((item) => (
        <li key={item.id} className="ui-milestone-item" data-status={item.status}>
          <div className="ui-actions">
            <strong>{item.title}</strong>
            <small style={{ color: "var(--ui-muted)" }}>{item.date}</small>
          </div>
          {item.note ? <small style={{ color: "var(--ui-muted)" }}>{item.note}</small> : null}
        </li>
      ))}
    </ol>
  );
}
