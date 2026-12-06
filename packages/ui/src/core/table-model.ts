import {
  paginationState,
  filterRows as baseFilterRows,
  sortRows as baseSortRows,
  toggleSelection as baseToggleSelection,
  computeVirtualWindow,
  type PaginationState,
  type VirtualWindow,
} from "@ai-design-system/tokens/table-model";
import type { DataColumn, SortState, RowId } from "./types";

export { paginationState, computeVirtualWindow, type PaginationState, type VirtualWindow };

export function filterRows<T extends Record<string, unknown>>(
  rows: readonly T[],
  columns: readonly DataColumn<T>[],
  query: string,
): T[] {
  return baseFilterRows(rows, columns, query);
}

export function sortRows<T extends Record<string, unknown>>(
  rows: readonly T[],
  columns: readonly DataColumn<T>[],
  sort: SortState,
): T[] {
  return baseSortRows(rows, columns, sort);
}

export function toggleSelection(
  selected: readonly RowId[],
  ids: readonly RowId[],
  checked: boolean,
): RowId[] {
  return baseToggleSelection(selected, ids, checked);
}
