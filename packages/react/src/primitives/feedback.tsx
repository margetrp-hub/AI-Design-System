"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import {
  createDelayedLoading,
  type DelayedLoadingController,
} from "@ai-design-system/effects";
import type { CategoryColor } from "@ai-design-system/tokens";
import { classes, UiButton, useUiPortalThemeProps } from "./primitives.js";

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastOptions {
  title: string;
  description?: string;
  tone?: "neutral" | "info" | "success" | "warning" | "danger";
  duration?: number;
  action?: ToastAction;
}

export interface ToastApi {
  notify: (options: ToastOptions) => string;
  dismiss: (id: string) => void;
  clear: () => void;
}

const ToastContext = createContext<ToastApi | null>(null);

export function useToast(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) throw new Error("useToast must be used inside UiToastProvider");
  return api;
}

export interface UiToastProviderProps {
  duration?: number;
  label?: string;
  children?: ReactNode | ((api: ToastApi) => ReactNode);
}

interface ToastEntry extends ToastOptions {
  id: string;
}

export function UiToastProvider({
  duration = 5000,
  label = "通知",
  children,
}: UiToastProviderProps) {
  const [items, setItems] = useState<ToastEntry[]>([]);
  const seqRef = useRef(0);
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const portalProps = useUiPortalThemeProps();

  const clearTimer = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
  }, []);

  const dismiss = useCallback(
    (id: string) => {
      clearTimer(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
    },
    [clearTimer],
  );

  const clear = useCallback(() => {
    for (const timer of timersRef.current.values()) clearTimeout(timer);
    timersRef.current.clear();
    setItems([]);
  }, []);

  const notify = useCallback(
    (options: ToastOptions) => {
      const id = `toast-${++seqRef.current}`;
      setItems((prev) => [...prev, { ...options, id }]);
      const ttl = options.duration ?? duration;
      if (ttl > 0 && Number.isFinite(ttl)) {
        timersRef.current.set(
          id,
          setTimeout(() => dismiss(id), ttl),
        );
      }
      return id;
    },
    [duration, dismiss],
  );

  useEffect(() => clear, [clear]);

  const api = useMemo<ToastApi>(
    () => ({ notify, dismiss, clear }),
    [notify, dismiss, clear],
  );

  return (
    <ToastContext.Provider value={api}>
      {typeof children === "function" ? children(api) : children}
      {typeof document !== "undefined" &&
        createPortal(
          <div {...portalProps} className={classes("ui-portal", portalProps.className)}>
            <ol className="ui-toast-viewport" aria-label={label} role="region">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="ui-toast"
                  data-tone={item.tone || "neutral"}
                  data-state="open"
                  role={item.tone === "danger" ? "alert" : "status"}
                >
                  <div className="ui-toast-body">
                    <div className="ui-toast-title">{item.title}</div>
                    {item.description ? (
                      <div className="ui-toast-description">{item.description}</div>
                    ) : null}
                  </div>
                  <div className="ui-toast-controls">
                    {item.action ? (
                      <button
                        type="button"
                        className="ui-toast-action"
                        onClick={() => {
                          item.action?.onClick();
                          dismiss(item.id);
                        }}
                      >
                        {item.action.label}
                      </button>
                    ) : null}
                    <button
                      type="button"
                      className="ui-toast-close"
                      aria-label="关闭通知"
                      onClick={() => dismiss(item.id)}
                    >
                      ×
                    </button>
                  </div>
                </li>
              ))}
            </ol>
          </div>,
          document.body,
        )}
    </ToastContext.Provider>
  );
}

export interface UiAvatarProps extends ComponentPropsWithoutRef<"span"> {
  name: string;
  fallback?: string;
  src?: string;
  size?: "sm" | "md" | "lg";
  color?: CategoryColor;
}

export function UiAvatar({
  name,
  fallback,
  src,
  size = "md",
  color,
  className,
  ...props
}: UiAvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | undefined>(undefined);
  const showImage = Boolean(src) && failedSrc !== src;
  const initials =
    fallback?.trim() || Array.from(name.trim()).slice(0, 2).join("") || "?";

  return (
    <span
      {...props}
      className={classes("ui-avatar", className)}
      data-size={size}
      data-ui-color={color}
      data-dense={Array.from(initials).length > 2 ? "true" : undefined}
      role={showImage ? undefined : "img"}
      aria-label={showImage ? undefined : name}
    >
      {showImage ? (
        <img
          src={src}
          alt={name}
          className="ui-avatar-image"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        initials
      )}
    </span>
  );
}

export interface UiSeparatorProps extends ComponentPropsWithoutRef<"div"> {
  label?: string;
}

export function UiSeparator({ label, className, ...props }: UiSeparatorProps) {
  return (
    <div
      {...props}
      className={classes("ui-divider", className)}
      role={label ? undefined : "separator"}
    >
      {label ? <span>{label}</span> : null}
    </div>
  );
}

export interface UiCopyButtonProps {
  text: string;
  label?: string;
  onCopied?: () => void;
  onError?: (error: unknown) => void;
  className?: string;
}

export function UiCopyButton({
  text,
  label = "复制",
  onCopied,
  onError,
  className,
}: UiCopyButtonProps) {
  const [state, setState] = useState<"idle" | "copying" | "copied" | "error">("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const revRef = useRef(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    revRef.current += 1;
    clearTimeout(timerRef.current);
    setState("idle");
  }, [text]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearTimeout(timerRef.current);
    };
  }, []);

  async function copy() {
    if (state === "copying") return;
    const rev = ++revRef.current;
    clearTimeout(timerRef.current);
    setState("copying");
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else if (typeof document !== "undefined" && typeof document.execCommand === "function") {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(ta);
        if (!ok) throw new Error("Fallback copy command failed");
      } else {
        throw new Error("Clipboard unavailable");
      }
      if (!mountedRef.current || rev !== revRef.current) return;
      setState("copied");
      onCopied?.();
      timerRef.current = setTimeout(() => {
        if (mountedRef.current && rev === revRef.current) setState("idle");
      }, 2000);
    } catch (error) {
      if (mountedRef.current && rev === revRef.current) {
        setState("error");
        onError?.(error);
      }
    }
  }

  return (
    <span className={classes("ui-copy", className)} data-state={state}>
      <UiButton loading={state === "copying"} onClick={copy}>
        {state !== "copying" ? (
          <svg
            className="ui-copy-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            {state === "copied" ? (
              <polyline points="20 6 9 17 4 12" />
            ) : state === "error" ? (
              <path d="M21 12a9 9 0 1 1-2.64-6.36M21 3v6h-6" />
            ) : (
              <>
                <rect x="9" y="9" width="13" height="13" rx="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </>
            )}
          </svg>
        ) : null}
        {state === "copied" ? "已复制" : state === "error" ? "重试复制" : label}
      </UiButton>
      <span className="ui-sr-only" role="status">
        {state === "copied"
          ? "复制成功"
          : state === "error"
            ? "复制失败，请重试或手动复制"
            : ""}
      </span>
    </span>
  );
}

export interface UiSkeletonProps extends ComponentPropsWithoutRef<"div"> {
  lines?: number;
  avatar?: boolean;
  loading?: boolean;
  delayMs?: number;
  minDurationMs?: number;
}

export function UiSkeleton({
  lines = 3,
  avatar = false,
  loading = true,
  delayMs = 0,
  minDurationMs = 320,
  children,
  className,
  ...props
}: UiSkeletonProps) {
  const [visible, setVisible] = useState(delayMs <= 0 ? loading : false);
  const ctrlRef = useRef<DelayedLoadingController | null>(null);

  useEffect(() => {
    if (delayMs <= 0) {
      ctrlRef.current?.destroy();
      ctrlRef.current = null;
      setVisible(loading);
      return;
    }
    const ctrl = createDelayedLoading({
      delayMs,
      minDurationMs,
      onChange: setVisible,
    });
    ctrlRef.current = ctrl;
    ctrl.setLoading(loading);
    return () => {
      ctrl.destroy();
      ctrlRef.current = null;
    };
  }, [delayMs, minDurationMs]);

  useEffect(() => {
    if (delayMs <= 0) {
      setVisible(loading);
    } else {
      ctrlRef.current?.setLoading(loading);
    }
  }, [loading, delayMs]);

  if (!visible) {
    return <>{children}</>;
  }

  const count = Math.max(0, Math.floor(lines));
  return (
    <div
      {...props}
      className={classes("ui-skeleton-group", className)}
      aria-hidden="true"
    >
      {avatar ? <span className="ui-skeleton ui-skeleton-avatar" /> : null}
      <div className="ui-skeleton-lines">
        {Array.from({ length: count }, (_, idx) => (
          <span key={idx} className="ui-skeleton" />
        ))}
      </div>
    </div>
  );
}

export interface UiProgressProps extends ComponentPropsWithoutRef<"div"> {
  label: string;
  value?: number | null;
  max?: number;
  color?: CategoryColor;
}

export function UiProgress({
  label,
  value = null,
  max = 100,
  color,
  className,
  ...props
}: UiProgressProps) {
  const limit = Number.isFinite(max) && max > 0 ? max : undefined;
  const current =
    limit !== undefined && typeof value === "number" && Number.isFinite(value)
      ? Math.min(limit, Math.max(0, value))
      : undefined;
  const percent =
    current === undefined || limit === undefined
      ? undefined
      : (current / limit) * 100;

  return (
    <div
      {...props}
      className={classes("ui-progress", className)}
      data-ui-color={color}
    >
      <div className="ui-progress-label">
        <span>{label}</span>
        <span>{percent === undefined ? "处理中" : `${Math.round(percent)}%`}</span>
      </div>
      <div
        className="ui-progress-track"
        role="progressbar"
        aria-label={label}
        aria-valuenow={current}
        aria-valuemin={0}
        aria-valuemax={limit}
        data-indeterminate={current === undefined || undefined}
      >
        <div
          className="ui-progress-fill"
          style={
            percent === undefined
              ? undefined
              : ({ "--ui-progress-scale": String(percent / 100) } as CSSProperties)
          }
        />
      </div>
    </div>
  );
}

export type AsyncStateStatus =
  | "idle"
  | "pending"
  | "refreshing"
  | "success"
  | "error"
  | "cancelled";

export interface UiAsyncStateProps extends ComponentPropsWithoutRef<"section"> {
  status: AsyncStateStatus;
  label: string;
  message?: string;
  progress?: number;
  retainContent?: boolean;
  cancellable?: boolean;
  onRetry?: () => void;
  onCancel?: () => void;
  loading?: ReactNode;
  error?: ReactNode;
}

export function UiAsyncState({
  status,
  label,
  message,
  progress,
  retainContent = false,
  cancellable = false,
  onRetry,
  onCancel,
  loading,
  error,
  children,
  className,
  ...props
}: UiAsyncStateProps) {
  const defaultMsg =
    status === "pending"
      ? "正在加载…"
      : status === "refreshing"
        ? "正在更新，保留已有内容…"
        : status === "error"
          ? "加载未完成，可重试。"
          : status === "cancelled"
            ? "已取消，可重新开始。"
            : "内容已更新。";

  return (
    <section
      {...props}
      className={classes("ui-async-state", className)}
      aria-label={label}
      aria-busy={status === "pending" || status === "refreshing"}
    >
      {status !== "idle" ? (
        <div className="ui-async-status">
          <p role="status">{message || defaultMsg}</p>
          {(status === "pending" || status === "refreshing") && cancellable ? (
            <UiButton onClick={() => onCancel?.()}>取消等待</UiButton>
          ) : null}
          {status === "error" || status === "cancelled" ? (
            <UiButton onClick={() => onRetry?.()}>重试加载</UiButton>
          ) : null}
        </div>
      ) : null}
      {status === "pending" || status === "refreshing" ? (
        <UiProgress label={`${label}进度`} value={progress} />
      ) : null}
      {retainContent || status === "success" || status === "idle" ? (
        children
      ) : status === "pending" ? (
        loading ?? <UiSkeleton lines={3} />
      ) : null}
      {status === "error" ? error : null}
    </section>
  );
}
