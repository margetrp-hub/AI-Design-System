export type TableRowId = string | number;

export interface TableColumnLike<T = Record<string, unknown>> {
  key: keyof T & string;
  sortable?: boolean;
}

export type TableSortState = { key: string; direction: "asc" | "desc" } | null;

export interface PaginationState {
  total: number;
  size: number;
  count: number;
  current: number;
}

export interface VirtualWindow {
  start: number;
  end: number;
  topPadding: number;
  bottomPadding: number;
  totalHeight: number;
}

export function paginationState(
  total: number,
  page: number,
  pageSize: number,
): PaginationState;

export function filterRows<
  T extends Record<string, unknown>,
  C extends TableColumnLike<T> = TableColumnLike<T>,
>(rows: readonly T[], columns: readonly C[], query: string): T[];

export function sortRows<
  T extends Record<string, unknown>,
  C extends TableColumnLike<T> = TableColumnLike<T>,
>(rows: readonly T[], columns: readonly C[], sort: TableSortState): T[];

export function toggleSelection(
  selected: readonly TableRowId[],
  ids: readonly TableRowId[],
  checked: boolean,
): TableRowId[];

export function computeVirtualWindow(
  total: number,
  scrollTop: number,
  viewportHeight: number,
  rowHeight?: number,
  overscan?: number,
): VirtualWindow;
