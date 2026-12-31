"use client";
import {
  forwardRef,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ReactNode,
  type Ref,
  type UIEvent,
} from "react";
import {
  classes,
  UiAlert,
  UiButton,
  UiEmptyState,
} from "../primitives/primitives.js";
import { UiCheckbox, UiInput, UiSelect } from "../forms/forms.js";
import { UiPopover } from "../overlay/overlays.js";
import {
  computeVirtualWindow,
  filterRows,
  paginationState,
  sortRows,
  toggleSelection,
  type ReactDataColumn,
  type ReactRowId,
  type ReactSortState,
} from "../core/table-model.js";

export interface UiTableProps extends ComponentPropsWithoutRef<"table"> {
  caption?: string;
  stickyHeader?: boolean;
  maxHeight?: string | number;
  scrollRef?: Ref<HTMLDivElement>;
  onScrollContainer?: (event: UIEvent<HTMLDivElement>) => void;
}

export const UiTable = forwardRef<HTMLTableElement, UiTableProps>(
  function UiTable(
    {
      className,
      caption,
      stickyHeader = false,
      maxHeight,
      scrollRef,
      onScrollContainer,
      children,
      ...props
    },
    ref,
  ) {
    const tableEl = (
      <table {...props} ref={ref} className={classes("ui-table", className)}>
        {caption && <caption className="ui-sr-only">{caption}</caption>}
        {children}
      </table>
    );
    if (!caption) return tableEl;
    const scrollStyle: CSSProperties | undefined =
      maxHeight != null
        ? {
            maxHeight:
              typeof maxHeight === "number" ? `${maxHeight}px` : maxHeight,
          }
        : undefined;
    return (
      <div
        ref={scrollRef}
        className="ui-table-scroll"
        data-sticky-header={stickyHeader || undefined}
        style={scrollStyle}
        tabIndex={0}
        role="region"
        aria-label={caption}
        onScroll={onScrollContainer}
      >
        {tableEl}
      </div>
    );
  },
);

export interface UiPaginationProps {
  total: number;
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  pageSize?: number;
  defaultPageSize?: number;
  onPageSizeChange?: (pageSize: number) => void;
  pageSizes?: number[];
  disabled?: boolean;
  className?: string;
}

export function UiPagination({
  total,
  page,
  defaultPage = 1,
  onPageChange,
  pageSize,
  defaultPageSize = 10,
  onPageSizeChange,
  pageSizes = [10, 20, 50],
  disabled = false,
  className,
}: UiPaginationProps) {
  const [internalPage, setInternalPage] = useState(defaultPage);
  const [internalSize, setInternalSize] = useState(defaultPageSize);
  const rawPage = page !== undefined ? page : internalPage;
  const rawSize = pageSize !== undefined ? pageSize : internalSize;

  const state = paginationState(total, rawPage, rawSize);

  useEffect(() => {
    if (rawPage !== state.current) {
      if (page === undefined) setInternalPage(state.current);
      onPageChange?.(state.current);
    }
  }, [rawPage, state.current, page, onPageChange]);

  function changePage(next: number) {
    if (page === undefined) setInternalPage(next);
    onPageChange?.(next);
  }

  function changeSize(nextSize: number) {
    if (pageSize === undefined) setInternalSize(nextSize);
    onPageSizeChange?.(nextSize);
    changePage(1);
  }

  return (
    <nav className={classes("ui-pagination", className)} aria-label="分页">
      <span className="ui-pagination-summary">
        {state.total > 0 ? (state.current - 1) * state.size + 1 : 0}–
        {Math.min(state.current * state.size, state.total)} / {state.total} 条
      </span>
      {pageSizes.length > 0 && (
        <UiSelect
          value={String(state.size)}
          label="每页"
          disabled={disabled}
          options={pageSizes.map((n) => ({ value: String(n), label: String(n) }))}
          onValueChange={(value) => changeSize(Number(value))}
        />
      )}
      <div className="ui-pagination-actions">
        <UiButton
          type="button"
          size="sm"
          disabled={disabled || state.current <= 1}
          aria-label="上一页"
          onClick={() => changePage(state.current - 1)}
        >
          ‹
        </UiButton>
        <span aria-live="polite">
          {state.current} / {state.count}
        </span>
        <UiButton
          type="button"
          size="sm"
          disabled={disabled || state.current >= state.count}
          aria-label="下一页"
          onClick={() => changePage(state.current + 1)}
        >
          ›
        </UiButton>
      </div>
    </nav>
  );
}

export interface UiDataTableProps<T extends Record<string, unknown>> {
  rows: readonly T[];
  columns: readonly ReactDataColumn<T>[];
  rowKey: keyof T & string;
  caption: string;
  searchable?: boolean;
  query?: string;
  onQueryChange?: (query: string) => void;
  selectable?: boolean;
  selected?: readonly ReactRowId[];
  onSelectedChange?: (ids: ReactRowId[]) => void;
  sort?: ReactSortState;
  onSortChange?: (sort: ReactSortState) => void;
  page?: number;
  onPageChange?: (page: number) => void;
  pageSize?: number;
  onPageSizeChange?: (pageSize: number) => void;
  manual?: boolean;
  total?: number;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  stickyHeader?: boolean;
  maxHeight?: string | number;
  virtual?: boolean;
  rowHeight?: number;
  overscan?: number;
  columnConfigurable?: boolean;
  floatingSelection?: boolean;
  rowClickable?: boolean;
  activeRowId?: ReactRowId | null;
  onRowClick?: (row: T, index: number) => void;
  toolbar?: ReactNode;
  selectionActions?: (ctx: {
    ids: ReactRowId[];
    clear: () => void;
  }) => ReactNode;
  empty?: ReactNode;
  className?: string;
}

export function UiDataTable<T extends Record<string, unknown>>({
  rows,
  columns,
  rowKey,
  caption,
  searchable = true,
  query,
  onQueryChange,
  selectable = false,
  selected,
  onSelectedChange,
  sort,
  onSortChange,
  page,
  onPageChange,
  pageSize,
  onPageSizeChange,
  manual = false,
  total,
  loading = false,
  error,
  onRetry,
  stickyHeader = false,
  maxHeight,
  virtual = false,
  rowHeight = 48,
  overscan = 4,
  columnConfigurable = false,
  floatingSelection = false,
  rowClickable = false,
  activeRowId,
  onRowClick,
  toolbar,
  selectionActions,
  empty,
  className,
}: UiDataTableProps<T>) {
  const [internalQuery, setInternalQuery] = useState("");
  const [internalPage, setInternalPage] = useState(1);
  const [internalSize, setInternalSize] = useState(10);
  const [internalSelected, setInternalSelected] = useState<ReactRowId[]>([]);
  const [internalSort, setInternalSort] = useState<ReactSortState>(null);
  const [colPickerOpen, setColPickerOpen] = useState(false);
  const [columnOrder, setColumnOrder] = useState<string[]>(() =>
    columns.map((c) => c.key),
  );
  const [hiddenKeys, setHiddenKeys] = useState<string[]>(() =>
    columns.filter((c) => c.defaultHidden && !c.locked).map((c) => c.key),
  );
  const [draggingKey, setDraggingKey] = useState<string | null>(null);
  const [dragOverKey, setDragOverKey] = useState<string | null>(null);
  const scrollElRef = useRef<HTMLDivElement>(null);
  const scrollRafRef = useRef(0);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(384);

  const colSignature = columns.map((c) => c.key).join("|");
  useEffect(() => {
    const valid = new Set(columns.map((c) => c.key));
    setColumnOrder((prev) => {
      const kept = prev.filter((k) => valid.has(k));
      const added = columns.map((c) => c.key).filter((k) => !kept.includes(k));
      return [...kept, ...added];
    });
    setHiddenKeys((prev) => prev.filter((k) => valid.has(k)));
  }, [colSignature]);

  const orderedColumns = useMemo(() => {
    const byKey = new Map(columns.map((c) => [c.key, c]));
    const res: ReactDataColumn<T>[] = [];
    for (const key of columnOrder) {
      const col = byKey.get(key);
      if (col) res.push(col);
    }
    for (const col of columns) {
      if (!res.includes(col)) res.push(col);
    }
    return res;
  }, [columns, columnOrder]);

  const activeColumns = useMemo(() => {
    if (!columnConfigurable) return columns;
    const hidden = new Set(hiddenKeys);
    const shown = orderedColumns.filter((c) => c.locked || !hidden.has(c.key));
    return shown.length ? shown : orderedColumns.slice(0, 1);
  }, [columnConfigurable, columns, orderedColumns, hiddenKeys]);

  function toggleColumn(key: string, checked: boolean) {
    const col = columns.find((c) => c.key === key);
    if (col?.locked) return;
    if (checked) {
      setHiddenKeys((prev) => prev.filter((k) => k !== key));
    } else if (activeColumns.length > 1) {
      setHiddenKeys((prev) => (prev.includes(key) ? prev : [...prev, key]));
    }
  }

  function moveColumn(key: string, delta: -1 | 1) {
    const order = orderedColumns.map((c) => c.key);
    const idx = order.indexOf(key);
    const nextIdx = idx + delta;
    if (idx < 0 || nextIdx < 0 || nextIdx >= order.length) return;
    const next = [...order];
    [next[idx], next[nextIdx]] = [next[nextIdx], next[idx]];
    setColumnOrder(next);
  }

  function dropColumn(targetKey: string) {
    const sourceKey = draggingKey;
    setDraggingKey(null);
    setDragOverKey(null);
    if (!sourceKey || sourceKey === targetKey) return;
    const order = orderedColumns.map((c) => c.key);
    const from = order.indexOf(sourceKey);
    const to = order.indexOf(targetKey);
    if (from < 0 || to < 0) return;
    order.splice(from, 1);
    order.splice(to, 0, sourceKey);
    setColumnOrder(order);
  }

  function resetColumns() {
    setColumnOrder(columns.map((c) => c.key));
    setHiddenKeys(columns.filter((c) => c.defaultHidden && !c.locked).map((c) => c.key));
  }

  useEffect(() => {
    const el = scrollElRef.current;
    if (el && el.clientHeight > 0) setViewportHeight(el.clientHeight);
    return () => {
      if (scrollRafRef.current) {
        cancelAnimationFrame(scrollRafRef.current);
        scrollRafRef.current = 0;
      }
    };
  }, [virtual, rows.length]);

  function handleContainerScroll() {
    if (!virtual || scrollRafRef.current) return;
    scrollRafRef.current = requestAnimationFrame(() => {
      scrollRafRef.current = 0;
      const el = scrollElRef.current;
      if (!el) return;
      setScrollTop(el.scrollTop);
      if (el.clientHeight > 0) setViewportHeight(el.clientHeight);
    });
  }

  const currentQuery = query !== undefined ? query : internalQuery;
  const currentPage = page !== undefined ? page : internalPage;
  const currentSize = pageSize !== undefined ? pageSize : internalSize;
  const currentSelected = selected !== undefined ? [...selected] : internalSelected;
  const currentSort = sort !== undefined ? sort : internalSort;

  const setQuery = (next: string) => {
    if (query === undefined) setInternalQuery(next);
    onQueryChange?.(next);
    if (page === undefined) setInternalPage(1);
    onPageChange?.(1);
  };
  const setPage = (next: number) => {
    if (page === undefined) setInternalPage(next);
    onPageChange?.(next);
  };
  const setSize = (next: number) => {
    if (pageSize === undefined) setInternalSize(next);
    onPageSizeChange?.(next);
  };
  const setSelected = (next: ReactRowId[]) => {
    if (selected === undefined) setInternalSelected(next);
    onSelectedChange?.(next);
  };
  const setSort = (next: ReactSortState) => {
    if (sort === undefined) setInternalSort(next);
    onSortChange?.(next);
  };

  const filtered = useMemo(
    () =>
      manual
        ? [...rows]
        : sortRows(filterRows(rows, columns, currentQuery), columns, currentSort),
    [manual, rows, columns, currentQuery, currentSort],
  );
  const totalRows = manual ? (total ?? rows.length) : filtered.length;
  const pagination = paginationState(totalRows, currentPage, currentSize);
  const virtualWindow = computeVirtualWindow(
    filtered.length,
    scrollTop,
    viewportHeight,
    rowHeight,
    overscan,
  );
  const visible = virtual
    ? filtered.slice(virtualWindow.start, virtualWindow.end)
    : manual
      ? filtered
      : filtered.slice(
          (pagination.current - 1) * pagination.size,
          pagination.current * pagination.size,
        );
  const hasPinnedLeft = activeColumns.some((column) => column.pinned === "left");
  const colSpanCount = activeColumns.length + (selectable ? 1 : 0);
  function colStyle(column: ReactDataColumn<T>): CSSProperties | undefined {
    if (column.width == null && column.minWidth == null) return undefined;
    const toSize = (val: string | number | undefined) =>
      typeof val === "number" ? `${val}px` : val;
    return {
      width: toSize(column.width),
      minWidth: toSize(column.minWidth),
    };
  }
  const rowIds = visible.map((row) => row[rowKey] as ReactRowId);
  const checkedInPage = rowIds.filter((id) => currentSelected.includes(id)).length;
  const allChecked: boolean | "indeterminate" =
    checkedInPage === 0
      ? false
      : checkedInPage === rowIds.length
        ? true
        : "indeterminate";

  function changeSort(column: ReactDataColumn<T>) {
    const next: ReactSortState =
      currentSort?.key === column.key
        ? currentSort.direction === "asc"
          ? { key: column.key, direction: "desc" }
          : null
        : { key: column.key, direction: "asc" };
    setSort(next);
  }

  return (
    <section
      className={classes("ui-data-table", className)}
      aria-label={caption}
      aria-busy={loading || undefined}
    >
      {(searchable || columnConfigurable || toolbar) && (
        <div className="ui-data-toolbar">
          {searchable && (
            <UiInput
              value={currentQuery}
              label="搜索"
              placeholder="搜索当前表格"
              onValueChange={setQuery}
            />
          )}
          <div className="ui-actions">
            {toolbar}
            {columnConfigurable && (
              <UiPopover
                label="自定义列"
                open={colPickerOpen}
                onOpenChange={setColPickerOpen}
                side="bottom"
                align="end"
                trigger={
                  <UiButton type="button" size="sm" variant="secondary">
                    自定义列 {activeColumns.length}/{columns.length}
                  </UiButton>
                }
              >
                <div className="ui-col-picker">
                  <div className="ui-col-picker-head">
                    <span>
                      已显示 {activeColumns.length}/{columns.length} 个字段
                    </span>
                    <UiButton type="button" size="sm" variant="ghost" onClick={resetColumns}>
                      恢复默认
                    </UiButton>
                  </div>
                  <ul className="ui-col-picker-list">
                    {orderedColumns.map((col, idx) => {
                      const visibleCol = col.locked || !hiddenKeys.includes(col.key);
                      return (
                        <li
                          key={col.key}
                          className="ui-col-picker-item"
                          draggable
                          data-drag-over={dragOverKey === col.key || undefined}
                          onDragStart={() => setDraggingKey(col.key)}
                          onDragOver={(e) => {
                            e.preventDefault();
                            setDragOverKey(col.key);
                          }}
                          onDragLeave={() => {
                            if (dragOverKey === col.key) setDragOverKey(null);
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            dropColumn(col.key);
                          }}
                          onDragEnd={() => {
                            setDraggingKey(null);
                            setDragOverKey(null);
                          }}
                        >
                          <UiCheckbox
                            checked={visibleCol}
                            label={col.label}
                            disabled={col.locked || (visibleCol && activeColumns.length <= 1)}
                            onCheckedChange={(checked) => toggleColumn(col.key, checked)}
                          />
                          <span className="ui-col-picker-move">
                            <button
                              type="button"
                              disabled={idx === 0}
                              aria-label={`上移 ${col.label}`}
                              onClick={() => moveColumn(col.key, -1)}
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              disabled={idx === orderedColumns.length - 1}
                              aria-label={`下移 ${col.label}`}
                              onClick={() => moveColumn(col.key, 1)}
                            >
                              ↓
                            </button>
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </UiPopover>
            )}
          </div>
        </div>
      )}
      {selectable && !floatingSelection && (
        <div className="ui-data-selection">
          <span>已选择 {currentSelected.length} 项</span>
          <div className="ui-actions">
            {selectionActions?.({
              ids: currentSelected,
              clear: () => setSelected([]),
            })}
            <UiButton
              type="button"
              size="sm"
              variant="ghost"
              disabled={!currentSelected.length}
              onClick={() => setSelected([])}
            >
              清除选择
            </UiButton>
          </div>
        </div>
      )}
      {error && (
        <UiAlert
          title="加载未完成"
          description={error}
          tone="danger"
          live
          action={
            onRetry && (
              <UiButton type="button" onClick={onRetry}>
                重试加载
              </UiButton>
            )
          }
        />
      )}
      {loading && (
        <div className="ui-data-loading" role="status">
          {rows.length ? "正在刷新，保留现有数据…" : "正在加载数据…"}
        </div>
      )}
      <UiTable
        caption={caption}
        stickyHeader={stickyHeader || virtual}
        maxHeight={maxHeight ?? (virtual ? 384 : undefined)}
        scrollRef={scrollElRef}
        onScrollContainer={handleContainerScroll}
      >
        <thead>
          <tr>
            {selectable && (
              <th
                scope="col"
                className="ui-selection-cell"
                data-pinned={hasPinnedLeft ? "left" : undefined}
              >
                <UiCheckbox
                  checked={allChecked}
                  label="选择本页"
                  hideLabel
                  disabled={!rowIds.length}
                  onCheckedChange={(checked) =>
                    setSelected(toggleSelection(currentSelected, rowIds, checked))
                  }
                />
              </th>
            )}
            {activeColumns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={column.numeric ? "ui-number" : undefined}
                data-pinned={column.pinned || undefined}
                style={colStyle(column)}
                aria-sort={
                  column.sortable
                    ? currentSort?.key === column.key
                      ? currentSort.direction === "asc"
                        ? "ascending"
                        : "descending"
                      : "none"
                    : undefined
                }
              >
                {column.sortable ? (
                  <button
                    type="button"
                    className="ui-sort-button"
                    onClick={() => changeSort(column)}
                  >
                    {column.label}
                    <span aria-hidden="true">
                      {currentSort?.key === column.key
                        ? currentSort.direction === "asc"
                          ? "↑"
                          : "↓"
                        : "↕"}
                    </span>
                  </button>
                ) : (
                  column.label
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {virtual && virtualWindow.topPadding > 0 && (
            <tr className="ui-table-spacer" aria-hidden="true">
              <td colSpan={colSpanCount} style={{ height: `${virtualWindow.topPadding}px` }} />
            </tr>
          )}
          {visible.map((row, rowIdx) => {
            const id = row[rowKey] as ReactRowId;
            const isSelected = currentSelected.includes(id);
            const isActive = activeRowId != null && activeRowId === id;
            return (
              <tr
                key={String(id)}
                data-selected={isSelected || undefined}
                data-clickable={rowClickable || undefined}
                data-active={isActive ? "true" : undefined}
                onClick={(event) => {
                  if (!rowClickable) return;
                  const el = event.target as HTMLElement | null;
                  if (
                    el?.closest(
                      'button, a, input, select, textarea, label, [role="checkbox"], [role="combobox"], [role="menuitem"]',
                    )
                  ) {
                    return;
                  }
                  onRowClick?.(row, rowIdx);
                }}
              >
                {selectable && (
                  <td
                    className="ui-selection-cell"
                    data-pinned={hasPinnedLeft ? "left" : undefined}
                  >
                    <UiCheckbox
                      checked={isSelected}
                      label={`选择 ${String(id)}`}
                      hideLabel
                      onCheckedChange={(checked) =>
                        setSelected(toggleSelection(currentSelected, [id], checked))
                      }
                    />
                  </td>
                )}
                {activeColumns.map((column) => {
                  const val = row[column.key];
                  return (
                    <td
                      key={column.key}
                      className={column.numeric ? "ui-number" : undefined}
                      data-pinned={column.pinned || undefined}
                      style={colStyle(column)}
                    >
                      {column.render
                        ? column.render(val, row)
                        : val == null
                          ? "—"
                          : column.format
                            ? column.format(val, row)
                            : String(val)}
                    </td>
                  );
                })}
              </tr>
            );
          })}
          {virtual && virtualWindow.bottomPadding > 0 && (
            <tr className="ui-table-spacer" aria-hidden="true">
              <td colSpan={colSpanCount} style={{ height: `${virtualWindow.bottomPadding}px` }} />
            </tr>
          )}
        </tbody>
      </UiTable>
      {!loading && !error && !visible.length && (
        <UiEmptyState
          title={currentQuery ? "没有匹配的结果" : "暂无记录"}
          description={
            currentQuery
              ? "调整搜索条件，或清除搜索。"
              : "新增数据后会显示在这里。"
          }
        >
          {currentQuery ? (
            <UiButton type="button" onClick={() => setQuery("")}>
              清除搜索
            </UiButton>
          ) : (
            empty
          )}
        </UiEmptyState>
      )}
      {selectable && floatingSelection && currentSelected.length > 0 && (
        <aside className="ui-data-selection-float" aria-label="批量操作">
          <span>
            已选择 <strong>{currentSelected.length}</strong> 项
          </span>
          <div className="ui-actions">
            {selectionActions?.({
              ids: currentSelected,
              clear: () => setSelected([]),
            })}
            <UiButton
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setSelected([])}
            >
              清除选择
            </UiButton>
          </div>
        </aside>
      )}
      {!virtual && (
        <UiPagination
          total={totalRows}
          page={pagination.current}
          pageSize={pagination.size}
          disabled={loading}
          onPageChange={setPage}
          onPageSizeChange={setSize}
        />
      )}
    </section>
  );
}
