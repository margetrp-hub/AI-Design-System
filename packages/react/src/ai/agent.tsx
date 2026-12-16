"use client";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { classes, UiButton } from "../primitives/primitives.js";
import { UiCopyButton } from "../primitives/feedback.js";

export interface UiAgentShellProps extends ComponentPropsWithoutRef<"section"> {
  mode?: "standalone" | "embedded" | "qa";
  title?: string;
  subtitle?: string;
  status?: "idle" | "thinking" | "streaming" | "error";
  sidebarOpen?: boolean;
  inspectorOpen?: boolean;
  label?: string;
  autoFollow?: boolean;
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
  autoFollow = true,
  sidebar,
  headerActions,
  composer,
  inspector,
  className,
  children,
  ...props
}: UiAgentShellProps) {
  const streamRef = useRef<HTMLDivElement>(null);
  const pinnedRef = useRef(true);
  const scrollRafRef = useRef(0);
  const [showJump, setShowJump] = useState(false);

  const jumpToBottom = useCallback(() => {
    const el = streamRef.current;
    if (!el) return;
    pinnedRef.current = true;
    setShowJump(false);
    el.scrollTop = el.scrollHeight;
  }, []);

  const handleStreamScroll = useCallback(() => {
    if (scrollRafRef.current) return;
    scrollRafRef.current = requestAnimationFrame(() => {
      scrollRafRef.current = 0;
      const el = streamRef.current;
      if (!el) return;
      const near = el.scrollHeight - el.scrollTop - el.clientHeight <= 48;
      pinnedRef.current = near;
      setShowJump(autoFollow && !near && el.scrollHeight > el.clientHeight + 24);
    });
  }, [autoFollow]);

  useEffect(() => {
    const el = streamRef.current;
    if (!el || typeof MutationObserver === "undefined") return;
    const observer = new MutationObserver(() => {
      if (!autoFollow) return;
      if (pinnedRef.current) {
        el.scrollTop = el.scrollHeight;
        setShowJump(false);
      } else if (el.scrollHeight > el.clientHeight + 24) {
        setShowJump(true);
      }
    });
    observer.observe(el, { childList: true, subtree: true, characterData: true });
    return () => {
      observer.disconnect();
      if (scrollRafRef.current) {
        cancelAnimationFrame(scrollRafRef.current);
        scrollRafRef.current = 0;
      }
    };
  }, [autoFollow]);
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
        <div className="ui-agent-stream-wrap">
          <div
            ref={streamRef}
            className="ui-agent-stream"
            role="log"
            aria-live="polite"
            onScroll={handleStreamScroll}
          >
            {children}
          </div>
          {showJump ? (
            <button
              type="button"
              className="ui-agent-jump-bottom"
              onClick={jumpToBottom}
            >
              回到底部 ↓
            </button>
          ) : null}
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

export interface UiCodeBlockProps extends ComponentPropsWithoutRef<"section"> {
  code: string;
  language?: string;
  title?: string;
  collapsible?: boolean;
  maxLines?: number;
  showLineNumbers?: boolean;
  copyLabel?: string;
  actions?: ReactNode;
}

export function UiCodeBlock({
  code,
  language = "text",
  title,
  collapsible = true,
  maxLines = 14,
  showLineNumbers = true,
  copyLabel = "复制代码",
  actions,
  className,
  ...props
}: UiCodeBlockProps) {
  const [expanded, setExpanded] = useState(false);
  const lines = useMemo(() => code.split(/\r?\n/), [code]);
  const isLong = collapsible && lines.length > maxLines;
  const visibleLines = isLong && !expanded ? lines.slice(0, maxLines) : lines;

  return (
    <section
      {...props}
      className={classes("ui-code-block", className)}
      aria-label={title || `${language} 代码块`}
    >
      <header className="ui-code-block-head">
        <div className="ui-code-block-meta">
          <span className="ui-code-block-lang">{language}</span>
          {title ? <span className="ui-code-block-title">{title}</span> : null}
        </div>
        <div className="ui-actions">
          {actions}
          <UiCopyButton text={code} label={copyLabel} />
        </div>
      </header>
      <pre
        className="ui-code-block-pre"
        data-collapsed={isLong && !expanded ? "true" : undefined}
      >
        <code>
          <span className="ui-code-block-lines">
            {visibleLines.map((line, idx) => (
              <span key={idx} className="ui-code-block-line">
                {showLineNumbers ? (
                  <span className="ui-code-block-num" aria-hidden="true">
                    {idx + 1}
                  </span>
                ) : null}
                <span>{line || " "}</span>
              </span>
            ))}
          </span>
        </code>
      </pre>
      {isLong ? (
        <button
          type="button"
          className="ui-code-block-toggle"
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
        >
          {expanded ? "收起代码" : `展开全部 (${lines.length} 行)`}
        </button>
      ) : null}
    </section>
  );
}

export interface SlashCommandItem {
  id: string;
  trigger?: string;
  label: string;
  description?: string;
  group?: string;
  shortcut?: string;
  disabled?: boolean;
}

export interface UiSlashCommandMenuProps
  extends Omit<ComponentPropsWithoutRef<"div">, "onSelect"> {
  open?: boolean;
  items: ReadonlyArray<SlashCommandItem>;
  query?: string;
  label?: string;
  onSelect?: (id: string) => void;
  onClose?: () => void;
}

export function UiSlashCommandMenu({
  open = false,
  items,
  query = "",
  label = "斜杠指令与上下文菜单",
  onSelect,
  onClose,
  className,
  onKeyDown,
  ...props
}: UiSlashCommandMenuProps) {
  const [highlighted, setHighlighted] = useState(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) =>
      [item.trigger ?? "", item.label, item.description ?? "", item.group ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [items, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, Array<SlashCommandItem & { _index: number }>>();
    filtered.forEach((item, index) => {
      const g = item.group || "快捷指令";
      const list = map.get(g) ?? [];
      list.push({ ...item, _index: index });
      map.set(g, list);
    });
    return Array.from(map.entries());
  }, [filtered]);

  useEffect(() => {
    setHighlighted(0);
  }, [filtered.length, query]);

  if (!open) return null;

  function handleKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event);
    if (event.key === "Escape") {
      event.preventDefault();
      onClose?.();
      return;
    }
    if (!filtered.length) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlighted((prev) => (prev + 1) % filtered.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlighted((prev) => (prev - 1 + filtered.length) % filtered.length);
    } else if (event.key === "Enter") {
      const active = filtered[highlighted];
      if (active && !active.disabled) {
        event.preventDefault();
        onSelect?.(active.id);
      }
    }
  }

  return (
    <div
      {...props}
      className={classes("ui-slash-menu", className)}
      role="listbox"
      aria-label={label}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
    >
      {!filtered.length ? (
        <p className="ui-slash-menu-empty" role="status">
          没有匹配的指令或上下文
        </p>
      ) : null}
      {grouped.map(([groupName, groupItems]) => (
        <div key={groupName}>
          <div className="ui-slash-menu-group">{groupName}</div>
          {groupItems.map((item) => (
            <button
              key={item.id}
              type="button"
              role="option"
              className="ui-slash-menu-item"
              aria-selected={highlighted === item._index}
              data-highlighted={highlighted === item._index || undefined}
              disabled={item.disabled}
              onMouseEnter={() => setHighlighted(item._index)}
              onClick={() => onSelect?.(item.id)}
            >
              <span className="ui-slash-menu-main">
                <span>
                  {item.trigger ? (
                    <span className="ui-slash-menu-trigger">{item.trigger}</span>
                  ) : null}
                  <strong>{item.label}</strong>
                </span>
                {item.description ? (
                  <span className="ui-slash-menu-desc">{item.description}</span>
                ) : null}
              </span>
              {item.shortcut ? <kbd>{item.shortcut}</kbd> : null}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}

export interface AgentPlanStep {
  id: string;
  label: string;
  status: "pending" | "running" | "done" | "error" | "skipped";
  detail?: string;
}

export interface UiAgentPlanBarProps extends ComponentPropsWithoutRef<"section"> {
  title?: string;
  steps: ReadonlyArray<AgentPlanStep>;
  collapsible?: boolean;
  defaultExpanded?: boolean;
}

const PLAN_STATUS_MARKS: Record<AgentPlanStep["status"], string> = {
  pending: "○",
  running: "●",
  done: "✓",
  error: "!",
  skipped: "–",
};

export function UiAgentPlanBar({
  title = "执行计划",
  steps,
  collapsible = true,
  defaultExpanded = true,
  className,
  ...props
}: UiAgentPlanBarProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const doneCount = useMemo(
    () => steps.filter((s) => s.status === "done").length,
    [steps],
  );

  return (
    <section
      {...props}
      className={classes("ui-agent-plan", className)}
      aria-label={title}
    >
      <header className="ui-agent-plan-head">
        <div>
          <h3 className="ui-agent-plan-title">{title}</h3>
        </div>
        <div className="ui-actions">
          <span className="ui-agent-plan-progress">
            已完成 {doneCount} / {steps.length}
          </span>
          {collapsible ? (
            <UiButton
              variant="ghost"
              size="sm"
              aria-expanded={expanded}
              onClick={() => setExpanded((prev) => !prev)}
            >
              {expanded ? "收起" : "展开"}
            </UiButton>
          ) : null}
        </div>
      </header>
      {!collapsible || expanded ? (
        <ol className="ui-agent-plan-list">
          {steps.map((step) => (
            <li
              key={step.id}
              className="ui-agent-plan-step"
              data-status={step.status}
            >
              <span aria-hidden="true">{PLAN_STATUS_MARKS[step.status]}</span>
              <div>
                <span>{step.label}</span>
                {step.detail ? (
                  <span className="ui-agent-plan-detail">{step.detail}</span>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  );
}

const DEFAULT_REASONS = ["内容不准确", "未命中上下文", "步骤不够清晰"] as const;

export interface UiMessageFeedbackProps
  extends Omit<ComponentPropsWithoutRef<"div">, "defaultValue"> {
  value?: "up" | "down" | null;
  defaultValue?: "up" | "down" | null;
  onValueChange?: (value: "up" | "down" | null) => void;
  reasons?: ReadonlyArray<string>;
  followUps?: ReadonlyArray<string>;
  showRegenerate?: boolean;
  label?: string;
  onReason?: (value: string) => void;
  onFollowUp?: (text: string) => void;
  onRegenerate?: () => void;
}

export function UiMessageFeedback({
  value,
  defaultValue = null,
  onValueChange,
  reasons = DEFAULT_REASONS,
  followUps = [],
  showRegenerate = true,
  label = "回答反馈与追问",
  onReason,
  onFollowUp,
  onRegenerate,
  className,
  ...props
}: UiMessageFeedbackProps) {
  const [internalValue, setInternalValue] = useState<"up" | "down" | null>(
    defaultValue,
  );
  const [selectedReason, setSelectedReason] = useState("");
  const resolvedValue = value !== undefined ? value : internalValue;

  function toggleVote(next: "up" | "down") {
    const updated = resolvedValue === next ? null : next;
    if (value === undefined) setInternalValue(updated);
    if (updated !== "down") setSelectedReason("");
    onValueChange?.(updated);
  }

  return (
    <div
      {...props}
      className={classes("ui-msg-feedback", className)}
      role="group"
      aria-label={label}
    >
      <div className="ui-msg-feedback-actions">
        <button
          type="button"
          className="ui-msg-feedback-chip"
          aria-pressed={resolvedValue === "up"}
          onClick={() => toggleVote("up")}
        >
          有帮助
        </button>
        <button
          type="button"
          className="ui-msg-feedback-chip"
          aria-pressed={resolvedValue === "down"}
          onClick={() => toggleVote("down")}
        >
          待改进
        </button>
        {showRegenerate ? (
          <UiButton
            variant="ghost"
            size="sm"
            onClick={() => onRegenerate?.()}
          >
            重新生成
          </UiButton>
        ) : null}
      </div>
      {resolvedValue === "down" && reasons.length ? (
        <div className="ui-msg-feedback-reasons" aria-label="反馈原因">
          {reasons.map((item) => (
            <button
              key={item}
              type="button"
              className="ui-msg-feedback-chip"
              aria-pressed={selectedReason === item}
              onClick={() => {
                setSelectedReason(item);
                onReason?.(item);
              }}
            >
              {item}
            </button>
          ))}
        </div>
      ) : null}
      {followUps.length ? (
        <div className="ui-msg-feedback-followups" aria-label="建议继续追问">
          {followUps.map((q) => (
            <button
              key={q}
              type="button"
              className="ui-msg-feedback-chip"
              onClick={() => onFollowUp?.(q)}
            >
              {q}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
