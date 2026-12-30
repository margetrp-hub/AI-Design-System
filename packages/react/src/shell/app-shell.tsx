"use client";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import type { AmbientBreath, SidebarVariant } from "@ai-design-system/tokens/appearance-presets";
import { classes } from "../primitives/primitives.js";

/* ------------------------------------------------------------------ */
/* Shared popover keyboard helpers                                     */
/* ------------------------------------------------------------------ */

/** Indexes of entries that keyboard navigation may land on. */
function enabledIndexes<T>(items: ReadonlyArray<T>, isDisabled: (item: T) => boolean): number[] {
  const indexes: number[] = [];
  items.forEach((item, index) => {
    if (!isDisabled(item)) indexes.push(index);
  });
  return indexes;
}

/** Move the highlight within the enabled indexes, wrapping at both ends. */
function moveHighlight(enabled: number[], current: number, delta: number): number {
  if (enabled.length === 0) return -1;
  const pos = enabled.indexOf(current);
  if (pos === -1) return delta >= 0 ? enabled[0] : enabled[enabled.length - 1];
  return enabled[(pos + delta + enabled.length) % enabled.length];
}

/** Close a popover on outside pointer down. Returns nothing; cleans up itself. */
function useOutsideClose(
  open: boolean,
  wrapRef: RefObject<HTMLDivElement | null>,
  close: () => void,
) {
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (target && wrapRef.current && !wrapRef.current.contains(target)) {
        close();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
    // close is re-created per render; re-subscribing is cheap and safe.
  }, [open, wrapRef, close]);
}

function ChevronIcon({ className }: { className: string }) {
  return (
    <svg
      className={className}
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M4 6l4 4 4-4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* UiAppShell                                                          */
/* ------------------------------------------------------------------ */

export interface UiAppShellProps {
  /** Collapse the sidebar to its icon rail. Mirrored to `data-collapsed`. */
  collapsed?: boolean;
  /** Accessible name for the shell region. */
  label?: string;
  /**
   * Expanded sidebar width. Numbers are treated as px. Exposed to CSS as
   * `--ui-app-sidebar-width` on the root so the collapsed state can still
   * override it from the stylesheet.
   */
  sidebarWidth?: number | string;
  sidebarVariant?: SidebarVariant;
  ambient?: AmbientBreath;
  sidebar?: ReactNode;
  topbar?: ReactNode;
  bottomNav?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export function UiAppShell({
  collapsed = false,
  label,
  sidebarWidth,
  sidebarVariant,
  ambient,
  sidebar,
  topbar,
  bottomNav,
  children,
  className,
}: UiAppShellProps) {
  const style =
    sidebarWidth !== undefined
      ? ({
          "--ui-app-sidebar-width":
            typeof sidebarWidth === "number" ? `${sidebarWidth}px` : sidebarWidth,
        } as CSSProperties)
      : undefined;

  return (
    <div
      className={classes("ui-app-shell", className)}
      data-collapsed={collapsed ? "true" : "false"}
      data-ui-sidebar={sidebarVariant}
      data-ui-ambient={ambient}
      aria-label={label}
      style={style}
    >
      {ambient !== "off" ? (
        <div className="ui-ambient-field" aria-hidden="true">
          <div className="ui-ambient-veil ui-ambient-veil--1" />
        </div>
      ) : null}
      <a className="ui-skip-link" href="#ui-app-main">
        跳到主内容
      </a>
      {sidebar ? <aside className="ui-app-shell-sidebar">{sidebar}</aside> : null}
      <div className="ui-app-shell-body">
        {topbar ? <header className="ui-app-shell-topbar">{topbar}</header> : null}
        <main id="ui-app-main" className="ui-app-shell-main" tabIndex={-1}>
          {children}
        </main>
        {bottomNav ? (
          <nav className="ui-app-shell-bottomnav" aria-label="底部导航">
            {bottomNav}
          </nav>
        ) : null}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* UiTopbar                                                            */
/* ------------------------------------------------------------------ */

export interface UiTopbarProps {
  title?: string;
  subtitle?: string;
  /** Placeholder-like label inside the search trigger. Defaults to 搜索. */
  searchLabel?: string;
  /** Shortcut hint shown in the search trigger. Pass "" to hide. */
  shortcut?: string;
  /** When provided, renders the search trigger button. */
  onSearch?: () => void;
  left?: ReactNode;
  secondary?: ReactNode;
  right?: ReactNode;
  overflow?: ReactNode;
  className?: string;
}

export function UiTopbar({
  title,
  subtitle,
  searchLabel = "搜索",
  shortcut = "⌘K",
  onSearch,
  left,
  secondary,
  right,
  overflow,
  className,
}: UiTopbarProps) {
  return (
    <header className={classes("ui-topbar", className)}>
      {left ? <div className="ui-topbar-left">{left}</div> : null}
      {title || subtitle ? (
        <div className="ui-topbar-heading">
          {title ? <h1 className="ui-topbar-title">{title}</h1> : null}
          {subtitle ? <p className="ui-topbar-subtitle">{subtitle}</p> : null}
        </div>
      ) : null}
      {onSearch ? (
        <button type="button" className="ui-topbar-search" onClick={onSearch}>
          <svg
            className="ui-topbar-search-icon"
            width="15"
            height="15"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            focusable="false"
          >
            <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.6" />
            <path
              d="M10.5 10.5L14 14"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
          <span className="ui-topbar-search-label">{searchLabel}</span>
          {shortcut ? <kbd className="ui-topbar-search-shortcut">{shortcut}</kbd> : null}
        </button>
      ) : null}
      {secondary ? <div className="ui-topbar-secondary">{secondary}</div> : null}
      {right ? <div className="ui-topbar-right">{right}</div> : null}
      {overflow ? <div className="ui-topbar-overflow">{overflow}</div> : null}
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* UiUserMenu                                                          */
/* ------------------------------------------------------------------ */

export interface UiUserMenuItem {
  id: string;
  label: string;
  icon?: ReactNode;
  danger?: boolean;
  disabled?: boolean;
  shortcut?: string;
}

export interface UiUserMenuProps {
  name: string;
  email?: string;
  /** Avatar fallback text. Defaults to the first character of `name`. */
  avatarText?: string;
  items: ReadonlyArray<UiUserMenuItem>;
  onSelect: (id: string) => void;
  /** Accessible name for the menu. Defaults to 用户菜单. */
  label?: string;
  className?: string;
}

export function UiUserMenu({
  name,
  email,
  avatarText,
  items,
  onSelect,
  label = "用户菜单",
  className,
}: UiUserMenuProps) {
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(-1);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const baseId = useId();
  const menuId = `${baseId}-menu`;

  const enabled = enabledIndexes(items, (item) => Boolean(item.disabled));
  const resolvedAvatar = avatarText ?? Array.from(name.trim())[0] ?? "";

  const close = (restoreFocus = false) => {
    setOpen(false);
    setHighlighted(-1);
    if (restoreFocus) triggerRef.current?.focus();
  };

  useOutsideClose(open, wrapRef, () => close());

  // Move focus into the popover so arrow keys drive the highlight via
  // aria-activedescendant, matching UiContextMenu / UiMenu behaviour.
  useEffect(() => {
    if (open) popoverRef.current?.focus();
  }, [open]);

  const openMenu = (initial: number) => {
    setHighlighted(initial);
    setOpen(true);
  };

  const select = (item: UiUserMenuItem) => {
    if (item.disabled) return;
    close(true);
    onSelect(item.id);
  };

  const onTriggerKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (open) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      openMenu(enabled[0] ?? -1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      openMenu(enabled[enabled.length - 1] ?? -1);
    }
  };

  const onMenuKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlighted((current) => moveHighlight(enabled, current, 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlighted((current) => moveHighlight(enabled, current, -1));
    } else if (event.key === "Home") {
      event.preventDefault();
      setHighlighted(enabled[0] ?? -1);
    } else if (event.key === "End") {
      event.preventDefault();
      setHighlighted(enabled[enabled.length - 1] ?? -1);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      const item = items[highlighted];
      if (item) select(item);
    } else if (event.key === "Escape") {
      event.preventDefault();
      close(true);
    } else if (event.key === "Tab") {
      close();
    }
  };

  const identity = (
    <>
      <span className="ui-user-menu-avatar" aria-hidden="true">
        {resolvedAvatar}
      </span>
      <span className="ui-user-menu-meta">
        <span className="ui-user-menu-name">{name}</span>
        {email ? <span className="ui-user-menu-email">{email}</span> : null}
      </span>
    </>
  );

  return (
    <div className={classes("ui-user-menu", className)} ref={wrapRef}>
      <button
        type="button"
        ref={triggerRef}
        className="ui-user-menu-trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => (open ? close() : openMenu(enabled[0] ?? -1))}
        onKeyDown={onTriggerKeyDown}
      >
        {identity}
        <ChevronIcon className="ui-user-menu-chevron" />
      </button>
      {open ? (
        <div
          ref={popoverRef}
          id={menuId}
          className="ui-user-menu-popover"
          role="menu"
          aria-orientation="vertical"
          aria-label={label}
          aria-activedescendant={
            highlighted >= 0 ? `${baseId}-item-${highlighted}` : undefined
          }
          data-placement="top"
          tabIndex={-1}
          onKeyDown={onMenuKeyDown}
        >
          <div className="ui-user-menu-head">{identity}</div>
          <div className="ui-user-menu-list">
            {items.map((item, index) => (
              <button
                key={item.id}
                id={`${baseId}-item-${index}`}
                type="button"
                role="menuitem"
                className="ui-user-menu-item"
                data-danger={item.danger ? "true" : undefined}
                data-highlighted={index === highlighted ? "true" : undefined}
                disabled={item.disabled || undefined}
                aria-disabled={item.disabled || undefined}
                tabIndex={-1}
                onMouseEnter={() => {
                  if (!item.disabled) setHighlighted(index);
                }}
                onClick={() => select(item)}
              >
                {item.icon ? (
                  <span className="ui-user-menu-item-icon" aria-hidden="true">
                    {item.icon}
                  </span>
                ) : null}
                <span className="ui-user-menu-item-label">{item.label}</span>
                {item.shortcut ? (
                  <kbd className="ui-user-menu-item-shortcut">{item.shortcut}</kbd>
                ) : null}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* UiInstanceSwitcher                                                  */
/* ------------------------------------------------------------------ */

export interface UiInstanceOption {
  id: string;
  label: string;
  /** Free-form status token mirrored to `data-status` (e.g. online / busy / offline). */
  status?: string;
  /** Locked instances are visible but cannot be selected. */
  locked?: boolean;
  hint?: string;
}

export interface UiInstanceSwitcherProps {
  instances: ReadonlyArray<UiInstanceOption>;
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  /** Accessible name; also the trigger text before anything is selected. */
  label?: string;
  className?: string;
}

export function UiInstanceSwitcher({
  instances,
  value,
  defaultValue,
  onChange,
  label = "切换实例",
  className,
}: UiInstanceSwitcherProps) {
  const [internal, setInternal] = useState(defaultValue);
  const current = value !== undefined ? value : internal;
  const selected = instances.find((instance) => instance.id === current);

  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(-1);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const baseId = useId();
  const listboxId = `${baseId}-listbox`;

  const enabled = enabledIndexes(instances, (instance) => Boolean(instance.locked));

  const close = (restoreFocus = false) => {
    setOpen(false);
    setHighlighted(-1);
    if (restoreFocus) triggerRef.current?.focus();
  };

  useOutsideClose(open, wrapRef, () => close());

  useEffect(() => {
    if (open) popoverRef.current?.focus();
  }, [open]);

  const openList = (fromEnd = false) => {
    const selectedIndex = instances.findIndex((instance) => instance.id === current);
    const initial =
      selectedIndex >= 0 && !instances[selectedIndex].locked
        ? selectedIndex
        : fromEnd
          ? (enabled[enabled.length - 1] ?? -1)
          : (enabled[0] ?? -1);
    setHighlighted(initial);
    setOpen(true);
  };

  const choose = (instance: UiInstanceOption) => {
    if (instance.locked) return;
    if (value === undefined) setInternal(instance.id);
    close(true);
    onChange?.(instance.id);
  };

  const onTriggerKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (open) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      openList();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      openList(true);
    }
  };

  const onListKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlighted((currentIndex) => moveHighlight(enabled, currentIndex, 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlighted((currentIndex) => moveHighlight(enabled, currentIndex, -1));
    } else if (event.key === "Home") {
      event.preventDefault();
      setHighlighted(enabled[0] ?? -1);
    } else if (event.key === "End") {
      event.preventDefault();
      setHighlighted(enabled[enabled.length - 1] ?? -1);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      const instance = instances[highlighted];
      if (instance) choose(instance);
    } else if (event.key === "Escape") {
      event.preventDefault();
      close(true);
    } else if (event.key === "Tab") {
      close();
    }
  };

  return (
    <div className={classes("ui-instance-switcher", className)} ref={wrapRef}>
      <button
        type="button"
        ref={triggerRef}
        className="ui-instance-switcher-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-label={selected ? `${label}：${selected.label}` : label}
        onClick={() => (open ? close() : openList())}
        onKeyDown={onTriggerKeyDown}
      >
        {selected?.status ? (
          <span
            className="ui-instance-switcher-status"
            data-status={selected.status}
            aria-hidden="true"
          />
        ) : null}
        <span className="ui-instance-switcher-value">{selected?.label ?? label}</span>
        <ChevronIcon className="ui-instance-switcher-chevron" />
      </button>
      {open ? (
        <div
          ref={popoverRef}
          id={listboxId}
          className="ui-instance-switcher-popover"
          role="listbox"
          aria-label={label}
          aria-activedescendant={
            highlighted >= 0 ? `${baseId}-option-${highlighted}` : undefined
          }
          data-placement="bottom"
          tabIndex={-1}
          onKeyDown={onListKeyDown}
        >
          {instances.map((instance, index) => {
            const isSelected = instance.id === current;
            return (
              <div
                key={instance.id}
                id={`${baseId}-option-${index}`}
                role="option"
                className="ui-instance-switcher-option"
                aria-selected={isSelected}
                aria-disabled={instance.locked || undefined}
                data-selected={isSelected ? "true" : undefined}
                data-locked={instance.locked ? "true" : undefined}
                data-highlighted={index === highlighted ? "true" : undefined}
                onMouseEnter={() => {
                  if (!instance.locked) setHighlighted(index);
                }}
                onClick={() => choose(instance)}
              >
                {instance.status ? (
                  <span
                    className="ui-instance-switcher-status"
                    data-status={instance.status}
                    aria-hidden="true"
                  />
                ) : null}
                <span className="ui-instance-switcher-option-meta">
                  <span className="ui-instance-switcher-option-label">{instance.label}</span>
                  {instance.hint ? (
                    <span className="ui-instance-switcher-hint">{instance.hint}</span>
                  ) : null}
                </span>
                {instance.locked ? (
                  <svg
                    className="ui-instance-switcher-lock"
                    width="13"
                    height="13"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <rect
                      x="3"
                      y="7"
                      width="10"
                      height="6.5"
                      rx="1.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                  </svg>
                ) : isSelected ? (
                  <svg
                    className="ui-instance-switcher-check"
                    width="14"
                    height="14"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <path
                      d="M3 8.5l3.2 3L13 4.5"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
