export type ReactRowId = string | number;

export interface ReactDataColumn<T = Record<string, unknown>> {
  key: keyof T & string;
  label: string;
  sortable?: boolean;
  numeric?: boolean;
  pinned?: "left" | "right";
  width?: string | number;
  minWidth?: string | number;
  format?: (value: T[keyof T], row: T) => string;
  render?: (value: T[keyof T], row: T) => import("react").ReactNode;
}

export type ReactSortState = { key: string; direction: "asc" | "desc" } | null;

export function paginationState(total: number, page: number, pageSize: number) {
  const rows = Number.isFinite(total) ? Math.max(0, Math.floor(total)) : 0;
  const size =
    Number.isFinite(pageSize) && pageSize > 0
      ? Math.max(1, Math.floor(pageSize))
      : 10;
  const count = Math.max(1, Math.ceil(rows / size));
  const current = Number.isFinite(page)
    ? Math.max(1, Math.min(count, Math.floor(page)))
    : 1;
  return { total: rows, size, count, current };
}

export function filterRows<T extends Record<string, unknown>>(
  rows: readonly T[],
  columns: readonly ReactDataColumn<T>[],
  query: string,
): T[] {
  const term = query.trim().toLocaleLowerCase();
  return term
    ? rows.filter((row) =>
        columns.some((column) =>
          String(row[column.key] ?? "")
            .toLocaleLowerCase()
            .includes(term),
        ),
      )
    : [...rows];
}

export function sortRows<T extends Record<string, unknown>>(
  rows: readonly T[],
  columns: readonly ReactDataColumn<T>[],
  sort: ReactSortState,
): T[] {
  const column =
    sort &&
    columns.find((item) => item.key === sort.key && item.sortable);
  if (!sort || !column) return [...rows];
  const collator = new Intl.Collator("zh-CN", {
    numeric: true,
    sensitivity: "base",
  });
  return [...rows].sort((a, b) => {
    const left = a[column.key],
      right = b[column.key];
    if (left == null) return right == null ? 0 : 1;
    if (right == null) return -1;
    const compared =
      typeof left === "number" && typeof right === "number"
        ? left - right
        : collator.compare(String(left), String(right));
    return compared * (sort.direction === "asc" ? 1 : -1);
  });
}

export function toggleSelection(
  selected: readonly ReactRowId[],
  ids: readonly ReactRowId[],
  checked: boolean,
): ReactRowId[] {
  const result = new Set(selected);
  for (const id of ids) {
    if (checked) result.add(id);
    else result.delete(id);
  }
  return [...result];
}

export interface VirtualWindow {
  start: number;
  end: number;
  topPadding: number;
  bottomPadding: number;
  totalHeight: number;
}

export function computeVirtualWindow(
  total: number,
  scrollTop: number,
  viewportHeight: number,
  rowHeight = 48,
  overscan = 4,
): VirtualWindow {
  const count = Math.max(0, Math.floor(total));
  const step = Math.max(20, Math.floor(rowHeight));
  const totalHeight = count * step;
  if (count === 0) {
    return { start: 0, end: 0, topPadding: 0, bottomPadding: 0, totalHeight: 0 };
  }
  const safeTop = Math.max(0, Number.isFinite(scrollTop) ? scrollTop : 0);
  const safeView = Math.max(
    step,
    Number.isFinite(viewportHeight) && viewportHeight > 0
      ? viewportHeight
      : step * 8,
  );
  const pad = Math.max(0, Math.floor(overscan));
  const start = Math.max(0, Math.floor(safeTop / step) - pad);
  const visibleCount = Math.ceil(safeView / step) + pad * 2;
  const end = Math.min(count, start + visibleCount);
  return {
    start,
    end,
    topPadding: start * step,
    bottomPadding: Math.max(0, (count - end) * step),
    totalHeight,
  };
}
