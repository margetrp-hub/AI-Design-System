"use client";
import { useId, useRef, useState, type KeyboardEvent } from "react";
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
  const tags = value !== undefined ? value : internal;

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
    setInvalid(hitLimitOrDup && next.length === tags.length);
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
      commit(tags.slice(0, -1));
      setInvalid(false);
    }
  }

  return (
    <div className={classes("ui-field", className)}>
      <label htmlFor={id}>{label}</label>
      <div className="ui-tags" data-disabled={disabled || undefined}>
        {tags.map((tag) => (
          <span key={tag} className="ui-tag">
            <span>{tag}</span>
            <button
              type="button"
              className="ui-tag-delete"
              aria-label={`删除标签 ${tag}`}
              disabled={disabled}
              onClick={() => {
                commit(tags.filter((t) => t !== tag));
                setInvalid(false);
              }}
            >
              ×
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
            setInvalid(false);
          }}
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
