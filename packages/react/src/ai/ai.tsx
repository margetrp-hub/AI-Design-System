"use client";
import { Fragment, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { classes } from "../primitives/primitives.js";
import {
  validateGenerativeUiSpec,
  type GenerativeUiCatalog,
  type GenerativeUiNode,
} from "@ai-design-system/stream";
import { computeWordDiff, sampleSparkSeries } from "@ai-design-system/effects";
export interface UiAiComposerProps {
  value: string;
  onValueChange: (value: string) => void;
  onSubmit: (text: string) => void;
  onStop?: () => void;
  label?: string;
  placeholder?: string;
  context?: ReactNode;
  busy?: boolean;
  disabled?: boolean;
  suggestions?: string[];
  tools?: ReactNode;
  attachments?: ReactNode;
  className?: string;
}
export function UiAiComposer({
  value,
  onValueChange,
  onSubmit,
  onStop,
  label = "向助手提问",
  placeholder = "描述你想完成的事…",
  context,
  busy = false,
  disabled = false,
  suggestions = [],
  tools,
  attachments,
  className,
}: UiAiComposerProps) {
  const id = useId(),
    composing = useRef(false);
  function submit() {
    if (!composing.current && !busy && !disabled && value.trim())
      onSubmit(value.trim());
  }
  return (
    <div className={classes("ui-ai-composer", className)}>
      {!!suggestions.length && (
        <div className="ui-ai-suggestions" aria-label="可选提示词">
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              disabled={disabled || busy}
              onClick={() => onValueChange(s)}
            >
              {s} <span aria-hidden="true">↗</span>
            </button>
          ))}
        </div>
      )}
      <form
        className="ui-ai-input-surface"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        {context && (
          <div className="ui-ai-context">
            <span aria-hidden="true">▤</span>
            {context}
          </div>
        )}
        <label className="ui-sr-only" htmlFor={id}>
          {label}
        </label>
        <textarea
          id={id}
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          rows={3}
          onCompositionStart={() => (composing.current = true)}
          onCompositionEnd={() => (composing.current = false)}
          onKeyDown={(event) => {
            if (
              event.key === "Enter" &&
              !event.shiftKey &&
              !event.nativeEvent.isComposing &&
              !composing.current &&
              event.keyCode !== 229
            ) {
              event.preventDefault();
              submit();
            }
          }}
        />
        {attachments && <div className="ui-ai-attachments">{attachments}</div>}
        <div className="ui-ai-input-footer">
          <div>
            {tools ?? (
              <>
                <span className="ui-ai-mark" aria-hidden="true">
                  ✳
                </span>
                <small>Shift + Enter 换行</small>
              </>
            )}
          </div>
          {busy ? (
            <button
              type="button"
              className="ui-ai-send"
              aria-label="停止生成"
              onClick={onStop}
            >
              ■
            </button>
          ) : (
            <button
              type="submit"
              className="ui-ai-send"
              disabled={disabled || !value.trim()}
              aria-label="发送消息"
            >
              ↑
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
export interface UiAiSuggestionProps {
  before: string;
  after: string;
  title?: string;
  busy?: boolean;
  error?: string;
  onApply: () => void;
  onDismiss: () => void;
  onRetry?: () => void;
  meta?: ReactNode;
  className?: string;
}
export function UiAiSuggestion({
  before,
  after,
  title = "修改建议",
  busy = false,
  error,
  onApply,
  onDismiss,
  onRetry,
  meta,
  className,
}: UiAiSuggestionProps) {
  return (
    <section className={classes("ui-ai-suggestion", className)} aria-label={title}>
      <header>
        <span className="ui-ai-mark" aria-hidden="true">
          ✳
        </span>
        <strong>{title}</strong>
        {meta}
      </header>
      <div className="ui-ai-diff">
        <div>
          <small>修改前</small>
          <p>{before}</p>
        </div>
        <div>
          <small>建议内容</small>
          <p>{after}</p>
        </div>
      </div>
      {error && (
        <p className="ui-ai-error" role="alert">
          {error}
        </p>
      )}
      <footer>
        <span>由你确认修改</span>
        <button type="button" disabled={busy} onClick={onDismiss}>
          放弃
        </button>
        {error ? (
          <button type="button" disabled={busy} onClick={onRetry}>
            重试
          </button>
        ) : (
          <button
            type="button"
            disabled={busy}
            className="ui-ai-primary"
            onClick={onApply}
          >
            {busy ? "应用中…" : "应用修改"}
          </button>
        )}
      </footer>
    </section>
  );
}
export interface UiToolActivityProps {
  title: string;
  status:
    | "running"
    | "success"
    | "error"
    | "approval"
    | "unknown"
    | "paused"
    | "cancelled";
  description?: string;
  detail?: string;
  busy?: boolean;
  onRetry?: () => void;
  onCancel?: () => void;
  onApprove?: () => void;
  onReject?: () => void;
  children?: ReactNode;
  className?: string;
}
const labels = {
  running: "执行中",
  success: "已完成",
  error: "执行失败",
  approval: "需要确认",
  unknown: "结果待核对",
  paused: "已停止",
  cancelled: "已取消",
};
export function UiToolActivity({
  title,
  status,
  description,
  detail,
  busy = false,
  onRetry,
  onCancel,
  onApprove,
  onReject,
  children,
  className,
}: UiToolActivityProps) {
  return (
    <section
      className={classes("ui-tool-activity", className)}
      data-status={status}
      aria-label={title}
    >
      <div className="ui-tool-status-icon" aria-hidden="true">
        {status === "success"
          ? "✓"
          : status === "running"
            ? "◌"
            : status === "error"
              ? "!"
              : status === "approval"
                ? "?"
                : "·"}
      </div>
      <div className="ui-tool-content">
        <header>
          <strong>{title}</strong>
          <span role="status">{labels[status]}</span>
        </header>
        {description && <p>{description}</p>}
        {detail && (
          <details>
            <summary>查看执行详情</summary>
            <pre>{detail}</pre>
          </details>
        )}
        <div className="ui-tool-actions">
          {status === "running" && (
            <button type="button" disabled={busy} onClick={onCancel}>
              停止
            </button>
          )}
          {status === "approval" && (
            <>
              <button type="button" disabled={busy} onClick={onReject}>
                拒绝
              </button>
              <button type="button" disabled={busy} onClick={onApprove}>
                允许这次操作
              </button>
            </>
          )}
          {["error", "unknown", "paused", "cancelled"].includes(status) && (
            <button type="button" disabled={busy} onClick={onRetry}>
              {status === "unknown"
                ? "核对并继续"
                : status === "paused"
                  ? "继续"
                  : status === "cancelled"
                    ? "重新运行"
                    : "重试"}
            </button>
          )}
          {children}
        </div>
      </div>
    </section>
  );
}

export interface UiGhostInputProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onAccept?: (text: string, mode: "full" | "word") => void;
  onSubmit?: (text: string) => void;
  label?: string;
  placeholder?: string;
  completion?: string;
  suggestions?: ReadonlyArray<string>;
  disabled?: boolean;
  hint?: string;
  className?: string;
}

function takeGhostChunk(suffix: string): string {
  const match = suffix.match(/^(\s*[A-Za-z0-9_-]+|\s*[\u4e00-\u9fa5]{1,2}|\s*\S+)/);
  return match ? match[0] : suffix;
}

export function UiGhostInput({
  value,
  defaultValue = "",
  onValueChange,
  onAccept,
  onSubmit,
  label = "",
  placeholder = "输入指令或关键词，支持行内幽灵补全…",
  completion = "",
  suggestions = [],
  disabled = false,
  hint = "",
  className,
}: UiGhostInputProps) {
  const id = useId();
  const helpId = `${id}-help`;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [internal, setInternal] = useState(defaultValue);
  const [composing, setComposing] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  const current = value !== undefined ? value : internal;

  const updateValue = (next: string) => {
    setDismissed(false);
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };

  const ghostSuffix = useMemo(() => {
    if (!current || composing || dismissed || disabled) return "";
    const lower = current.toLowerCase();
    if (completion) {
      if (completion.toLowerCase().startsWith(lower) && completion.length > current.length) {
        return completion.slice(current.length);
      }
      return "";
    }
    for (const item of suggestions) {
      if (item && item.length > current.length && item.toLowerCase().startsWith(lower)) {
        return item.slice(current.length);
      }
    }
    return "";
  }, [current, composing, dismissed, disabled, completion, suggestions]);

  const acceptFull = () => {
    if (!ghostSuffix) return;
    const next = current + ghostSuffix;
    updateValue(next);
    onAccept?.(next, "full");
    inputRef.current?.focus();
  };

  const acceptWord = () => {
    if (!ghostSuffix) return;
    const next = current + takeGhostChunk(ghostSuffix);
    updateValue(next);
    onAccept?.(next, "word");
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing || composing || event.keyCode === 229) return;
    if (event.key === "Tab" && ghostSuffix) {
      event.preventDefault();
      acceptFull();
      return;
    }
    if (event.key === "ArrowRight" && ghostSuffix) {
      const el = inputRef.current;
      if (el && el.selectionStart === current.length && el.selectionEnd === current.length) {
        event.preventDefault();
        acceptWord();
      }
      return;
    }
    if (event.key === "Escape" && ghostSuffix) {
      event.preventDefault();
      setDismissed(true);
      return;
    }
    if (event.key === "Enter" && current.trim()) {
      onSubmit?.(current.trim());
    }
  };

  const activeHint =
    hint || (ghostSuffix ? "按 Tab 接纳全部补全，→ 逐词接纳，Esc 忽略" : "");

  return (
    <div className={classes("ui-ghost-input-wrap", className)}>
      {label ? (
        <label htmlFor={id} className="ui-ghost-input-label">
          {label}
        </label>
      ) : null}
      <div className="ui-ghost-input-box" data-has-ghost={ghostSuffix ? "true" : undefined}>
        <div className="ui-ghost-input-stage">
          <div className="ui-ghost-input-mirror" aria-hidden="true">
            <span className="ui-ghost-input-typed">{current}</span>
            {ghostSuffix ? <span className="ui-ghost-input-suffix">{ghostSuffix}</span> : null}
          </div>
          <input
            id={id}
            ref={inputRef}
            type="text"
            className="ui-ghost-input-field"
            value={current}
            placeholder={placeholder}
            disabled={disabled}
            aria-describedby={activeHint ? helpId : undefined}
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => updateValue(e.target.value)}
            onCompositionStart={() => setComposing(true)}
            onCompositionEnd={() => setComposing(false)}
            onKeyDown={onKeyDown}
          />
        </div>
        {ghostSuffix ? (
          <div className="ui-ghost-input-hints">
            <button
              type="button"
              className="ui-ghost-input-accept ui-hit-expand"
              aria-label="接纳整句补全"
              onMouseDown={(e) => e.preventDefault()}
              onClick={acceptFull}
            >
              <span className="ui-ghost-input-kbd-only">Tab</span>
              <span>接纳</span>
            </button>
          </div>
        ) : null}
      </div>
      {activeHint ? (
        <span id={helpId} className="ui-ghost-input-help" aria-live="polite">
          {activeHint}
        </span>
      ) : null}
    </div>
  );
}

export interface UiGenerativeViewProps {
  spec: unknown;
  catalog?: GenerativeUiCatalog;
  streaming?: boolean;
  maxDepth?: number;
  maxNodes?: number;
  showDiagnostics?: boolean;
  emptyText?: string;
  label?: string;
  className?: string;
}

function genStr(v: unknown, fallback = ""): string {
  if (typeof v === "string") return v;
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  return fallback;
}

function genNums(v: unknown): number[] {
  if (!Array.isArray(v)) return [];
  return v.filter((n): n is number => typeof n === "number" && Number.isFinite(n));
}

function renderGenSpark(values: number[], width: number, height: number, area = false): ReactNode {
  if (values.length < 2) return null;
  const s = sampleSparkSeries(values, width, height, 3);
  const last = s.points[s.points.length - 1];
  return (
    <svg className="ui-gen-spark-svg" viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      {area ? (
        <>
          <line className="ui-gen-spark-grid" x1={0} y1={height * 0.25} x2={width} y2={height * 0.25} />
          <line className="ui-gen-spark-grid" x1={0} y1={height * 0.65} x2={width} y2={height * 0.65} />
          <path className="ui-gen-spark-area" d={s.areaPath} />
        </>
      ) : null}
      <path className="ui-gen-spark-line" d={s.linePath} fill="none" />
      {last ? <circle className="ui-gen-spark-dot" cx={last.x} cy={last.y} r={2.5} /> : null}
    </svg>
  );
}

function renderGenerativeNode(node: GenerativeUiNode): ReactNode {
  const { id, type, props: p, children = [] } = node;

  if (type === "stack") {
    const direction = p.direction === "row" ? "row" : "column";
    const gap = typeof p.gap === "number" ? `${p.gap}px` : genStr(p.gap, "12px");
    return (
      <div key={id} className="ui-gen-stack" data-direction={direction} style={{ gap }}>
        {children.map(renderGenerativeNode)}
      </div>
    );
  }
  if (type === "grid") {
    const cols = typeof p.columns === "number" ? Math.max(1, Math.min(6, Math.round(p.columns))) : 2;
    const gap = typeof p.gap === "number" ? `${p.gap}px` : genStr(p.gap, "12px");
    return (
      <div
        key={id}
        className="ui-gen-grid"
        style={{ "--ui-gen-cols": String(cols), gap } as CSSProperties}
      >
        {children.map(renderGenerativeNode)}
      </div>
    );
  }
  if (type === "stat-strip") {
    return (
      <div key={id} className="ui-stat-strip" aria-label={genStr(p.label) || undefined}>
        {children.map(renderGenerativeNode)}
      </div>
    );
  }
  if (type === "panel") {
    const title = genStr(p.title);
    const eyebrow = genStr(p.eyebrow);
    const description = genStr(p.description);
    return (
      <section key={id} className="ui-panel ui-gen-panel" data-tone={genStr(p.tone) || undefined}>
        {title || eyebrow || description ? (
          <header className="ui-gen-panel-head">
            {eyebrow ? <span className="ui-gen-eyebrow">{eyebrow}</span> : null}
            {title ? <strong className="ui-gen-panel-title">{title}</strong> : null}
            {description ? <p className="ui-gen-panel-desc">{description}</p> : null}
          </header>
        ) : null}
        <div className="ui-gen-panel-body">{children.map(renderGenerativeNode)}</div>
      </section>
    );
  }
  if (type === "stat-card") {
    const series = genNums(p.sparkline);
    const delta = genStr(p.delta);
    const hint = genStr(p.hint);
    return (
      <article
        key={id}
        className="ui-stat-card"
        data-variant={p.variant === "strip" ? "strip" : "card"}
        data-tone={genStr(p.tone) || undefined}
      >
        <div className="ui-stat-head">
          <span className="ui-stat-label">{genStr(p.label)}</span>
          {delta ? <span className="ui-stat-delta">{delta}</span> : null}
        </div>
        <div className="ui-stat-body">
          <strong className="ui-stat-value">{genStr(p.value, "—")}</strong>
          {series.length >= 2 ? renderGenSpark(series, 88, 28, false) : null}
        </div>
        {hint ? <p className="ui-stat-hint">{hint}</p> : null}
      </article>
    );
  }
  if (type === "spark-area") {
    const series = genNums(p.values);
    const unit = genStr(p.unit);
    const latest = series.length ? `${series[series.length - 1]}${unit}` : "—";
    const height = typeof p.height === "number" ? Math.max(48, Math.min(200, p.height)) : 88;
    return (
      <figure key={id} className="ui-gen-spark-card" data-tone={genStr(p.tone) || undefined}>
        <figcaption className="ui-gen-spark-head">
          <span>{genStr(p.label, "趋势")}</span>
          <strong>{latest}</strong>
        </figcaption>
        {renderGenSpark(series, 280, height, true)}
      </figure>
    );
  }
  if (type === "alert") {
    const title = genStr(p.title);
    const desc = genStr(p.description);
    return (
      <div key={id} className="ui-alert" role="status" data-tone={genStr(p.tone, "info")}>
        {title ? <strong>{title}</strong> : null}
        {desc ? <p>{desc}</p> : null}
      </div>
    );
  }
  if (type === "badge") {
    return (
      <span key={id} className="ui-badge" data-tone={genStr(p.tone, "neutral")}>
        {genStr(p.label)}
      </span>
    );
  }
  if (type === "table") {
    const columns = Array.isArray(p.columns) ? p.columns.map((c) => genStr(c)) : [];
    const rows = Array.isArray(p.rows) ? p.rows : [];
    const caption = genStr(p.caption);
    return (
      <div key={id} className="ui-gen-table-wrap">
        <table className="ui-table ui-gen-table">
          {caption ? <caption>{caption}</caption> : null}
          {columns.length ? (
            <thead>
              <tr>
                {columns.map((col, idx) => (
                  <th key={idx}>{col}</th>
                ))}
              </tr>
            </thead>
          ) : null}
          <tbody>
            {rows.map((row, rIdx) => {
              const cells = Array.isArray(row)
                ? row.map((v) => genStr(v))
                : row && typeof row === "object"
                  ? columns.map((col) => genStr((row as Record<string, unknown>)[col]))
                  : [genStr(row)];
              return (
                <tr key={rIdx}>
                  {cells.map((cell, cIdx) => (
                    <td key={cIdx}>{cell}</td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }
  if (type === "kv-list") {
    const items = Array.isArray(p.items) ? p.items : [];
    const title = genStr(p.title);
    return (
      <div key={id} className="ui-gen-kv-wrap">
        {title ? <strong className="ui-gen-kv-title">{title}</strong> : null}
        <dl className="ui-gen-kv">
          {items.map((entry, idx) => {
            const obj = entry && typeof entry === "object" ? (entry as Record<string, unknown>) : {};
            return (
              <Fragment key={idx}>
                <dt>{genStr(obj.label ?? obj.key)}</dt>
                <dd>{genStr(obj.value)}</dd>
              </Fragment>
            );
          })}
        </dl>
      </div>
    );
  }
  if (type === "code") {
    const title = genStr(p.title);
    const lang = genStr(p.language);
    return (
      <div key={id} className="ui-gen-code">
        {title || lang ? (
          <header className="ui-gen-code-head">
            <span>{title || lang}</span>
            {title && lang ? <code>{lang}</code> : null}
          </header>
        ) : null}
        <pre>
          <code>{genStr(p.code)}</code>
        </pre>
      </div>
    );
  }
  return (
    <p
      key={id}
      className="ui-gen-text"
      data-variant={genStr(p.variant, "body")}
      data-muted={p.muted ? "true" : undefined}
    >
      {genStr(p.content)}
    </p>
  );
}

export function UiGenerativeView({
  spec,
  catalog,
  streaming = false,
  maxDepth = 6,
  maxNodes = 80,
  showDiagnostics = false,
  emptyText = "暂无可渲染的生成式界面结构",
  label = "生成式界面视图",
  className,
}: UiGenerativeViewProps) {
  const validated = useMemo(
    () =>
      validateGenerativeUiSpec(spec, {
        catalog,
        maxDepth,
        maxNodes,
        allowPartial: true,
      }),
    [spec, catalog, maxDepth, maxNodes],
  );

  return (
    <section
      className={classes("ui-generative-view", className)}
      aria-label={label}
      data-streaming={streaming || validated.partial ? "true" : undefined}
      data-ok={validated.ok ? "true" : "false"}
    >
      {validated.root ? (
        renderGenerativeNode(validated.root)
      ) : (
        <div className="ui-gen-empty" role="status">
          {emptyText}
        </div>
      )}
      {showDiagnostics && validated.issues.length > 0 ? (
        <details className="ui-gen-diagnostics">
          <summary>
            安全校验拦截 {validated.issues.length} 项（已剥离 {validated.strippedProps} 个不安全属性）
          </summary>
          <ul>
            {validated.issues.map((issue, idx) => (
              <li key={idx}>
                <code>{issue.code}</code> {issue.path} — {issue.message}
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </section>
  );
}

export interface CritiqueHistoryItem {
  round: number;
  score: number;
}

export type CritiqueStatus = "critiquing" | "passed" | "needs-tune" | "error";

export interface UiCritiqueCardProps {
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
  onApply?: (rerun: boolean) => void;
  onDismiss?: () => void;
  className?: string;
}

export function UiCritiqueCard({
  round = 1,
  status,
  title,
  score,
  targetScore = 85,
  history = [],
  summary,
  issues = [],
  suggestions = [],
  originalText = "",
  tunedText = "",
  tunedLabel = "调优后提示词",
  issuesTitle = "发现问题",
  suggestionsTitle = "改进建议",
  applyLabel = "采纳优化",
  rerunLabel = "采纳并重跑",
  dismissLabel = "收起诊断",
  errorMessage,
  label = "AI 审片与调优诊断",
  onApply,
  onDismiss,
  className,
}: UiCritiqueCardProps) {
  const resolvedStatus: CritiqueStatus =
    status ??
    (errorMessage && score === undefined
      ? "error"
      : typeof score === "number" && score >= targetScore
        ? "passed"
        : "needs-tune");

  const headingText =
    title ??
    (resolvedStatus === "critiquing"
      ? "AI 审片中..."
      : resolvedStatus === "error"
        ? errorMessage || "评审异常"
        : resolvedStatus === "passed"
          ? "已达标"
          : "待优化");

  const scoreTone =
    resolvedStatus === "passed"
      ? "success"
      : resolvedStatus === "error"
        ? "danger"
        : "warning";

  const diffParts = useMemo(() => {
    const before = originalText.trim();
    const after = tunedText.trim();
    if (!before || !after || before === after) return null;
    return computeWordDiff(before, after);
  }, [originalText, tunedText]);

  const historyText =
    history.length > 1
      ? history.map((item) => `R${item.round}:${item.score}`).join(" / ")
      : "";

  return (
    <section
      className={classes("ui-critique-card", className)}
      data-status={resolvedStatus}
      aria-live="polite"
      aria-label={label}
    >
      <header className="ui-critique-head">
        <div className="ui-critique-title-group">
          <span className="ui-critique-round">{`R${round}`}</span>
          <strong className="ui-critique-heading">{headingText}</strong>
          {historyText ? <span className="ui-critique-trail">{historyText}</span> : null}
        </div>
        <div className="ui-critique-head-right">
          {typeof score === "number" ? (
            <span className="ui-badge" data-tone={scoreTone}>
              {score} 分
            </span>
          ) : null}
          <button
            type="button"
            className="ui-ai-btn"
            data-variant="ghost"
            aria-label={dismissLabel}
            onClick={onDismiss}
          >
            {dismissLabel}
          </button>
        </div>
      </header>

      {summary ? <p className="ui-critique-summary">{summary}</p> : null}

      {issues.length > 0 || suggestions.length > 0 ? (
        <div className="ui-critique-lists">
          {issues.length > 0 ? (
            <div className="ui-critique-list-block">
              <span className="ui-critique-list-title">{issuesTitle}</span>
              <ul>
                {issues.map((item, idx) => (
                  <li key={`${idx}-${item}`}>{item}</li>
                ))}
              </ul>
            </div>
          ) : null}
          {suggestions.length > 0 ? (
            <div className="ui-critique-list-block">
              <span className="ui-critique-list-title">{suggestionsTitle}</span>
              <ul>
                {suggestions.map((item, idx) => (
                  <li key={`${idx}-${item}`}>{item}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ) : null}

      {tunedText ? (
        <div className="ui-critique-diff-wrap">
          <span className="ui-critique-list-title">{tunedLabel}</span>
          <p className="ui-critique-diff-box">
            {diffParts
              ? diffParts.map((part, idx) =>
                  part.type === "added" ? (
                    <ins key={idx} className="ui-critique-diff-add">
                      {part.text}
                    </ins>
                  ) : part.type === "removed" ? (
                    <del key={idx} className="ui-critique-diff-del">
                      {part.text}
                    </del>
                  ) : (
                    <span key={idx}>{part.text}</span>
                  ),
                )
              : tunedText}
          </p>
          <div className="ui-critique-actions">
            <button type="button" className="ui-ai-btn" onClick={() => onApply?.(false)}>
              {applyLabel}
            </button>
            <button
              type="button"
              className="ui-ai-btn"
              data-variant="primary"
              onClick={() => onApply?.(true)}
            >
              {rerunLabel}
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}

export interface UiPreviewBannerProps {
  active?: boolean;
  label?: string;
  subject: string;
  badge?: string;
  sticky?: boolean;
  tone?: "accent" | "surface" | "warning";
  primaryLabel?: string;
  secondaryLabel?: string;
  exitLabel?: string;
  escapeToExit?: boolean;
  ariaLabel?: string;
  actions?: ReactNode;
  onPrimary?: () => void;
  onSecondary?: () => void;
  onExit?: () => void;
  className?: string;
}

export function UiPreviewBanner({
  active = true,
  label = "正在实时试穿",
  subject,
  badge,
  sticky = true,
  tone = "accent",
  primaryLabel,
  secondaryLabel,
  exitLabel = "退出预览",
  escapeToExit = true,
  ariaLabel = "实时预览确认条",
  actions,
  onPrimary,
  onSecondary,
  onExit,
  className,
}: UiPreviewBannerProps) {
  useEffect(() => {
    if (!active || !escapeToExit || typeof window === "undefined") return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") onExit?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active, escapeToExit, onExit]);

  if (!active) return null;

  return (
    <aside
      className={classes("ui-preview-banner", className)}
      role="status"
      aria-live="polite"
      aria-label={ariaLabel}
      data-sticky={sticky ? "true" : undefined}
      data-tone={tone}
    >
      <div className="ui-preview-banner-info">
        <span className="ui-preview-banner-dot" aria-hidden="true" />
        <span>{label}</span>
        <strong className="ui-preview-banner-subject">{subject}</strong>
        {badge ? <span className="ui-preview-banner-badge">{badge}</span> : null}
      </div>
      <div className="ui-preview-banner-actions">
        {actions}
        {secondaryLabel ? (
          <button type="button" className="ui-preview-banner-btn" onClick={onSecondary}>
            {secondaryLabel}
          </button>
        ) : null}
        {primaryLabel ? (
          <button
            type="button"
            className="ui-preview-banner-btn"
            data-primary="true"
            onClick={onPrimary}
          >
            {primaryLabel}
          </button>
        ) : null}
        <button type="button" className="ui-preview-banner-btn" onClick={onExit}>
          <span>{exitLabel}</span>
          {escapeToExit ? <kbd className="ui-preview-banner-kbd">Esc</kbd> : null}
        </button>
      </div>
    </aside>
  );
}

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

const DEFAULT_TOKEN_FIELDS: ReadonlyArray<ThemeTokenField> = [
  { key: "canvas", label: "画布底色", cssVar: "--ui-bg", fallback: THEME_EDITOR_DEFAULTS.canvas },
  { key: "sidebar", label: "侧栏底色", cssVar: "--ui-soft", fallback: THEME_EDITOR_DEFAULTS.sidebar },
  { key: "surface", label: "卡片表面", cssVar: "--ui-surface", fallback: THEME_EDITOR_DEFAULTS.surface },
  { key: "text", label: "正文文字", cssVar: "--ui-text", fallback: THEME_EDITOR_DEFAULTS.text },
  { key: "accent", label: "强调主色", cssVar: "--ui-primary", fallback: THEME_EDITOR_DEFAULTS.accent },
  { key: "border", label: "描边分隔", cssVar: "--ui-border", fallback: THEME_EDITOR_DEFAULTS.border },
];

const DEFAULT_TOKEN_PRESETS: ReadonlyArray<ThemeTokenPreset> = [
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

export interface UiThemeTokenEditorProps {
  value?: Record<string, string>;
  defaultValue?: Record<string, string>;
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
  onChange?: (tokens: Record<string, string>) => void;
  onPreset?: (preset: ThemeTokenPreset) => void;
  onTryon?: (tokens: Record<string, string>) => void;
  onExport?: (tokens: Record<string, string>) => void;
  onReset?: (tokens: Record<string, string>) => void;
  className?: string;
}

export function UiThemeTokenEditor({
  value,
  defaultValue,
  title = "可视化调色台",
  fields,
  presets,
  showLivePreview = true,
  previewTitle = "实时令牌预览",
  previewDescription = "即时核对底色、侧栏、卡片表面、正文与强调主色对比层级。",
  tryonLabel = "实时试穿",
  exportLabel = "导出令牌",
  resetLabel = "重置",
  showTryon = true,
  showExport = true,
  label = "可视化主题令牌编辑器",
  onChange,
  onPreset,
  onTryon,
  onExport,
  onReset,
  className,
}: UiThemeTokenEditorProps) {
  const resolvedFields = fields && fields.length ? fields : DEFAULT_TOKEN_FIELDS;
  const resolvedPresets = presets && presets.length ? presets : DEFAULT_TOKEN_PRESETS;

  const baseDefaults = useMemo(() => {
    const out: Record<string, string> = {};
    for (const f of resolvedFields) out[f.key] = f.fallback || THEME_EDITOR_FALLBACK;
    return out;
  }, [resolvedFields]);

  const [internal, setInternal] = useState<Record<string, string>>(() => ({
    ...baseDefaults,
    ...(defaultValue || {}),
  }));

  const currentTokens = useMemo(
    () => (value ? { ...baseDefaults, ...value } : { ...baseDefaults, ...internal }),
    [baseDefaults, value, internal],
  );

  const activePresetId = useMemo(() => {
    for (const preset of resolvedPresets) {
      const keys = Object.keys(preset.tokens);
      if (
        keys.length > 0 &&
        keys.every((k) => (currentTokens[k] || "").toLowerCase() === preset.tokens[k].toLowerCase())
      ) {
        return preset.id;
      }
    }
    return "";
  }, [currentTokens, resolvedPresets]);

  const commit = (next: Record<string, string>) => {
    if (!value) setInternal(next);
    onChange?.(next);
  };

  const accent = currentTokens.accent || THEME_EDITOR_FALLBACK;
  const previewStyle = {
    "--ui-te-canvas": currentTokens.canvas || THEME_EDITOR_DEFAULTS.canvas,
    "--ui-te-sidebar": currentTokens.sidebar || THEME_EDITOR_DEFAULTS.sidebar,
    "--ui-te-surface": currentTokens.surface || THEME_EDITOR_DEFAULTS.surface,
    "--ui-te-text": currentTokens.text || THEME_EDITOR_DEFAULTS.text,
    "--ui-te-accent": accent,
    "--ui-te-accent-ink": hexContrastInk(accent),
    "--ui-te-border": currentTokens.border || THEME_EDITOR_DEFAULTS.border,
  } as CSSProperties;

  return (
    <section className={classes("ui-token-editor", className)} aria-label={label}>
      <header className="ui-token-editor-head">
        <h3 className="ui-token-editor-title">{title}</h3>
        <div className="ui-token-editor-presets" role="group" aria-label="快捷主题预设">
          {resolvedPresets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="ui-token-preset-chip"
              aria-pressed={activePresetId === preset.id ? "true" : "false"}
              onClick={() => {
                const next = { ...currentTokens, ...preset.tokens };
                commit(next);
                onPreset?.(preset);
              }}
            >
              <span
                className="ui-token-preset-swatch"
                style={{ background: preset.swatch || preset.tokens.accent || THEME_EDITOR_FALLBACK }}
                aria-hidden="true"
              />
              <span>{preset.label}</span>
            </button>
          ))}
        </div>
      </header>

      <div className="ui-token-editor-grid">
        {resolvedFields.map((field) => {
          const hex = currentTokens[field.key] || field.fallback || THEME_EDITOR_FALLBACK;
          return (
            <label key={field.key} className="ui-token-color-ctl">
              <input
                type="color"
                aria-label={field.label}
                value={hex}
                onChange={(event) => commit({ ...currentTokens, [field.key]: event.target.value })}
              />
              <span className="ui-token-color-meta">
                <span>{field.label}</span>
                <code>{hex.toUpperCase()}</code>
              </span>
            </label>
          );
        })}
      </div>

      {showLivePreview ? (
        <div
          className="ui-token-preview"
          style={previewStyle}
          aria-label="令牌对比度实时沙箱"
        >
          <div className="ui-token-preview-rail" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div className="ui-token-preview-stage">
            <div className="ui-token-preview-card">
              <div className="ui-token-preview-card-head">
                <strong>{previewTitle}</strong>
                <span className="ui-token-preview-pill">主按钮</span>
              </div>
              <p>{previewDescription}</p>
            </div>
          </div>
        </div>
      ) : null}

      <footer className="ui-token-editor-foot">
        <button
          type="button"
          className="ui-ai-btn"
          data-variant="ghost"
          onClick={() => {
            commit({ ...baseDefaults });
            onReset?.({ ...baseDefaults });
          }}
        >
          {resetLabel}
        </button>
        <div className="ui-token-editor-presets">
          {showExport ? (
            <button
              type="button"
              className="ui-ai-btn"
              onClick={() => onExport?.({ ...currentTokens })}
            >
              {exportLabel}
            </button>
          ) : null}
          {showTryon ? (
            <button
              type="button"
              className="ui-ai-btn"
              data-variant="primary"
              onClick={() => onTryon?.({ ...currentTokens })}
            >
              {tryonLabel}
            </button>
          ) : null}
        </div>
      </footer>
    </section>
  );
}
