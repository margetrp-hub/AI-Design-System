export interface UiOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
  badge?: string | number;
}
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
export interface UiTab {
  value: string;
  label: string;
  disabled?: boolean;
  badge?: string | number;
}
export interface UiAccordionItem {
  value: string;
  title: string;
  description?: string;
  disabled?: boolean;
}
export type RowId = string | number;
export interface DataColumn<T = Record<string, unknown>> {
  key: keyof T & string;
  label: string;
  sortable?: boolean;
  numeric?: boolean;
  pinned?: "left" | "right";
  width?: string | number;
  minWidth?: string | number;
  defaultHidden?: boolean;
  locked?: boolean;
  format?: (value: T[keyof T], row: T) => string;
}
export type SortState = { key: string; direction: "asc" | "desc" } | null;
