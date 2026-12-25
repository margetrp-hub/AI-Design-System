"use client";
import { useState } from "react";
import { classes, UiButton } from "../primitives/primitives.js";
import { UiCopyButton } from "../primitives/feedback.js";

export interface UiInboxMessageRowProps {
  id: string;
  sender: string;
  subject: string;
  preview: string;
  receivedAt: string;
  unread?: boolean;
  onOpen?: (id: string) => void;
  className?: string;
}

export function UiInboxMessageRow({
  id,
  sender,
  subject,
  preview,
  receivedAt,
  unread = false,
  onOpen,
  className,
}: UiInboxMessageRowProps) {
  return (
    <article
      className={classes("ui-inbox-row", className)}
      data-unread={unread ? "true" : "false"}
      aria-label={subject}
    >
      <div style={{ display: "grid", gap: "var(--ui-space-05)" }}>
        <div className="ui-actions">
          <strong>{sender}</strong>
          <span className="ui-badge" data-tone={unread ? "accent" : "neutral"}>
            {unread ? "未读" : "已读"}
          </span>
        </div>
        <div style={{ fontSize: "var(--ui-font-caption)" }}>{subject}</div>
        <small style={{ color: "var(--ui-muted)" }}>{preview}</small>
      </div>
      <div className="ui-actions">
        <small style={{ color: "var(--ui-muted)" }}>{receivedAt}</small>
        <UiButton size="sm" variant="ghost" onClick={() => onOpen?.(id)}>
          阅读
        </UiButton>
      </div>
    </article>
  );
}

export interface UiVerificationCodeCardProps {
  service: string;
  code: string;
  expiresIn?: string;
  sender?: string;
  className?: string;
}

export function UiVerificationCodeCard({
  service,
  code,
  expiresIn,
  sender,
  className,
}: UiVerificationCodeCardProps) {
  return (
    <article className={classes("ui-verify-code-card", className)} aria-label={service}>
      <header className="ui-endpoint-head">
        <strong>{service}</strong>
        {expiresIn ? <small style={{ color: "var(--ui-muted)" }}>有效 {expiresIn}</small> : null}
      </header>
      <div className="ui-endpoint-head">
        <span className="ui-verify-code">{code}</span>
        <UiCopyButton text={code} label="复制验证码" />
      </div>
      {sender ? <small style={{ color: "var(--ui-muted)" }}>来源：{sender}</small> : null}
    </article>
  );
}

export interface UiAttachmentChipProps {
  filename: string;
  sizeLabel?: string;
  removable?: boolean;
  onRemove?: () => void;
  onDownload?: () => void;
  className?: string;
}

export function UiAttachmentChip({
  filename,
  sizeLabel,
  removable = false,
  onRemove,
  onDownload,
  className,
}: UiAttachmentChipProps) {
  return (
    <span className={classes("ui-attachment-chip", className)}>
      <span>{filename}</span>
      {sizeLabel ? <small style={{ color: "var(--ui-muted)" }}>({sizeLabel})</small> : null}
      <UiButton size="sm" variant="ghost" onClick={onDownload}>
        下载
      </UiButton>
      {removable ? (
        <UiButton size="sm" variant="ghost" onClick={onRemove}>
          移除
        </UiButton>
      ) : null}
    </span>
  );
}

export interface AssetMetaItem {
  key: string;
  value: string;
}

export interface UiAssetMetaDrawerProps {
  title: string;
  format: string;
  dimensions?: string;
  fileSize?: string;
  attributes?: ReadonlyArray<AssetMetaItem>;
  className?: string;
}

export function UiAssetMetaDrawer({
  title,
  format,
  dimensions,
  fileSize,
  attributes = [],
  className,
}: UiAssetMetaDrawerProps) {
  return (
    <aside className={classes("ui-asset-drawer", className)} aria-label={title}>
      <header className="ui-endpoint-head">
        <strong>{title}</strong>
        <span className="ui-badge" data-tone="info">
          {format}
        </span>
      </header>
      <div className="ui-model-meta">
        {dimensions ? <span>尺寸：{dimensions}</span> : null}
        {fileSize ? <span>大小：{fileSize}</span> : null}
      </div>
      {attributes.length ? (
        <div style={{ display: "grid", gap: "var(--ui-space-1)", fontSize: "var(--ui-font-caption)" }}>
          {attributes.map((attr) => (
            <div key={attr.key} className="ui-endpoint-head">
              <span style={{ color: "var(--ui-muted)" }}>{attr.key}</span>
              <span>{attr.value}</span>
            </div>
          ))}
        </div>
      ) : null}
    </aside>
  );
}

export interface UiRichCardPreviewProps {
  title: string;
  summary: string;
  domain: string;
  tag?: string;
  className?: string;
}

export function UiRichCardPreview({
  title,
  summary,
  domain,
  tag,
  className,
}: UiRichCardPreviewProps) {
  return (
    <article className={classes("ui-rich-preview", className)} aria-label={title}>
      <header className="ui-endpoint-head">
        <small style={{ color: "var(--ui-muted)" }}>{domain}</small>
        {tag ? (
          <span className="ui-badge" data-tone="neutral">
            {tag}
          </span>
        ) : null}
      </header>
      <strong>{title}</strong>
      <p style={{ margin: 0, fontSize: "var(--ui-font-caption)", color: "var(--ui-muted)" }}>
        {summary}
      </p>
    </article>
  );
}

export interface UiFormatConverterBarProps {
  sourceName: string;
  formats?: ReadonlyArray<string>;
  targetFormat?: string;
  defaultTargetFormat?: string;
  onTargetFormatChange?: (fmt: string) => void;
  onConvert?: (fmt: string) => void;
  className?: string;
}

export function UiFormatConverterBar({
  sourceName,
  formats = ["webp", "png", "avif", "mp4"],
  targetFormat,
  defaultTargetFormat = "webp",
  onTargetFormatChange,
  onConvert,
  className,
}: UiFormatConverterBarProps) {
  const [internal, setInternal] = useState(defaultTargetFormat);
  const current = targetFormat !== undefined ? targetFormat : internal;

  return (
    <div className={classes("ui-format-converter", className)}>
      <span style={{ fontSize: "var(--ui-font-caption)" }}>{sourceName} →</span>
      <select
        className="ui-select"
        value={current}
        aria-label="目标输出格式"
        onChange={(e) => {
          if (targetFormat === undefined) setInternal(e.target.value);
          onTargetFormatChange?.(e.target.value);
        }}
      >
        {formats.map((fmt) => (
          <option key={fmt} value={fmt}>
            {fmt.toUpperCase()}
          </option>
        ))}
      </select>
      <UiButton size="sm" variant="primary" onClick={() => onConvert?.(current)}>
        转换导出
      </UiButton>
    </div>
  );
}
