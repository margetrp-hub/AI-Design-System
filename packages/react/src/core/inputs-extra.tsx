"use client";
import { useEffect, useId, useRef, useState, type CSSProperties, type ClipboardEvent, type KeyboardEvent } from "react";
import { classes, UiButton } from "../primitives/primitives.js";

export interface UiTagsInputProps {
  label: string;
  value?: ReadonlyArray<string>;
  defaultValue?: ReadonlyArray<string>;
  onValueChange?: (tags: string[]) => void;
  placeholder?: string;
  max?: number;
  disabled?: boolean;
  name?: string;
  className?: string;
}

export function UiTagsInput({
  label,
  value,
  defaultValue = [],
  onValueChange,
  placeholder = "输入后按 Enter",
  max = 8,
  disabled = false,
  name,
  className,
}: UiTagsInputProps) {
  const id = useId();
  const [internal, setInternal] = useState<string[]>([...defaultValue]);
  const [draft, setDraft] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [armed, setArmed] = useState(false);
  const shakeTimerRef = useRef<number | undefined>(undefined);
  const tags = value !== undefined ? value : internal;

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    };
  }, []);

  function triggerShake() {
    setShaking(false);
    if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    requestAnimationFrame(() => {
      setShaking(true);
      shakeTimerRef.current = window.setTimeout(() => setShaking(false), 450);
    });
  }

  function commit(next: string[]) {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  }

  function addRaw(raw: string) {
    if (disabled) return;
    const parts = raw
      .split(/[,，\n]/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (!parts.length) return;
    const next = [...tags];
    let hitLimitOrDup = false;
    for (const part of parts) {
      if (next.includes(part) || next.length >= max) {
        hitLimitOrDup = true;
        continue;
      }
      next.push(part);
    }
    const isRejected = hitLimitOrDup && next.length === tags.length;
    setInvalid(isRejected);
    setArmed(false);
    if (isRejected) triggerShake();
    if (next.length !== tags.length) commit(next);
    setDraft("");
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" || event.key === ",") {
      if (draft.trim()) {
        event.preventDefault();
        addRaw(draft);
      }
    } else if (event.key === "Backspace" && !draft && tags.length) {
      event.preventDefault();
      if (!armed) {
        setArmed(true);
      } else {
        commit(tags.slice(0, -1));
        setArmed(false);
        setInvalid(false);
      }
    } else if (armed) {
      setArmed(false);
    }
  }

  return (
    <div className={classes("ui-field", className)}>
      <div className="ui-tags-header">
        <label htmlFor={id}>{label}</label>
        <span className="ui-tags-counter" data-full={tags.length >= max || undefined} aria-hidden="true">
          {tags.length} / {max}
        </span>
      </div>
      <div
        className={classes("ui-tags", shaking && "ui-shake")}
        data-invalid={invalid || undefined}
        data-disabled={disabled || undefined}
      >
        {tags.map((tag, idx) => (
          <span
            key={tag}
            className="ui-tag"
            data-armed={(armed && idx === tags.length - 1) || undefined}
          >
            <span>{tag}</span>
            <button
              type="button"
              className="ui-tag-delete"
              aria-label={`删除标签 ${tag}`}
              disabled={disabled}
              onClick={() => {
                commit(tags.filter((t) => t !== tag));
                setArmed(false);
                setInvalid(false);
              }}
            >
              <svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
                <path d="M3 3l6 6M9 3l-6 6" />
              </svg>
            </button>
          </span>
        ))}
        <input
          id={id}
          type="text"
          className="ui-tags-editor"
          value={draft}
          placeholder={placeholder}
          disabled={disabled}
          aria-describedby={`${id}-hint`}
          onChange={(e) => {
            setDraft(e.target.value);
            setArmed(false);
            setInvalid(false);
          }}
          onBlur={() => setArmed(false)}
          onKeyDown={onKeyDown}
          onPaste={(e) => {
            const text = e.clipboardData?.getData("text") || "";
            if (/[,\n，]/.test(text)) {
              e.preventDefault();
              addRaw(text);
            }
          }}
        />
        {name
          ? tags.map((tag) => (
              <input key={`hidden-${tag}`} type="hidden" name={name} value={tag} />
            ))
          : null}
      </div>
      <p id={`${id}-hint`} className="ui-hint" data-invalid={invalid || undefined}>
        {invalid ? "标签重复或已达数量上限" : `最多 ${max} 个标签，按 Enter 或逗号确认`}
      </p>
    </div>
  );
}

export interface UiPinInputProps {
  label: string;
  length?: number;
  value?: ReadonlyArray<string>;
  defaultValue?: ReadonlyArray<string>;
  onValueChange?: (digits: string[]) => void;
  onComplete?: (code: string) => void;
  disabled?: boolean;
  mask?: boolean;
  name?: string;
  error?: string;
  separator?: boolean;
  className?: string;
}

export function UiPinInput({
  label,
  length = 6,
  value,
  defaultValue = [],
  onValueChange,
  onComplete,
  disabled = false,
  mask = false,
  name,
  error,
  separator = true,
  className,
}: UiPinInputProps) {
  const id = useId();
  const count = Math.max(1, Math.min(12, Math.floor(length) || 6));
  const splitAfter = separator ? (count === 6 ? 3 : count === 8 ? 4 : -1) : -1;
  const [internal, setInternal] = useState<string[]>(() =>
    Array.from({ length: count }, (_, i) => defaultValue[i] ?? ""),
  );
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const [shaking, setShaking] = useState(false);
  const prevErrorRef = useRef<string | undefined>(undefined);
  const refs = useRef<Array<HTMLInputElement | null>>([]);

  const digits = Array.from({ length: count }, (_, i) =>
    (value !== undefined ? value[i] : internal[i]) ?? "",
  );
  const isComplete = !error && digits.every((d) => d !== "");

  useEffect(() => {
    const prev = prevErrorRef.current;
    prevErrorRef.current = error;
    if (!error || error === prev) return;
    setShaking(true);
    const timer = window.setTimeout(() => setShaking(false), 450);
    return () => window.clearTimeout(timer);
  }, [error]);

  function commit(next: string[]) {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
    if (next.every((d) => d !== "")) {
      onComplete?.(next.join(""));
    }
  }

  function setAt(index: number, raw: string) {
    const cleaned = raw.replace(/\D/g, "");
    const next = [...digits];
    if (!cleaned) {
      next[index] = "";
      commit(next);
      return;
    }
    for (let k = 0; k < cleaned.length && index + k < count; k++) {
      next[index + k] = cleaned[k];
    }
    commit(next);
    const nextFocus = Math.min(count - 1, index + cleaned.length);
    refs.current[nextFocus]?.focus();
  }

  function handleKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Backspace") {
      event.preventDefault();
      const next = [...digits];
      if (next[index]) {
        next[index] = "";
        commit(next);
      } else if (index > 0) {
        next[index - 1] = "";
        commit(next);
        refs.current[index - 1]?.focus();
      }
    } else if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      refs.current[index - 1]?.focus();
    } else if (event.key === "ArrowRight" && index < count - 1) {
      event.preventDefault();
      refs.current[index + 1]?.focus();
    }
  }

  function handlePaste(index: number, event: ClipboardEvent<HTMLInputElement>) {
    const text = event.clipboardData?.getData("text") || "";
    const cleaned = text.replace(/\D/g, "");
    if (!cleaned) return;
    event.preventDefault();
    setAt(index, cleaned);
  }

  return (
    <div className={classes("ui-field", className)}>
      <label htmlFor={`${id}-pin-0`}>{label}</label>
      <div
        className={classes("ui-pin-input", shaking && "ui-shake")}
        data-complete={isComplete || undefined}
        data-invalid={Boolean(error) || undefined}
      >
        {digits.map((digit, i) => (
          <span key={i} style={{ display: "contents" }}>
            <span
              className="ui-pin-slot"
              data-filled={Boolean(digit) || undefined}
              data-active={focusedIndex === i || undefined}
            >
              <input
                ref={(el) => {
                  refs.current[i] = el;
                }}
                id={`${id}-pin-${i}`}
                type={mask ? "password" : "text"}
                inputMode="numeric"
                autoComplete={i === 0 ? "one-time-code" : "off"}
                maxLength={1}
                value={digit}
                disabled={disabled}
                className="ui-input ui-pin-digit"
                style={{ "--pin-i": i } as CSSProperties}
                data-filled={Boolean(digit) || undefined}
                aria-label={`${label}，第${i + 1}位`}
                aria-invalid={Boolean(error) || undefined}
                aria-describedby={error ? `${id}-error` : undefined}
                onFocus={() => setFocusedIndex(i)}
                onBlur={() => setFocusedIndex((cur) => (cur === i ? null : cur))}
                onChange={(e) => setAt(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                onPaste={(e) => handlePaste(i, e)}
              />
            </span>
            {i + 1 === splitAfter ? <span className="ui-pin-sep" aria-hidden="true" /> : null}
          </span>
        ))}
        {name ? <input type="hidden" name={name} value={digits.join("")} /> : null}
      </div>
      {error ? (
        <small id={`${id}-error`} className="ui-error ui-error-enter">
          {error}
        </small>
      ) : null}
    </div>
  );
}

function fileKey(file: File) {
  return `${file.name}/${file.size}/${file.lastModified}`;
}

function acceptFile(file: File, accept: string) {
  const rules = accept
    .toLowerCase()
    .split(",")
    .map((rule) => rule.trim())
    .filter(Boolean);
  return (
    !rules.length ||
    rules.some((rule) =>
      rule.startsWith(".")
        ? file.name.toLowerCase().endsWith(rule)
        : rule.endsWith("/*")
          ? file.type.toLowerCase().startsWith(rule.slice(0, -1))
          : file.type.toLowerCase() === rule,
    )
  );
}

export interface UiFilePickerProps {
  label: string;
  value?: ReadonlyArray<File>;
  defaultValue?: ReadonlyArray<File>;
  onValueChange?: (files: File[]) => void;
  onReject?: (errors: string[]) => void;
  accept?: string;
  maxBytes?: number;
  maxFiles?: number;
  multiple?: boolean;
  disabled?: boolean;
  className?: string;
}

export function UiFilePicker({
  label,
  value,
  defaultValue = [],
  onValueChange,
  onReject,
  accept = "",
  maxBytes = 10 * 1024 * 1024,
  maxFiles = 5,
  multiple = true,
  disabled = false,
  className,
}: UiFilePickerProps) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [internal, setInternal] = useState<File[]>([...defaultValue]);
  const [errors, setErrors] = useState<string[]>([]);
  const [dragDepth, setDragDepth] = useState(0);
  const files = value !== undefined ? value : internal;

  function commit(next: File[]) {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  }

  function addFiles(incoming: File[]) {
    if (disabled || !incoming.length) return;
    const nextErrors: string[] = [];
    for (const file of incoming) {
      if (!acceptFile(file, accept)) nextErrors.push(`${file.name}：文件类型不支持`);
      else if (file.size > maxBytes) nextErrors.push(`${file.name}：文件大小超出限制`);
    }
    const combined = multiple ? [...files, ...incoming] : [...incoming];
    const deduped = [
      ...new Map(combined.map((f) => [fileKey(f), f])).values(),
    ];
    if (deduped.length > (multiple ? maxFiles : 1)) {
      nextErrors.push("文件数量超出限制");
    }
    setErrors(nextErrors);
    if (nextErrors.length) onReject?.(nextErrors);
    else commit(deduped);
  }

  return (
    <div
      className={classes("ui-field", className)}
      role="group"
      aria-labelledby={id}
      aria-describedby={`${id}-status`}
    >
      <span id={id}>{label}</span>
      <div
        className="ui-file-drop"
        data-dragging={(dragDepth > 0 && !disabled) || undefined}
        data-disabled={disabled || undefined}
        onDragEnter={(e) => {
          e.preventDefault();
          setDragDepth((d) => d + 1);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setDragDepth((d) => Math.max(0, d - 1));
        }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          setDragDepth(0);
          addFiles(Array.from(e.dataTransfer?.files || []));
        }}
      >
        <input
          ref={inputRef}
          type="file"
          className="ui-sr-only"
          tabIndex={-1}
          aria-labelledby={id}
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={(e) => {
            addFiles(Array.from(e.target.files || []));
            e.target.value = "";
          }}
        />
        <strong>拖入文件，或点击选择</strong>
        <p>
          最多 {multiple ? maxFiles : 1} 个 · 每个不超过{" "}
          {Math.round((maxBytes / 1024 / 1024) * 10) / 10} MB
        </p>
        <UiButton disabled={disabled} onClick={() => inputRef.current?.click()}>
          选择文件
        </UiButton>
      </div>
      {files.length ? (
        <ul className="ui-file-list">
          {files.map((file) => (
            <li key={fileKey(file)}>
              <span className="ui-file-name" title={file.name}>
                {file.name}
              </span>
              <span className="ui-file-size">{(file.size / 1024).toFixed(1)} KB</span>
              <UiButton
                size="sm"
                variant="ghost"
                disabled={disabled}
                onClick={() =>
                  commit(files.filter((item) => fileKey(item) !== fileKey(file)))
                }
              >
                移除
              </UiButton>
            </li>
          ))}
        </ul>
      ) : null}
      <p id={`${id}-status`} className={errors.length ? "ui-error" : "ui-hint"} role="status">
        {errors[0] || `已选择 ${files.length} 个文件`}
      </p>
    </div>
  );
}
