"use client";
import {
  Fragment,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { classes, useUiPortalThemeProps } from "../primitives/primitives.js";
import { computeFloatingStyle, focusTriggerTarget, UiDialog } from "../overlay/overlays.js";
import type { UiOption } from "../forms/forms.js";

export interface UiMenuItem {
  id: string;
  label: string;
  shortcut?: string;
  disabled?: boolean;
  danger?: boolean;
  separator?: boolean;
}

export interface UiDropdownMenuProps {
  items: ReadonlyArray<UiMenuItem>;
  label?: string;
  onSelect?: (id: string) => void;
  trigger?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export function UiDropdownMenu({
  items,
  label,
  onSelect,
  trigger,
  children,
  className,
}: UiDropdownMenuProps) {
  const baseId = useId();
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [floatingStyle, setFloatingStyle] = useState<CSSProperties>(() =>
    computeFloatingStyle(null, "bottom", "end", 240),
  );
  const anchorRef = useRef<HTMLSpanElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const portalProps = useUiPortalThemeProps();

  const updatePos = useCallback(() => {
    setFloatingStyle(computeFloatingStyle(anchorRef.current, "bottom", "end", 240));
  }, []);

  const closeMenu = useCallback((restore = false) => {
    setOpen(false);
    setHighlightedIndex(-1);
    if (restore) focusTriggerTarget(anchorRef.current);
  }, []);

  useEffect(() => {
    if (!open || typeof document === "undefined") return;
    updatePos();
    const raf = requestAnimationFrame(() => menuRef.current?.focus());
    const enabledIndexes = items
      .map((item, idx) => (!item.disabled ? idx : -1))
      .filter((idx) => idx >= 0);

    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu(true);
      } else if (event.key === "Tab") {
        closeMenu(false);
      } else if (event.key === "Home" && enabledIndexes.length) {
        event.preventDefault();
        setHighlightedIndex(enabledIndexes[0]);
      } else if (event.key === "End" && enabledIndexes.length) {
        event.preventDefault();
        setHighlightedIndex(enabledIndexes[enabledIndexes.length - 1]);
      } else if (event.key === "ArrowDown" && enabledIndexes.length) {
        event.preventDefault();
        setHighlightedIndex((prev) => {
          const pos = enabledIndexes.indexOf(prev);
          return enabledIndexes[(pos + 1) % enabledIndexes.length];
        });
      } else if (event.key === "ArrowUp" && enabledIndexes.length) {
        event.preventDefault();
        setHighlightedIndex((prev) => {
          const pos = enabledIndexes.indexOf(prev);
          return enabledIndexes[(pos - 1 + enabledIndexes.length) % enabledIndexes.length];
        });
      } else if ((event.key === "Enter" || event.key === " ") && highlightedIndex >= 0) {
        const picked = items[highlightedIndex];
        if (picked && !picked.disabled) {
          event.preventDefault();
          onSelect?.(picked.id);
          closeMenu(true);
        }
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (
        target &&
        !anchorRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        closeMenu(false);
      }
    };
    let posRaf = 0;
    const schedulePos = () => {
      if (!posRaf) {
        posRaf = requestAnimationFrame(() => {
          posRaf = 0;
          updatePos();
        });
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("resize", schedulePos, { passive: true });
    window.addEventListener("scroll", schedulePos, { capture: true, passive: true });
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(posRaf);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("resize", schedulePos);
      window.removeEventListener("scroll", schedulePos, true);
    };
  }, [open, items, highlightedIndex, onSelect, updatePos, closeMenu]);

  return (
    <>
      <span
        ref={anchorRef}
        style={{ display: "inline-flex" }}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => {
          if (open) closeMenu(true);
          else {
            updatePos();
            setOpen(true);
          }
        }}
      >
        {trigger ?? children}
      </span>
      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div {...portalProps}>
            <div style={floatingStyle}>
              <div
                ref={menuRef}
                role="menu"
                tabIndex={-1}
                aria-label={label}
                aria-activedescendant={
                  highlightedIndex >= 0 ? `${baseId}-item-${highlightedIndex}` : undefined
                }
                data-side="bottom"
                data-state="open"
                className={classes("ui-menu", className)}
              >
                {label ? <div className="ui-menu-label">{label}</div> : null}
                {items.map((item, idx) => (
                  <Fragment key={item.id}>
                    {item.separator ? <div className="ui-separator" role="separator" /> : null}
                    <div
                      id={`${baseId}-item-${idx}`}
                      role="menuitem"
                      aria-disabled={item.disabled || undefined}
                      data-disabled={item.disabled || undefined}
                      data-danger={item.danger || undefined}
                      data-highlighted={highlightedIndex === idx || undefined}
                      className="ui-menu-item"
                      onMouseEnter={() => {
                        if (!item.disabled) setHighlightedIndex(idx);
                      }}
                      onClick={() => {
                        if (item.disabled) return;
                        onSelect?.(item.id);
                        closeMenu(true);
                      }}
                    >
                      <span>{item.label}</span>
                      {item.shortcut ? <kbd>{item.shortcut}</kbd> : null}
                    </div>
                  </Fragment>
                ))}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

export interface UiComboboxProps {
  label: string;
  options: ReadonlyArray<UiOption>;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onSearch?: (query: string) => void;
  onRetry?: () => void;
  placeholder?: string;
  disabled?: boolean;
  loading?: boolean;
  error?: string;
  remote?: boolean;
  name?: string;
  className?: string;
}

export function UiCombobox({
  label,
  options,
  value,
  defaultValue = "",
  onValueChange,
  onSearch,
  onRetry,
  placeholder = "搜索或选择…",
  disabled = false,
  loading = false,
  error,
  remote = false,
  name,
  className,
}: UiComboboxProps) {
  const id = useId();
  const listId = `${id}-listbox`;
  const [internal, setInternal] = useState(defaultValue);
  const selectedValue = value !== undefined ? value : internal;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlighted, setHighlighted] = useState(-1);
  const composingRef = useRef(false);
  const anchorRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const portalProps = useUiPortalThemeProps();
  const [menuStyle, setMenuStyle] = useState<CSSProperties>(() =>
    computeFloatingStyle(null, "bottom", "start", 280),
  );

  const selectedLabel =
    options.find((o) => o.value === selectedValue)?.label ?? selectedValue;

  const filtered = useMemo(
    () =>
      remote
        ? options
        : options.filter((o) =>
            `${o.label} ${o.description || ""}`
              .toLocaleLowerCase()
              .includes(query.toLocaleLowerCase()),
          ),
    [remote, options, query],
  );

  const updatePos = useCallback(() => {
    const base = computeFloatingStyle(anchorRef.current, "bottom", "start", 280);
    const width = anchorRef.current?.getBoundingClientRect().width;
    setMenuStyle(width ? { ...base, width: Math.round(width) } : base);
  }, []);

  useEffect(() => {
    if (!open || typeof document === "undefined") return;
    updatePos();
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (
        target &&
        !anchorRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setOpen(false);
        setQuery("");
      }
    };
    let posRaf = 0;
    const schedulePos = () => {
      if (!posRaf) {
        posRaf = requestAnimationFrame(() => {
          posRaf = 0;
          updatePos();
        });
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("resize", schedulePos, { passive: true });
    window.addEventListener("scroll", schedulePos, { capture: true, passive: true });
    return () => {
      cancelAnimationFrame(posRaf);
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("resize", schedulePos);
      window.removeEventListener("scroll", schedulePos, true);
    };
  }, [open, updatePos]);

  function commitOption(next: string) {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
    setOpen(false);
    setQuery("");
    setHighlighted(-1);
  }

  return (
    <div className={classes("ui-field", className)}>
      <label htmlFor={id}>{label}</label>
      {name ? <input type="hidden" name={name} value={selectedValue} /> : null}
      <div ref={anchorRef} className="ui-combobox-anchor">
        <input
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-autocomplete="list"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className="ui-input"
          disabled={disabled}
          placeholder={placeholder}
          value={open ? query : selectedLabel}
          onFocus={() => {
            if (!disabled) {
              updatePos();
              setOpen(true);
            }
          }}
          onCompositionStart={() => {
            composingRef.current = true;
          }}
          onCompositionEnd={(event) => {
            composingRef.current = false;
            const val = (event.target as HTMLInputElement).value;
            setQuery(val);
            onSearch?.(val);
          }}
          onChange={(event) => {
            const val = event.target.value;
            setQuery(val);
            if (!open) {
              updatePos();
              setOpen(true);
            }
            if (!composingRef.current) onSearch?.(val);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setOpen(false);
              setQuery("");
            } else if (event.key === "ArrowDown" && filtered.length) {
              event.preventDefault();
              if (!open) {
                updatePos();
                setOpen(true);
              }
              setHighlighted((prev) => (prev + 1) % filtered.length);
            } else if (event.key === "ArrowUp" && filtered.length) {
              event.preventDefault();
              setHighlighted((prev) => (prev - 1 + filtered.length) % filtered.length);
            } else if (event.key === "Enter" && open && highlighted >= 0) {
              const opt = filtered[highlighted];
              if (opt && !opt.disabled && !loading && !error) {
                event.preventDefault();
                commitOption(opt.value);
              }
            }
          }}
        />
        <button
          type="button"
          className="ui-combobox-trigger"
          disabled={disabled}
          aria-label={`展开${label}`}
          onClick={() => {
            if (disabled) return;
            if (open) {
              setOpen(false);
              setQuery("");
            } else {
              updatePos();
              setOpen(true);
            }
          }}
        >
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m4 6 4 4 4-4" />
          </svg>
        </button>
      </div>
      {error ? (
        <div id={`${id}-error`} className="ui-error" role="alert">
          <span>{error}</span>
          {onRetry ? (
            <button
              type="button"
              className="ui-inline-retry"
              onClick={onRetry}
            >
              重试
            </button>
          ) : null}
        </div>
      ) : null}
      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div {...portalProps}>
            <div style={menuStyle}>
              <div
                ref={menuRef}
                id={listId}
                role="listbox"
                aria-label={label}
                data-state="open"
                className="ui-menu ui-combobox-menu"
              >
                {loading ? (
                  <p className="ui-menu-message" role="status">
                    正在加载…
                  </p>
                ) : null}
                {error ? (
                  <p className="ui-menu-message">选项加载失败，请在字段下方重试。</p>
                ) : null}
                {!loading && !error && !filtered.length ? (
                  <p className="ui-menu-message" role="status">
                    没有匹配的选项
                  </p>
                ) : null}
                {filtered.map((option, idx) => (
                  <div
                    key={option.value}
                    role="option"
                    aria-selected={option.value === selectedValue}
                    aria-disabled={option.disabled || loading || Boolean(error) || undefined}
                    data-disabled={option.disabled || loading || Boolean(error) || undefined}
                    data-highlighted={highlighted === idx || undefined}
                    className="ui-menu-item"
                    onMouseEnter={() => setHighlighted(idx)}
                    onClick={() => {
                      if (option.disabled || loading || error) return;
                      commitOption(option.value);
                    }}
                  >
                    <span>
                      {option.label}
                      {option.description ? <small>{option.description}</small> : null}
                    </span>
                    {option.value === selectedValue ? (
                      <span aria-hidden="true">✓</span>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}

export interface BottomNavItem {
  id: string;
  label: string;
  badge?: string | number | boolean;
  disabled?: boolean;
}

export interface BottomNavSecondaryItem {
  id: string;
  label: string;
  danger?: boolean;
  disabled?: boolean;
}

export interface UiBottomNavProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  items: ReadonlyArray<BottomNavItem>;
  variant?: "minimal" | "floating" | "grouped" | "indicator" | "expandable";
  primaryActionLabel?: string;
  secondaryItems?: ReadonlyArray<BottomNavSecondaryItem>;
  label?: string;
  onPrimaryAction?: () => void;
  onSelectSecondary?: (id: string) => void;
  className?: string;
}

export function UiBottomNav({
  value,
  defaultValue = "",
  onValueChange,
  items,
  variant = "indicator",
  primaryActionLabel,
  secondaryItems = [],
  label = "底部导航",
  onPrimaryAction,
  onSelectSecondary,
  className,
}: UiBottomNavProps) {
  const [internalValue, setInternalValue] = useState(
    defaultValue || items[0]?.id || "",
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const resolvedValue = value !== undefined ? value : internalValue;

  const activeIndex = useMemo(() => {
    const idx = items.findIndex((item) => item.id === resolvedValue);
    return idx >= 0 ? idx : 0;
  }, [items, resolvedValue]);

  const splitMid = Math.floor(items.length / 2);

  useEffect(() => {
    function handleOutside(event: PointerEvent) {
      if (menuOpen && !navRef.current?.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && menuOpen) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("pointerdown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("pointerdown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  function selectItem(id: string) {
    if (value === undefined) {
      setInternalValue(id);
    }
    onValueChange?.(id);
  }

  return (
    <nav
      ref={navRef}
      className={classes("ui-bottom-nav", className)}
      data-variant={variant}
      aria-label={label}
      style={
        {
          "--ui-nav-count": String(Math.max(1, items.length)),
          "--ui-nav-index": String(activeIndex),
        } as CSSProperties
      }
    >
      <div className="ui-bottom-nav-track">
        {variant === "indicator" && items.length ? (
          <span className="ui-bottom-nav-indicator-line" aria-hidden="true" />
        ) : null}
        {items.map((item, idx) => (
          <Fragment key={item.id}>
            {variant === "floating" &&
            primaryActionLabel &&
            idx === splitMid ? (
              <button
                type="button"
                className="ui-bottom-nav-fab"
                aria-label={primaryActionLabel}
                onClick={() => onPrimaryAction?.()}
              >
                {primaryActionLabel}
              </button>
            ) : null}
            <button
              type="button"
              className={classes(
                "ui-bottom-nav-item",
                variant === "grouped" &&
                  items.length > 1 &&
                  idx === items.length - 1
                  ? "ui-bottom-nav-trail"
                  : undefined,
              )}
              aria-current={resolvedValue === item.id ? "page" : undefined}
              disabled={item.disabled}
              onClick={() => selectItem(item.id)}
            >
              {item.badge !== undefined && item.badge !== false ? (
                <span
                  className="ui-bottom-nav-badge"
                  data-dot={item.badge === true ? "true" : undefined}
                  aria-hidden="true"
                >
                  {item.badge === true ? "" : item.badge}
                </span>
              ) : null}
              <span>{item.label}</span>
            </button>
          </Fragment>
        ))}
      </div>
      {variant === "expandable" && secondaryItems.length ? (
        <button
          type="button"
          className="ui-bottom-nav-more"
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          aria-label="展开更多菜单"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          更多
        </button>
      ) : null}
      {variant === "expandable" && menuOpen && secondaryItems.length ? (
        <div className="ui-bottom-nav-panel" role="menu">
          {secondaryItems.map((sec) => (
            <button
              key={sec.id}
              type="button"
              role="menuitem"
              className="ui-menu-item"
              data-danger={sec.danger || undefined}
              disabled={sec.disabled}
              onClick={() => {
                onSelectSecondary?.(sec.id);
                setMenuOpen(false);
              }}
            >
              {sec.label}
            </button>
          ))}
        </div>
      ) : null}
    </nav>
  );
}

export interface UiAccordionItem {
  value: string;
  title: string;
  description?: string;
  content?: ReactNode;
  disabled?: boolean;
}

export interface UiAccordionProps {
  items: ReadonlyArray<UiAccordionItem>;
  value?: ReadonlyArray<string>;
  defaultValue?: ReadonlyArray<string>;
  onValueChange?: (value: string[]) => void;
  className?: string;
}

export function UiAccordion({
  items,
  value,
  defaultValue = [],
  onValueChange,
  className,
}: UiAccordionProps) {
  const baseId = useId();
  const [internalValue, setInternalValue] = useState<string[]>([...defaultValue]);
  const openSet = useMemo(
    () => new Set(value !== undefined ? value : internalValue),
    [value, internalValue],
  );

  function toggle(itemValue: string) {
    const next = new Set(openSet);
    if (next.has(itemValue)) next.delete(itemValue);
    else next.add(itemValue);
    const arr = Array.from(next);
    if (value === undefined) setInternalValue(arr);
    onValueChange?.(arr);
  }

  return (
    <div className={classes("ui-accordion", className)}>
      {items.map((item) => {
        const isOpen = openSet.has(item.value);
        const panelId = `${baseId}-${item.value}`;
        return (
          <div key={item.value} className="ui-accordion-item" data-state={isOpen ? "open" : "closed"}>
            <div className="ui-accordion-header">
              <button
                type="button"
                className="ui-accordion-trigger"
                data-state={isOpen ? "open" : "closed"}
                aria-expanded={isOpen}
                aria-controls={panelId}
                disabled={item.disabled}
                onClick={() => toggle(item.value)}
              >
                <span>{item.title}</span>
                <span aria-hidden="true" className="ui-chevron">
                  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m4 6 4 4 4-4" />
                  </svg>
                </span>
              </button>
            </div>
            {isOpen ? (
              <div id={panelId} className="ui-accordion-content">
                <div>{item.content ?? item.description}</div>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface UiBreadcrumbsProps {
  items: ReadonlyArray<BreadcrumbItem>;
  label?: string;
  className?: string;
}

export function UiBreadcrumbs({
  items,
  label = "当前位置",
  className,
}: UiBreadcrumbsProps) {
  return (
    <nav aria-label={label} className={classes("ui-breadcrumbs", className)}>
      <ol>
        {items.map((item, index) => (
          <li key={`${item.label}-${index}`}>
            {index > 0 ? (
              <span aria-hidden="true" className="ui-breadcrumb-separator">
                /
              </span>
            ) : null}
            {item.href && index < items.length - 1 ? (
              <a href={item.href}>{item.label}</a>
            ) : (
              <span aria-current={index === items.length - 1 ? "page" : undefined}>
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export interface UiCommandProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  items: ReadonlyArray<UiMenuItem>;
  title?: string;
  description?: string;
  onSelect?: (id: string) => void;
  trigger?: ReactNode;
}

export function UiCommand({
  open,
  defaultOpen = false,
  onOpenChange,
  items,
  title = "快捷命令",
  description = "搜索并执行一个操作，使用方向键与 Enter 选择。",
  onSelect,
  trigger,
}: UiCommandProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const [query, setQuery] = useState("");
  const [highlighted, setHighlighted] = useState(0);
  const resolvedOpen = open !== undefined ? open : internalOpen;

  function setOpen(next: boolean) {
    if (open === undefined) setInternalOpen(next);
    if (next) setQuery("");
    onOpenChange?.(next);
  }

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(
      (item) => !item.separator && item.label.toLowerCase().includes(q),
    );
  }, [items, query]);

  useEffect(() => {
    setHighlighted(0);
  }, [query, resolvedOpen]);

  function commit(item: UiMenuItem | undefined) {
    if (!item || item.disabled) return;
    setOpen(false);
    onSelect?.(item.id);
  }

  return (
    <>
      {trigger ? (
        <span onClick={() => setOpen(true)} style={{ display: "inline-flex" }}>
          {trigger}
        </span>
      ) : null}
      <UiDialog
        open={resolvedOpen}
        onOpenChange={setOpen}
        title={title}
        description={description}
      >
        <input
          type="search"
          className="ui-input"
          aria-label="搜索命令"
          placeholder="搜索命令…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (!results.length) return;
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setHighlighted((prev) => (prev + 1) % results.length);
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setHighlighted((prev) => (prev - 1 + results.length) % results.length);
            } else if (e.key === "Enter") {
              e.preventDefault();
              commit(results[highlighted]);
            }
          }}
        />
        <div className="ui-command-list" role="listbox" aria-label="命令结果">
          {results.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="option"
              aria-selected={highlighted === idx}
              data-highlighted={highlighted === idx || undefined}
              disabled={item.disabled}
              className="ui-menu-item"
              data-danger={item.danger || undefined}
              onMouseEnter={() => setHighlighted(idx)}
              onClick={() => commit(item)}
            >
              <span>{item.label}</span>
              {item.shortcut ? <kbd>{item.shortcut}</kbd> : null}
            </button>
          ))}
        </div>
        {!results.length ? (
          <p className="ui-menu-message" role="status">
            没有匹配的命令
          </p>
        ) : null}
      </UiDialog>
    </>
  );
}
