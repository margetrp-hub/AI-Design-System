"use client";
import { type ComponentPropsWithoutRef, type ReactNode } from "react";
import { classes, UiButton } from "../primitives.js";

export interface UiAgentShellProps extends ComponentPropsWithoutRef<"section"> {
  mode?: "standalone" | "embedded" | "qa";
  title?: string;
  subtitle?: string;
  status?: "idle" | "thinking" | "streaming" | "error";
  sidebarOpen?: boolean;
  inspectorOpen?: boolean;
  label?: string;
  sidebar?: ReactNode;
  headerActions?: ReactNode;
  composer?: ReactNode;
  inspector?: ReactNode;
}

export function UiAgentShell({
  mode = "standalone",
  title,
  subtitle,
  status = "idle",
  sidebarOpen = true,
  inspectorOpen = true,
  label = "Agent 工作区",
  sidebar,
  headerActions,
  composer,
  inspector,
  className,
  children,
  ...props
}: UiAgentShellProps) {
  return (
    <section
      {...props}
      className={classes("ui-agent-shell", className)}
      data-mode={mode}
      data-status={status}
      data-sidebar-open={String(sidebarOpen)}
      data-inspector-open={String(inspectorOpen)}
      aria-label={label || title}
    >
      {mode === "standalone" && sidebarOpen && sidebar ? (
        <aside className="ui-agent-sidebar" aria-label="会话与导航">
          {sidebar}
        </aside>
      ) : null}
      <div className="ui-agent-main">
        {title || subtitle || headerActions ? (
          <header className="ui-agent-header">
            <div className="ui-agent-title-wrap">
              {title ? (
                <h2 className="ui-agent-title">
                  <span className="ui-agent-status-dot" aria-hidden="true" />
                  <span>{title}</span>
                </h2>
              ) : null}
              {subtitle ? <p className="ui-agent-subtitle">{subtitle}</p> : null}
            </div>
            {headerActions ? (
              <div className="ui-agent-header-actions">{headerActions}</div>
            ) : null}
          </header>
        ) : null}
        <div className="ui-agent-stream" role="log" aria-live="polite">
          {children}
        </div>
        {composer ? <div className="ui-agent-composer">{composer}</div> : null}
      </div>
      {mode === "standalone" && inspectorOpen && inspector ? (
        <aside className="ui-agent-inspector" aria-label="人设与巡检信息">
          {inspector}
        </aside>
      ) : null}
    </section>
  );
}

export interface UiChatMessageProps extends ComponentPropsWithoutRef<"article"> {
  role: "user" | "assistant" | "system";
  author?: string;
  avatar?: string;
  timestamp?: string;
  status?: "done" | "thinking" | "streaming" | "error";
  align?: "auto" | "left";
  avatarSlot?: ReactNode;
  thinking?: ReactNode;
  citations?: ReactNode;
  actions?: ReactNode;
}

export function UiChatMessage({
  role,
  author,
  avatar,
  timestamp,
  status = "done",
  align = "auto",
  avatarSlot,
  thinking,
  citations,
  actions,
  className,
  children,
  ...props
}: UiChatMessageProps) {
  const source = author?.trim() || (role === "user" ? "我" : "AI");
  const initials = Array.from(source).slice(0, 2).join("");

  return (
    <article
      {...props}
      className={classes("ui-chat-message", className)}
      data-role={role}
      data-status={status}
      data-align={align}
    >
      {role !== "system" ? (
        <div className="ui-chat-avatar" aria-hidden="true">
          {avatarSlot ??
            (avatar ? <img src={avatar} alt={author || role} /> : <span>{initials}</span>)}
        </div>
      ) : null}
      <div className="ui-chat-body">
        {author || timestamp ? (
          <header className="ui-chat-meta">
            {author ? <span className="ui-chat-author">{author}</span> : null}
            {timestamp ? <time>{timestamp}</time> : null}
          </header>
        ) : null}
        {thinking ? <div className="ui-chat-thinking-slot">{thinking}</div> : null}
        <div className="ui-chat-bubble">
          {status === "thinking" ? (
            <div
              className="ui-chat-thinking-dots"
              role="status"
              aria-label="正在思考"
            >
              <i aria-hidden="true" />
              <i aria-hidden="true" />
              <i aria-hidden="true" />
            </div>
          ) : (
            children
          )}
          {status === "streaming" ? (
            <span className="ui-chat-cursor" aria-hidden="true" />
          ) : null}
        </div>
        {citations ? <div className="ui-chat-citations">{citations}</div> : null}
        {actions ? <div className="ui-chat-actions">{actions}</div> : null}
      </div>
    </article>
  );
}

export interface UiThinkingBlockProps extends ComponentPropsWithoutRef<"details"> {
  title?: string;
  status?: "thinking" | "done" | "error";
  durationLabel?: string;
  steps?: ReadonlyArray<string>;
  defaultOpen?: boolean;
}

export function UiThinkingBlock({
  title = "思考过程",
  status = "done",
  durationLabel,
  steps = [],
  defaultOpen = false,
  className,
  children,
  ...props
}: UiThinkingBlockProps) {
  return (
    <details
      {...props}
      className={classes("ui-thinking-block", className)}
      data-status={status}
      open={defaultOpen || undefined}
    >
      <summary>
        <span>{title}</span>
        {durationLabel ? (
          <span className="ui-thinking-duration">{durationLabel}</span>
        ) : null}
      </summary>
      <div className="ui-thinking-content">
        {steps.length ? (
          <ol className="ui-thinking-steps">
            {steps.map((step, idx) => (
              <li key={idx}>{step}</li>
            ))}
          </ol>
        ) : null}
        {children}
      </div>
    </details>
  );
}

export interface ApprovalDetail {
  label: string;
  value: string;
}

export interface UiApprovalCardProps extends ComponentPropsWithoutRef<"section"> {
  title: string;
  description?: string;
  risk?: "low" | "medium" | "high";
  status?: "pending" | "approved" | "rejected" | "expired";
  details?: ReadonlyArray<ApprovalDetail>;
  approveLabel?: string;
  rejectLabel?: string;
  busy?: boolean;
  resolvedNote?: string;
  onApprove?: () => void;
  onReject?: () => void;
}

export function UiApprovalCard({
  title,
  description,
  risk = "medium",
  status = "pending",
  details = [],
  approveLabel = "确认执行",
  rejectLabel = "暂不执行",
  busy = false,
  resolvedNote,
  onApprove,
  onReject,
  className,
  ...props
}: UiApprovalCardProps) {
  const riskLabel =
    risk === "high"
      ? "高风险操作"
      : risk === "low"
        ? "低风险操作"
        : "需确认操作";
  const statusText =
    resolvedNote ??
    (status === "approved"
      ? "已确认并交由服务执行"
      : status === "rejected"
        ? "已拒绝该操作"
        : status === "expired"
          ? "该确认请求已过期"
          : "");

  return (
    <section
      {...props}
      className={classes("ui-approval-card", className)}
      data-risk={risk}
      data-status={status}
      aria-label={title}
    >
      <header className="ui-approval-head">
        <h3 className="ui-approval-title">{title}</h3>
        <span className="ui-approval-risk">{riskLabel}</span>
      </header>
      {description ? <p className="ui-approval-desc">{description}</p> : null}
      {details.length ? (
        <dl className="ui-approval-details">
          {details.map((item, idx) => (
            <div key={idx}>
              <dt>{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {status === "pending" ? (
        <div className="ui-approval-actions">
          <UiButton
            variant={risk === "high" ? "danger" : "primary"}
            size="sm"
            loading={busy}
            disabled={busy}
            onClick={onApprove}
          >
            {approveLabel}
          </UiButton>
          <UiButton
            variant="secondary"
            size="sm"
            disabled={busy}
            onClick={onReject}
          >
            {rejectLabel}
          </UiButton>
        </div>
      ) : (
        <p className="ui-approval-resolved" role="status">
          {statusText}
        </p>
      )}
    </section>
  );
}

export interface CitationItem {
  id: string;
  title: string;
  source?: string;
  href?: string;
  excerpt?: string;
}

export interface UiCitationListProps extends ComponentPropsWithoutRef<"ol"> {
  items: ReadonlyArray<CitationItem>;
  label?: string;
  variant?: "chips" | "cards";
}

export function UiCitationList({
  items,
  label = "引用来源",
  variant = "chips",
  className,
  ...props
}: UiCitationListProps) {
  return (
    <ol
      {...props}
      className={classes("ui-citation-list", className)}
      data-variant={variant}
      aria-label={label}
    >
      {items.map((item, index) => (
        <li key={item.id} className="ui-citation-item">
          {item.href ? (
            <a
              className="ui-citation-link"
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="ui-citation-index">[{index + 1}]</span>
              <span>{item.title}</span>
              {item.source ? (
                <small className="ui-citation-source">{item.source}</small>
              ) : null}
            </a>
          ) : (
            <span className="ui-citation-link">
              <span className="ui-citation-index">[{index + 1}]</span>
              <span>{item.title}</span>
              {item.source ? (
                <small className="ui-citation-source">{item.source}</small>
              ) : null}
            </span>
          )}
          {variant === "cards" && item.excerpt ? (
            <p className="ui-citation-excerpt">{item.excerpt}</p>
          ) : null}
        </li>
      ))}
    </ol>
  );
}
