import { computed, ref, watch, type ComputedRef, type Ref } from "vue";

export interface TableColumnState {
  key: string;
  width?: number;
}

export interface UseTableColumnsOptions {
  /** When set, column order + widths persist to localStorage under this key. */
  storageKey?: string;
  /** Minimum column width in px when resizing. Default 48. */
  minWidth?: number;
}

export interface TableHeaderProps {
  draggable: boolean;
  "data-column-key": string;
  style?: { width: string };
  onDragstart: (event: DragEvent) => void;
  onDragover: (event: DragEvent) => void;
  onDrop: (event: DragEvent) => void;
  onDragend: () => void;
}

export interface TableResizeHandleProps {
  class: string;
  role: string;
  "aria-orientation": string;
  "aria-label": string;
  tabindex: number;
  onPointerdown: (event: PointerEvent) => void;
  onKeydown: (event: KeyboardEvent) => void;
}

export interface UseTableColumnsReturn {
  /** Ordered column state; render headers/cells in this order. */
  columns: Ref<TableColumnState[]>;
  widths: ComputedRef<Record<string, number | undefined>>;
  moveColumn: (from: number, to: number) => void;
  setWidth: (key: string, width: number) => void;
  reset: () => void;
  /** v-bind onto a <th> to make it drag-to-reorder. */
  headerProps: (key: string) => TableHeaderProps;
  /** v-bind onto a handle element inside the <th> to make it drag-to-resize. */
  resizeHandleProps: (key: string) => TableResizeHandleProps;
}

interface PersistedState {
  order: string[];
  widths: Record<string, number>;
}

function loadPersisted(storageKey: string): PersistedState | undefined {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (!Array.isArray(parsed.order)) return undefined;
    return {
      order: parsed.order.filter((k): k is string => typeof k === "string"),
      widths:
        parsed.widths && typeof parsed.widths === "object"
          ? (parsed.widths as Record<string, number>)
          : {},
    };
  } catch {
    return undefined;
  }
}

export function useTableColumns(
  initial: TableColumnState[],
  options: UseTableColumnsOptions = {},
): UseTableColumnsReturn {
  const minWidth = options.minWidth ?? 48;
  const storageKey = options.storageKey;

  const buildInitial = (): TableColumnState[] => {
    const base = initial.map((c) => ({ ...c }));
    if (!storageKey || typeof localStorage === "undefined") return base;
    const persisted = loadPersisted(storageKey);
    if (!persisted) return base;
    const byKey = new Map(base.map((c) => [c.key, c]));
    const ordered: TableColumnState[] = [];
    for (const key of persisted.order) {
      const col = byKey.get(key);
      if (col) {
        ordered.push(col);
        byKey.delete(key);
      }
    }
    // Columns added since the state was saved keep their initial position at the end.
    ordered.push(...byKey.values());
    for (const col of ordered) {
      const w = persisted.widths[col.key];
      if (typeof w === "number" && Number.isFinite(w)) {
        col.width = Math.max(minWidth, w);
      }
    }
    return ordered;
  };

  const columns = ref<TableColumnState[]>(buildInitial()) as Ref<
    TableColumnState[]
  >;

  const widths = computed<Record<string, number | undefined>>(() => {
    const map: Record<string, number | undefined> = {};
    for (const col of columns.value) map[col.key] = col.width;
    return map;
  });

  if (storageKey) {
    watch(
      columns,
      (cols) => {
        try {
          const state: PersistedState = {
            order: cols.map((c) => c.key),
            widths: Object.fromEntries(
              cols
                .filter((c) => typeof c.width === "number")
                .map((c) => [c.key, c.width as number]),
            ),
          };
          localStorage.setItem(storageKey, JSON.stringify(state));
        } catch {
          // Storage full/blocked: column state simply won't persist.
        }
      },
      { deep: true },
    );
  }

  function moveColumn(from: number, to: number) {
    const list = columns.value;
    if (from < 0 || from >= list.length) return;
    const target = Math.min(list.length - 1, Math.max(0, to));
    if (from === target) return;
    const next = [...list];
    const [moved] = next.splice(from, 1);
    if (!moved) return;
    next.splice(target, 0, moved);
    columns.value = next;
  }

  function setWidth(key: string, width: number) {
    const col = columns.value.find((c) => c.key === key);
    if (!col || !Number.isFinite(width)) return;
    col.width = Math.round(Math.max(minWidth, width));
  }

  function reset() {
    columns.value = initial.map((c) => ({ ...c }));
    if (storageKey) {
      try {
        localStorage.removeItem(storageKey);
      } catch {
        // ignore
      }
    }
  }

  let dragKey: string | null = null;

  function headerProps(key: string): TableHeaderProps {
    const width = widths.value[key];
    return {
      draggable: true,
      "data-column-key": key,
      style: width ? { width: `${width}px` } : undefined,
      onDragstart: (event) => {
        dragKey = key;
        if (event.dataTransfer) {
          event.dataTransfer.effectAllowed = "move";
          // Firefox only starts a drag when data is set.
          event.dataTransfer.setData("text/plain", key);
        }
      },
      onDragover: (event) => {
        if (dragKey && dragKey !== key) {
          event.preventDefault();
          if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
        }
      },
      onDrop: (event) => {
        event.preventDefault();
        if (!dragKey || dragKey === key) return;
        const from = columns.value.findIndex((c) => c.key === dragKey);
        const to = columns.value.findIndex((c) => c.key === key);
        if (from >= 0 && to >= 0) moveColumn(from, to);
        dragKey = null;
      },
      onDragend: () => {
        dragKey = null;
      },
    };
  }

  function resizeHandleProps(key: string): TableResizeHandleProps {
    return {
      class: "ui-table-resize-handle",
      role: "separator",
      "aria-orientation": "vertical",
      "aria-label": `调整列宽 ${key}`,
      tabindex: 0,
      onPointerdown: (event) => {
        event.preventDefault();
        event.stopPropagation();
        const handle = event.currentTarget as HTMLElement | null;
        const cell = handle?.closest("th, td") as HTMLElement | null;
        const startWidth = widths.value[key] ?? cell?.offsetWidth ?? minWidth;
        const startX = event.clientX;
        let raf = 0;
        let pendingX = startX;
        const onMove = (move: PointerEvent) => {
          pendingX = move.clientX;
          if (raf) return;
          raf = window.requestAnimationFrame(() => {
            raf = 0;
            setWidth(key, startWidth + (pendingX - startX));
          });
        };
        const onUp = () => {
          if (raf) {
            window.cancelAnimationFrame(raf);
            raf = 0;
            setWidth(key, startWidth + (pendingX - startX));
          }
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          window.removeEventListener("pointercancel", onUp);
        };
        window.addEventListener("pointermove", onMove, { passive: true });
        window.addEventListener("pointerup", onUp);
        window.addEventListener("pointercancel", onUp);
      },
      onKeydown: (event) => {
        const step = event.shiftKey ? 24 : 8;
        const current = widths.value[key] ?? minWidth;
        if (event.key === "ArrowRight") {
          event.preventDefault();
          setWidth(key, current + step);
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          setWidth(key, current - step);
        }
      },
    };
  }

  return { columns, widths, moveColumn, setWidth, reset, headerProps, resizeHandleProps };
}
