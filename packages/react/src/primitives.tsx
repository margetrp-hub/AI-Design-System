"use client";
import {
  createContext,
  useContext,
  forwardRef,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ReactNode,
} from "react";
import { Slot } from "@radix-ui/react-slot";
import type { CategoryColor, TokenOptions } from "@ai-design-system/tokens";

export interface UiThemeOptions extends TokenOptions {
  scale?: number;
}

const ThemeContext = createContext<UiThemeOptions>({});
export const classes = (...values: (string | undefined | false)[]) =>
  values.filter(Boolean).join(" ");

export function themeAttributes(theme: UiThemeOptions = {}) {
  return {
    "data-ui-skin": theme.skin ?? "pearl",
    "data-ui-mode": theme.mode ?? "light",
    "data-ui-density": theme.density ?? "comfortable",
    "data-ui-palette": theme.palette ?? "default",
    "data-ui-design": theme.design,
    "data-ui-font": theme.font ?? "geist",
    "data-ui-heading-font": theme.headingFont ?? "geist",
    "data-ui-motion": theme.motion ?? "standard",
    "data-ui-material": "solid",
    style: {
      "--ui-font-scale": Math.max(1, Math.min(1.2, theme.scale ?? 1)),
    } as CSSProperties,
  };
}

export function useUiThemeAttributes() {
  return themeAttributes(useContext(ThemeContext));
}

export function UiTheme({
  theme,
  children,
  className,
  style,
  ...props
}: ComponentPropsWithoutRef<"div"> & {
  theme: UiThemeOptions;
  children: ReactNode;
}) {
  const attributes = themeAttributes(theme);
  return (
    <ThemeContext.Provider value={theme}>
      <div
        {...props}
        {...attributes}
        className={classes("ui-theme", className)}
        style={{ ...attributes.style, ...style }}
      >
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

export interface UiButtonProps extends ComponentPropsWithoutRef<"button"> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "link";
  size?: "default" | "sm" | "lg" | "icon" | "icon-sm" | "icon-lg";
  asChild?: boolean;
}

export const UiButton = forwardRef<HTMLButtonElement, UiButtonProps>(
  function UiButton(
    {
      className,
      variant = "primary",
      size = "default",
      asChild = false,
      ...props
    },
    ref,
  ) {
    const Component = asChild ? Slot : "button";
    return (
      <Component
        {...props}
        ref={ref}
        className={classes("ui-button", className)}
        data-variant={variant}
        data-size={size}
      />
    );
  },
);

export const UiSurface = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<"div">
>(function UiSurface({ className, ...props }, ref) {
  return (
    <div {...props} ref={ref} className={classes("ui-surface", className)} />
  );
});

export interface UiBadgeProps extends ComponentPropsWithoutRef<"span"> {
  tone?: "neutral" | "accent" | "info" | "success" | "warning" | "danger";
  color?: CategoryColor;
}

export function UiBadge({
  tone = "neutral",
  color,
  className,
  children,
  ...props
}: UiBadgeProps) {
  return (
    <span
      {...props}
      className={classes("ui-badge", className)}
      data-tone={tone}
      data-ui-color={tone === "neutral" ? color : undefined}
    >
      {children}
    </span>
  );
}

export interface UiPanelProps extends ComponentPropsWithoutRef<"section"> {
  title?: string;
  description?: string;
  color?: CategoryColor;
  actions?: ReactNode;
}

export function UiPanel({
  title,
  description,
  color,
  actions,
  className,
  children,
  ...props
}: UiPanelProps) {
  return (
    <section
      {...props}
      className={classes("ui-panel", className)}
      data-ui-color={color}
    >
      {(title || actions) && (
        <header className="ui-panel-header">
          <div>
            {title && <h3>{title}</h3>}
            {description && <p>{description}</p>}
          </div>
          {actions && <div className="ui-actions">{actions}</div>}
        </header>
      )}
      <div className="ui-panel-body">{children}</div>
    </section>
  );
}

export interface UiAlertProps extends ComponentPropsWithoutRef<"div"> {
  title: string;
  description?: string;
  tone?: "neutral" | "info" | "success" | "warning" | "danger";
  live?: boolean;
  action?: ReactNode;
}

export function UiAlert({
  title,
  description,
  tone = "neutral",
  live = false,
  action,
  className,
  children,
  ...props
}: UiAlertProps) {
  return (
    <div
      {...props}
      className={classes("ui-alert", className)}
      data-tone={tone}
      role={live ? (tone === "danger" ? "alert" : "status") : undefined}
    >
      <span className="ui-alert-marker" aria-hidden="true">
        {tone === "success"
          ? "✓"
          : tone === "neutral" || tone === "info"
            ? "i"
            : "!"}
      </span>
      <div className="ui-alert-copy">
        <strong>{title}</strong>
        {description && <p>{description}</p>}
        {children}
      </div>
      {action && <div className="ui-alert-action">{action}</div>}
    </div>
  );
}

export interface UiEmptyStateProps extends ComponentPropsWithoutRef<"div"> {
  title: string;
  description: string;
}

export function UiEmptyState({
  title,
  description,
  className,
  children,
  ...props
}: UiEmptyStateProps) {
  return (
    <div {...props} className={classes("ui-empty", className)}>
      <strong>{title}</strong>
      <p>{description}</p>
      {children}
    </div>
  );
}
