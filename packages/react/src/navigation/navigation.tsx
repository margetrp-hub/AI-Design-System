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
import {
  BOTTOM_NAV_KINETIC_VARIANTS,
  computeBottomNavOrbitSlot,
  findZeroResultSuggestions,
  inferBottomNavIconName,
  isKineticBottomNavVariant,
  type BottomNavKineticVariantId,
  type BottomNavKineticVariantMeta,
} from "@ai-design-system/effects";
import { classes, useUiPortalThemeProps } from "../primitives/primitives.js";
import { computeFloatingStyle, focusTriggerTarget, UiDialog } from "../overlay/overlays.js";
import type { UiOption } from "../forms/forms.js";
import { UiIcon, type UiIconName } from "../motion/micro.js";

export interface UiMenuItem {
  id: string;
  label: string;
  shortcut?: string;
  group?: string;
  keywords?: ReadonlyArray<string>;
  description?: string;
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
  emptyText?: string;
  searchable?: boolean;
  align?: "start" | "end";
  side?: "top" | "bottom";
  renderOption?: (
    option: UiOption,
    state: { selected: boolean; highlighted: boolean },
  ) => ReactNode;
  renderValue?: (option: UiOption | undefined, value: string) => ReactNode;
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
  emptyText = "没有匹配的选项",
  searchable = true,
  align = "start",
  side = "bottom",
  renderOption,
  renderValue,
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
    computeFloatingStyle(null, side, align, 280),
  );

  const selectedOption = options.find((o) => o.value === selectedValue);
  const selectedLabel = selectedOption?.label ?? selectedValue;

  const filtered = useMemo(
    () =>
      !searchable || remote
        ? options
        : options.filter((o) =>
            `${o.label} ${o.description || ""}`
              .toLocaleLowerCase()
              .includes(query.toLocaleLowerCase()),
          ),
    [searchable, remote, options, query],
  );

  const updatePos = useCallback(() => {
    const base = computeFloatingStyle(anchorRef.current, side, align, 280);
    const width = anchorRef.current?.getBoundingClientRect().width;
    setMenuStyle(width ? { ...base, width: Math.round(width) } : base);
  }, [side, align]);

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

  function stepHighlight(delta: 1 | -1 | "home" | "end") {
    const enabledIndices: number[] = [];
    filtered.forEach((opt, idx) => {
      if (!opt.disabled) enabledIndices.push(idx);
    });
    if (!enabledIndices.length) return;
    if (delta === "home") {
      setHighlighted(enabledIndices[0]);
      return;
    }
    if (delta === "end") {
      setHighlighted(enabledIndices[enabledIndices.length - 1]);
      return;
    }
    const cur = enabledIndices.indexOf(highlighted);
    const nextPos =
      cur < 0
        ? delta > 0
          ? 0
          : enabledIndices.length - 1
        : (cur + delta + enabledIndices.length) % enabledIndices.length;
    setHighlighted(enabledIndices[nextPos]);
  }

  return (
    <div className={classes("ui-field", className)}>
      <label htmlFor={id}>{label}</label>
      {name ? <input type="hidden" name={name} value={selectedValue} /> : null}
      <div ref={anchorRef} className="ui-combobox-anchor">
        {searchable ? (
          <>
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
                if (
                  event.nativeEvent.isComposing ||
                  composingRef.current ||
                  event.keyCode === 229
                ) {
                  return;
                }
                if (event.key === "Escape") {
                  setOpen(false);
                  setQuery("");
                } else if (event.key === "ArrowDown" && filtered.length) {
                  event.preventDefault();
                  if (!open) {
                    updatePos();
                    setOpen(true);
                  }
                  stepHighlight(1);
                } else if (event.key === "ArrowUp" && filtered.length) {
                  event.preventDefault();
                  stepHighlight(-1);
                } else if (event.key === "Home" && open && filtered.length) {
                  event.preventDefault();
                  stepHighlight("home");
                } else if (event.key === "End" && open && filtered.length) {
                  event.preventDefault();
                  stepHighlight("end");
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
          </>
        ) : (
          <button
            id={id}
            type="button"
            role="combobox"
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-controls={open ? listId : undefined}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : undefined}
            className="ui-input ui-combobox-select-trigger"
            disabled={disabled}
            onClick={() => {
              if (disabled) return;
              if (open) {
                setOpen(false);
              } else {
                updatePos();
                const selIdx = filtered.findIndex((o) => o.value === selectedValue && !o.disabled);
                setHighlighted(selIdx >= 0 ? selIdx : filtered.findIndex((o) => !o.disabled));
                setOpen(true);
              }
            }}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing || event.keyCode === 229) return;
              if (event.key === "Escape") {
                setOpen(false);
              } else if (event.key === "ArrowDown" && filtered.length) {
                event.preventDefault();
                if (!open) {
                  updatePos();
                  setOpen(true);
                }
                stepHighlight(1);
              } else if (event.key === "ArrowUp" && filtered.length) {
                event.preventDefault();
                if (!open) {
                  updatePos();
                  setOpen(true);
                }
                stepHighlight(-1);
              } else if (event.key === "Home" && open && filtered.length) {
                event.preventDefault();
                stepHighlight("home");
              } else if (event.key === "End" && open && filtered.length) {
                event.preventDefault();
                stepHighlight("end");
              } else if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                if (!open) {
                  updatePos();
                  const selIdx = filtered.findIndex((o) => o.value === selectedValue && !o.disabled);
                  setHighlighted(selIdx >= 0 ? selIdx : filtered.findIndex((o) => !o.disabled));
                  setOpen(true);
                } else if (highlighted >= 0) {
                  const opt = filtered[highlighted];
                  if (opt && !opt.disabled && !loading && !error) {
                    commitOption(opt.value);
                  }
                }
              }
            }}
          >
            <span className="ui-combobox-value">
              {renderValue ? (
                renderValue(selectedOption, selectedValue)
              ) : selectedLabel ? (
                selectedLabel
              ) : (
                <span className="ui-combobox-placeholder">{placeholder}</span>
              )}
            </span>
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m4 6 4 4 4-4" />
            </svg>
          </button>
        )}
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
                    {emptyText}
                  </p>
                ) : null}
                {filtered.map((option, idx) => {
                  const isSelected = option.value === selectedValue;
                  const isHighlighted = highlighted === idx;
                  return (
                    <div
                      key={option.value}
                      role="option"
                      aria-selected={isSelected}
                      aria-disabled={option.disabled || loading || Boolean(error) || undefined}
                      data-disabled={option.disabled || loading || Boolean(error) || undefined}
                      data-highlighted={isHighlighted || undefined}
                      className="ui-menu-item"
                      onMouseEnter={() => setHighlighted(idx)}
                      onClick={() => {
                        if (option.disabled || loading || error) return;
                        commitOption(option.value);
                      }}
                    >
                      {renderOption ? (
                        renderOption(option, {
                          selected: isSelected,
                          highlighted: isHighlighted,
                        })
                      ) : (
                        <>
                          <span>
                            {option.label}
                            {option.description ? <small>{option.description}</small> : null}
                          </span>
                          {isSelected ? <span aria-hidden="true">✓</span> : null}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}

export type BottomNavClassicVariant =
  | "minimal"
  | "floating"
  | "grouped"
  | "indicator"
  | "expandable";

export type BottomNavKineticVariant = BottomNavKineticVariantId;
export type BottomNavVariant = BottomNavClassicVariant | BottomNavKineticVariant;
export type BottomNavVariantMeta = BottomNavKineticVariantMeta;
export { BOTTOM_NAV_KINETIC_VARIANTS };

export interface BottomNavItem {
  id: string;
  label: string;
  icon?: UiIconName | ReactNode;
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
  variant?: BottomNavVariant;
  primaryActionLabel?: string;
  secondaryItems?: ReadonlyArray<BottomNavSecondaryItem>;
  label?: string;
  scrim?: boolean;
  renderIcon?: (item: BottomNavItem, active: boolean) => ReactNode;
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
  scrim = false,
  renderIcon,
  onPrimaryAction,
  onSelectSecondary,
  className,
}: UiBottomNavProps) {
  const uid = useId();
  const [internalValue, setInternalValue] = useState(
    defaultValue || items[0]?.id || "",
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [stepState, setStepState] = useState<{ prev: number; parity: "a" | "b" }>({
    prev: 0,
    parity: "a",
  });
  const navRef = useRef<HTMLElement>(null);
  const lastIndexRef = useRef<number>(-1);
  const resolvedValue = value !== undefined ? value : internalValue;
  const isKinetic = isKineticBottomNavVariant(variant);
  const gooFilterId = `ui-bn-goo-${uid.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const activeIndex = useMemo(() => {
    const idx = items.findIndex((item) => item.id === resolvedValue);
    return idx >= 0 ? idx : 0;
  }, [items, resolvedValue]);

  useEffect(() => {
    if (lastIndexRef.current >= 0 && lastIndexRef.current !== activeIndex) {
      const prev = lastIndexRef.current;
      setStepState((s) => ({ prev, parity: s.parity === "a" ? "b" : "a" }));
    }
    lastIndexRef.current = activeIndex;
  }, [activeIndex]);

  const splitMid = Math.floor(items.length / 2);
  const orbitCenterSlot = Math.floor(Math.max(1, items.length - 1) / 2);

  useEffect(() => {
    function handleOutside(event: PointerEvent) {
      if (menuOpen && !navRef.current?.contains(event.target as Node)) setMenuOpen(false);
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && menuOpen) setMenuOpen(false);
    }
    document.addEventListener("pointerdown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("pointerdown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  function selectItem(item: BottomNavItem) {
    if (item.disabled) return;
    if (value === undefined) setInternalValue(item.id);
    onValueChange?.(item.id);
  }

  const isItemActive = (item: BottomNavItem, idx: number) =>
    resolvedValue ? resolvedValue === item.id : idx === 0;

  const renderBadge = (item: BottomNavItem) =>
    item.badge !== undefined && item.badge !== false ? (
      <span
        className="ui-bottom-nav-badge"
        data-dot={item.badge === true ? "true" : undefined}
        aria-hidden="true"
      >
        {item.badge === true ? "" : item.badge}
      </span>
    ) : null;

  const renderResolvedIcon = (item: BottomNavItem, idx: number, active: boolean, size = 19): ReactNode =>
    renderIcon
      ? renderIcon(item, active)
      : item.icon !== undefined && typeof item.icon !== "string"
        ? item.icon
        : <UiIcon name={inferBottomNavIconName(item, idx) as UiIconName} size={size} />;

  const renderSplitBtn = (item: BottomNavItem, idx: number, active: boolean) => (
    <button
      key={item.id}
      type="button"
      className={active ? "ui-bottom-nav-item ui-bn-island-active" : "ui-bottom-nav-item"}
      aria-current={active ? "page" : undefined}
      disabled={item.disabled}
      aria-label={item.label}
      onClick={() => selectItem(item)}
    >
      {renderBadge(item)}
      <span className="ui-bn-icon" aria-hidden="true">
        {renderResolvedIcon(item, idx, active, active ? 20 : 19)}
      </span>
      <span className="ui-bn-label">{item.label}</span>
    </button>
  );

  const leftIsland = items.slice(0, activeIndex);
  const activeItem = items[activeIndex];
  const rightIsland = items.slice(activeIndex + 1);

  return (
    <nav
      ref={navRef}
      className={classes("ui-bottom-nav", className)}
      data-variant={variant}
      data-kinetic={isKinetic ? "true" : undefined}
      data-scrim={scrim ? "true" : undefined}
      data-step={stepState.parity}
      aria-label={label}
      style={
        {
          "--ui-nav-count": String(Math.max(1, items.length)),
          "--ui-nav-index": String(activeIndex),
          "--ui-nav-prev": String(stepState.prev),
          "--ui-nav-span": String(Math.max(1, Math.abs(activeIndex - stepState.prev))),
          "--ui-bn-center-slot": String(orbitCenterSlot),
        } as CSSProperties
      }
    >
      {scrim ? <span className="ui-bottom-nav-scrim" aria-hidden="true" /> : null}
      {variant === "notch-island" && items.length ? (
        <div className="ui-bn-notch-clip" aria-hidden="true">
          <svg className="ui-bn-notch-svg" viewBox="0 0 1200 68" preserveAspectRatio="none">
            <path className="ui-bn-notch-fill" d="M 0 0 L 532 0 C 554 0 558 34 600 34 C 642 34 646 0 668 0 L 1200 0 L 1200 68 L 0 68 Z" />
            <path className="ui-bn-notch-rim" d="M 0 1 L 532 1 C 554 1 558 35 600 35 C 642 35 646 1 668 1 L 1200 1" fill="none" />
          </svg>
        </div>
      ) : null}

      {variant === "ink-metaball" && items.length ? (
        <>
          <svg className="ui-bn-goo-defs" width="0" height="0" aria-hidden="true">
            <defs>
              <filter id={gooFilterId}>
                <feGaussianBlur in="SourceGraphic" stdDeviation="6.5" result="blur" />
                <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" result="goo" />
                <feComposite in="SourceGraphic" in2="goo" operator="atop" />
              </filter>
            </defs>
          </svg>
          <div className="ui-bn-goo-stage" style={{ filter: `url(#${gooFilterId})` }} aria-hidden="true">
            <span className="ui-bn-goo-slot ui-bn-goo-lead"><i className="ui-bn-goo-drop" /></span>
            <span className="ui-bn-goo-slot ui-bn-goo-trail"><i className="ui-bn-goo-drop ui-bn-goo-drop-tail" /></span>
          </div>
        </>
      ) : null}

      {variant === "split-island" ? (
        <div className="ui-bottom-nav-track ui-bn-split-track">
          <div className="ui-bn-island-group" data-side="left" data-empty={leftIsland.length === 0 ? "true" : undefined} style={{ "--ui-bn-group-count": String(leftIsland.length) } as CSSProperties}>
            {leftIsland.map((item, idx) => renderSplitBtn(item, idx, false))}
          </div>
          {activeItem ? (
            <div className="ui-bn-island-center">
              {leftIsland.length > 0 ? <span className="ui-bn-bridge ui-bn-bridge-l" aria-hidden="true" /> : null}
              {renderSplitBtn(activeItem, activeIndex, true)}
              {rightIsland.length > 0 ? <span className="ui-bn-bridge ui-bn-bridge-r" aria-hidden="true" /> : null}
            </div>
          ) : null}
          <div className="ui-bn-island-group" data-side="right" data-empty={rightIsland.length === 0 ? "true" : undefined} style={{ "--ui-bn-group-count": String(rightIsland.length) } as CSSProperties}>
            {rightIsland.map((item, offset) => renderSplitBtn(item, activeIndex + 1 + offset, false))}
          </div>
        </div>
      ) : (
        <div className="ui-bottom-nav-track">
          {variant === "indicator" && items.length ? <span className="ui-bottom-nav-indicator-line" aria-hidden="true" /> : null}
          {variant === "elastic-line" && items.length ? <span className="ui-bn-elastic-bar" aria-hidden="true"><i className="ui-bn-elastic-pill" /></span> : null}
          {variant === "frosted-lens" && items.length ? <span className="ui-bn-lens" aria-hidden="true" /> : null}
          {variant === "orbit-center" && items.length ? <span className="ui-bn-orbit-frame" aria-hidden="true" /> : null}
          {variant === "spotlight" && items.length ? <span className="ui-bn-spot-beam" aria-hidden="true"><i className="ui-bn-spot-lamp" /><i className="ui-bn-spot-cone" /></span> : null}

          {items.map((item, idx) => {
            const active = isItemActive(item, idx);
            const orbit = variant === "orbit-center" ? computeBottomNavOrbitSlot(idx, activeIndex, items.length) : null;
            return (
              <Fragment key={item.id}>
                {variant === "floating" && primaryActionLabel && idx === splitMid ? (
                  <button type="button" className="ui-bottom-nav-fab" aria-label={primaryActionLabel} onClick={() => onPrimaryAction?.()}>
                    {primaryActionLabel}
                  </button>
                ) : null}
                <button
                  type="button"
                  className={classes("ui-bottom-nav-item", variant === "grouped" && items.length > 1 && idx === items.length - 1 ? "ui-bottom-nav-trail" : undefined)}
                  data-bm-hue={variant === "drawer-bookmark" ? String(idx % 5) : undefined}
                  data-orbit-dist={orbit ? String(orbit.dist) : undefined}
                  style={orbit ? ({ "--ui-bn-slot": String(orbit.slot) } as CSSProperties) : undefined}
                  aria-current={active ? "page" : undefined}
                  disabled={item.disabled}
                  onClick={() => selectItem(item)}
                >
                  {renderBadge(item)}
                  {variant === "flip-tile" ? (
                    <span className="ui-bn-flip-card">
                      <span className="ui-bn-flip-face ui-bn-flip-front" aria-hidden="true">
                        <span className="ui-bn-icon">{renderResolvedIcon(item, idx, false, 19)}</span>
                      </span>
                      <span className="ui-bn-flip-face ui-bn-flip-back">
                        <span className="ui-bn-icon" aria-hidden="true">{renderResolvedIcon(item, idx, true, 18)}</span>
                        <span className="ui-bn-label">{item.label}</span>
                      </span>
                    </span>
                  ) : (
                    <>
                      {isKinetic || item.icon !== undefined || renderIcon ? (
                        <span className="ui-bn-icon" aria-hidden="true">{renderResolvedIcon(item, idx, active, 19)}</span>
                      ) : null}
                      <span className="ui-bn-label">{item.label}</span>
                    </>
                  )}
                </button>
              </Fragment>
            );
          })}
        </div>
      )}

      {variant === "orbit-center" && items.length ? (
        <div className="ui-bn-orbit-dots" aria-hidden="true">
          {items.map((item, idx) => (
            <span key={`dot-${item.id}`} className="ui-bn-orbit-dot" data-active={isItemActive(item, idx) ? "true" : undefined} />
          ))}
        </div>
      ) : null}

      {variant === "drawer-bookmark" ? <div className="ui-bn-drawer-pocket" aria-hidden="true" /> : null}

      {variant === "expandable" && secondaryItems.length ? (
        <button type="button" className="ui-bottom-nav-more" aria-haspopup="menu" aria-expanded={menuOpen} aria-label="展开更多菜单" onClick={() => setMenuOpen((prev) => !prev)}>
          更多
        </button>
      ) : null}
      {variant === "expandable" && menuOpen && secondaryItems.length ? (
        <div className="ui-bottom-nav-panel" role="menu">
          {secondaryItems.map((sec) => (
            <button key={sec.id} type="button" role="menuitem" className="ui-menu-item" data-danger={sec.danger || undefined} disabled={sec.disabled} onClick={() => { onSelectSecondary?.(sec.id); setMenuOpen(false); }}>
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

export interface UiCommandEmptyContext {
  query: string;
  clear: () => void;
  suggestions: UiMenuItem[];
}

export interface UiCommandProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  items: ReadonlyArray<UiMenuItem>;
  title?: string;
  description?: string;
  placeholder?: string;
  emptyText?: string;
  empty?: ReactNode | ((context: UiCommandEmptyContext) => ReactNode);
  variant?: "default" | "desktop";
  onSelect?: (id: string) => void;
  trigger?: ReactNode;
}

function splitCommandShortcut(shortcut?: string): string[] {
  if (!shortcut) return [];
  const parts = shortcut
    .split(/\s*\+\s*|\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
  return parts.length ? parts : [shortcut];
}

export function UiCommand({
  open,
  defaultOpen = false,
  onOpenChange,
  items,
  title = "快捷命令",
  description = "",
  placeholder = "搜索或输入指令…",
  emptyText = "没有匹配的命令",
  empty,
  variant = "default",
  onSelect,
  trigger,
}: UiCommandProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const [query, setQuery] = useState("");
  const [highlighted, setHighlighted] = useState(0);
  const composingRef = useRef(false);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const resolvedOpen = open !== undefined ? open : internalOpen;

  function setOpen(next: boolean) {
    if (open === undefined) setInternalOpen(next);
    if (next) setQuery("");
    onOpenChange?.(next);
  }

  const actionableItems = useMemo(
    () => items.filter((item) => !item.separator),
    [items],
  );

  const results = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    if (!q) return actionableItems;
    return actionableItems.filter((item) => {
      const fields = [
        item.label,
        item.group,
        item.description,
        item.shortcut,
        ...(item.keywords ?? []),
      ];
      return fields.some(
        (field) => field && field.toLocaleLowerCase().includes(q),
      );
    });
  }, [actionableItems, query]);

  const groupedResults = useMemo(() => {
    const sections: Array<{
      group: string | null;
      entries: Array<{ item: UiMenuItem; flatIndex: number }>;
    }> = [];
    const indexByGroup = new Map<string | null, number>();
    results.forEach((item, flatIndex) => {
      const key = item.group?.trim() || null;
      const existing = indexByGroup.get(key);
      if (existing !== undefined) {
        sections[existing].entries.push({ item, flatIndex });
      } else {
        indexByGroup.set(key, sections.length);
        sections.push({ group: key, entries: [{ item, flatIndex }] });
      }
    });
    return sections;
  }, [results]);

  const suggestions = useMemo(() => {
    const q = query.trim();
    if (!q || results.length > 0) return [];
    return findZeroResultSuggestions(
      q,
      actionableItems.filter((item) => !item.disabled),
      {
        limit: 3,
        getText: (item) => [
          item.label,
          item.group ?? "",
          ...(item.keywords ?? []),
        ],
      },
    );
  }, [actionableItems, query, results.length]);

  useEffect(() => {
    const firstEnabled = results.findIndex((item) => !item.disabled);
    setHighlighted(firstEnabled >= 0 ? firstEnabled : 0);
  }, [query, resolvedOpen, results]);

  function stepHighlight(delta: 1 | -1 | "home" | "end") {
    const enabledIndices: number[] = [];
    results.forEach((item, idx) => {
      if (!item.disabled) enabledIndices.push(idx);
    });
    if (!enabledIndices.length) return;
    let nextFlat = enabledIndices[0];
    if (delta === "home") {
      nextFlat = enabledIndices[0];
    } else if (delta === "end") {
      nextFlat = enabledIndices[enabledIndices.length - 1];
    } else {
      const curPos = enabledIndices.indexOf(highlighted);
      const nextPos =
        curPos < 0
          ? delta > 0
            ? 0
            : enabledIndices.length - 1
          : (curPos + delta + enabledIndices.length) % enabledIndices.length;
      nextFlat = enabledIndices[nextPos];
    }
    setHighlighted(nextFlat);
    optionRefs.current[nextFlat]?.scrollIntoView?.({ block: "nearest" });
  }

  function commit(item: UiMenuItem | undefined) {
    if (!item || item.disabled) return;
    setOpen(false);
    onSelect?.(item.id);
  }

  const clearQuery = () => setQuery("");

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
          placeholder={placeholder}
          value={query}
          onCompositionStart={() => {
            composingRef.current = true;
          }}
          onCompositionEnd={() => {
            composingRef.current = false;
          }}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (
              e.nativeEvent.isComposing ||
              composingRef.current ||
              e.keyCode === 229
            ) {
              return;
            }
            if (!results.length) return;
            if (e.key === "ArrowDown") {
              e.preventDefault();
              stepHighlight(1);
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              stepHighlight(-1);
            } else if (e.key === "Home") {
              e.preventDefault();
              stepHighlight("home");
            } else if (e.key === "End") {
              e.preventDefault();
              stepHighlight("end");
            } else if (e.key === "Enter") {
              e.preventDefault();
              commit(results[highlighted]);
            }
          }}
        />
        {results.length > 0 ? (
          <div
            className={
              variant === "desktop"
                ? "ui-command-list ui-desktop-command-list"
                : "ui-command-list"
            }
            role="listbox"
            aria-label="命令结果"
          >
            {groupedResults.map((section, sIdx) => (
              <div
                key={section.group ?? `ungrouped-${sIdx}`}
                role={section.group ? "group" : undefined}
                aria-label={section.group ?? undefined}
              >
                {section.group ? (
                  <div className="ui-command-group-label">{section.group}</div>
                ) : null}
                {section.entries.map(({ item, flatIndex }) => (
                  <button
                    key={item.id}
                    ref={(el) => {
                      optionRefs.current[flatIndex] = el;
                    }}
                    type="button"
                    role="option"
                    aria-selected={highlighted === flatIndex}
                    data-highlighted={highlighted === flatIndex || undefined}
                    data-disabled={item.disabled ? "" : undefined}
                    disabled={item.disabled}
                    className="ui-menu-item"
                    data-danger={item.danger || undefined}
                    onMouseEnter={() => {
                      if (!item.disabled) setHighlighted(flatIndex);
                    }}
                    onClick={() => commit(item)}
                  >
                    <span>
                      {item.label}
                      {item.description ? <small>{item.description}</small> : null}
                    </span>
                    {item.shortcut ? (
                      variant === "desktop" ? (
                        <span className="ui-desktop-kbd-group">
                          {splitCommandShortcut(item.shortcut).map((token, kIdx) => (
                            <kbd key={`${item.id}-${token}-${kIdx}`} className="ui-kbd">
                              {token}
                            </kbd>
                          ))}
                        </span>
                      ) : (
                        <kbd className="ui-kbd">{item.shortcut}</kbd>
                      )
                    ) : null}
                  </button>
                ))}
              </div>
            ))}
          </div>
        ) : (
          <div className="ui-command-empty" role="status">
            {typeof empty === "function" ? (
              empty({ query, clear: clearQuery, suggestions })
            ) : empty !== undefined ? (
              empty
            ) : (
              <>
                <p className="ui-menu-message">{emptyText}</p>
                {suggestions.length > 0 ? (
                  <div className="ui-command-suggestions">
                    {suggestions.map((sug) => (
                      <button
                        key={sug.id}
                        type="button"
                        className="ui-filter-chip"
                        onClick={() => commit(sug)}
                      >
                        {sug.label}
                      </button>
                    ))}
                  </div>
                ) : null}
                {query.trim() ? (
                  <button
                    type="button"
                    className="ui-filter-clear"
                    onClick={clearQuery}
                  >
                    清空
                  </button>
                ) : null}
              </>
            )}
          </div>
        )}
      </UiDialog>
    </>
  );
}
