"use client";
import { useEffect, useState, type ReactNode } from "react";
import { classes, UiButton } from "../primitives/primitives.js";

export interface UiTestimonialCardProps {
  quote: string;
  author: string;
  role: string;
  company?: string;
  className?: string;
}

export function UiTestimonialCard({
  quote,
  author,
  role,
  company,
  className,
}: UiTestimonialCardProps) {
  return (
    <article className={classes("ui-testimonial-card", className)} aria-label={author}>
      <blockquote style={{ margin: 0, fontSize: "0.95em" }}>“{quote}”</blockquote>
      <footer style={{ fontSize: "var(--ui-font-caption)", color: "var(--ui-muted)" }}>
        <strong style={{ color: "var(--ui-text)" }}>{author}</strong> · {role}
        {company ? ` @ ${company}` : ""}
      </footer>
    </article>
  );
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface UiFaqAccordionProps {
  items: ReadonlyArray<FaqItem>;
  title?: string;
  className?: string;
}

export function UiFaqAccordion({
  items,
  title,
  className,
}: UiFaqAccordionProps) {
  return (
    <section className={classes("ui-faq-accordion", className)} aria-label={title || "常见问题"}>
      {title ? <strong>{title}</strong> : null}
      {items.map((item) => (
        <details
          key={item.id}
          style={{
            padding: "var(--ui-space-2) var(--ui-space-25)",
            border: "1px solid var(--ui-border)",
            borderRadius: "var(--ui-radius)",
          }}
        >
          <summary style={{ cursor: "pointer", fontWeight: 600 }}>{item.question}</summary>
          <p
            style={{
              margin: "var(--ui-space-2) 0 0",
              fontSize: "var(--ui-font-caption)",
              color: "var(--ui-muted)",
            }}
          >
            {item.answer}
          </p>
        </details>
      ))}
    </section>
  );
}

export interface ChangelogEntry {
  version: string;
  date: string;
  summary: string;
  tag?: string;
}

export interface UiChangelogListProps {
  entries: ReadonlyArray<ChangelogEntry>;
  title?: string;
  className?: string;
}

export function UiChangelogList({
  entries,
  title = "版本更新日志",
  className,
}: UiChangelogListProps) {
  return (
    <section className={classes("ui-changelog-list", className)} aria-label={title}>
      <strong>{title}</strong>
      {entries.map((entry) => (
        <article
          key={entry.version}
          style={{ paddingLeft: "var(--ui-space-3)", borderLeft: "2px solid var(--ui-border)" }}
        >
          <div className="ui-actions">
            <strong>{entry.version}</strong>
            <small style={{ color: "var(--ui-muted)" }}>{entry.date}</small>
            {entry.tag ? (
              <span className="ui-badge" data-tone="info">
                {entry.tag}
              </span>
            ) : null}
          </div>
          <p
            style={{
              margin: "var(--ui-space-1) 0 0",
              fontSize: "var(--ui-font-caption)",
              color: "var(--ui-muted)",
            }}
          >
            {entry.summary}
          </p>
        </article>
      ))}
    </section>
  );
}

export interface UiErrorPageProps {
  code: string | number;
  title: string;
  description: string;
  homeLabel?: string;
  retryLabel?: string;
  onHome?: () => void;
  onRetry?: () => void;
  className?: string;
}

export function UiErrorPage({
  code,
  title,
  description,
  homeLabel = "返回首页",
  retryLabel = "重试加载",
  onHome,
  onRetry,
  className,
}: UiErrorPageProps) {
  return (
    <section className={classes("ui-error-page", className)} aria-label={`${code} ${title}`}>
      <span className="ui-error-code">{code}</span>
      <h3 style={{ margin: 0 }}>{title}</h3>
      <p style={{ margin: 0, fontSize: "var(--ui-font-caption)", color: "var(--ui-muted)" }}>
        {description}
      </p>
      <div className="ui-actions">
        <UiButton size="sm" variant="primary" onClick={onHome}>
          {homeLabel}
        </UiButton>
        <UiButton size="sm" variant="ghost" onClick={onRetry}>
          {retryLabel}
        </UiButton>
      </div>
    </section>
  );
}

export interface ShortcutBinding {
  action: string;
  keys: ReadonlyArray<string>;
}

export interface UiShortcutHelpDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  title?: string;
  bindings: ReadonlyArray<ShortcutBinding>;
  className?: string;
}

export function UiShortcutHelpDialog({
  open = true,
  onOpenChange,
  title = "键盘快捷键速查",
  bindings,
  className,
}: UiShortcutHelpDialogProps) {
  useEffect(() => {
    if (!open || typeof window === "undefined") return;
    const onKeydown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange?.(false);
    };
    window.addEventListener("keydown", onKeydown);
    return () => window.removeEventListener("keydown", onKeydown);
  }, [open, onOpenChange]);

  if (!open) return null;
  return (
    <section
      className={classes("ui-shortcut-dialog", className)}
      role="dialog"
      aria-label={title}
    >
      <header className="ui-endpoint-head">
        <strong>{title}</strong>
        <UiButton size="sm" variant="ghost" onClick={() => onOpenChange?.(false)}>
          关闭
        </UiButton>
      </header>
      {bindings.map((item) => (
        <div
          key={item.action}
          className="ui-endpoint-head"
          style={{ fontSize: "var(--ui-font-caption)" }}
        >
          <span>{item.action}</span>
          <span className="ui-actions" style={{ gap: "var(--ui-space-1)" }}>
            {item.keys.map((k, idx) => (
              <kbd key={k + idx} className="ui-kbd">
                {k}
              </kbd>
            ))}
          </span>
        </div>
      ))}
    </section>
  );
}

export interface WizardStep {
  id: string;
  title: string;
}

export interface UiWizardShellProps {
  title: string;
  steps: ReadonlyArray<WizardStep>;
  activeStep?: number;
  defaultActiveStep?: number;
  onActiveStepChange?: (step: number) => void;
  onFinish?: () => void;
  children?: ReactNode;
  className?: string;
}

export function UiWizardShell({
  title,
  steps,
  activeStep,
  defaultActiveStep = 0,
  onActiveStepChange,
  onFinish,
  children,
  className,
}: UiWizardShellProps) {
  const [internal, setInternal] = useState(defaultActiveStep);
  const current = activeStep !== undefined ? activeStep : internal;
  const isLast = current >= steps.length - 1;

  const setStep = (next: number) => {
    if (activeStep === undefined) setInternal(next);
    onActiveStepChange?.(next);
  };

  return (
    <section className={classes("ui-wizard-shell", className)} aria-label={title}>
      <header className="ui-endpoint-head">
        <strong>{title}</strong>
        <small style={{ color: "var(--ui-muted)" }}>
          步骤 {current + 1} / {steps.length}
        </small>
      </header>
      <div className="ui-actions">
        {steps.map((step, idx) => (
          <span
            key={step.id}
            className="ui-badge"
            data-tone={idx === current ? "accent" : idx < current ? "success" : "neutral"}
          >
            {idx + 1}. {step.title}
          </span>
        ))}
      </div>
      <div>{children}</div>
      <footer className="ui-endpoint-head">
        <UiButton
          size="sm"
          variant="ghost"
          disabled={current <= 0}
          onClick={() => setStep(Math.max(0, current - 1))}
        >
          上一步
        </UiButton>
        <UiButton
          size="sm"
          variant="primary"
          onClick={() =>
            isLast ? onFinish?.() : setStep(Math.min(steps.length - 1, current + 1))
          }
        >
          {isLast ? "完成配置" : "下一步"}
        </UiButton>
      </footer>
    </section>
  );
}
