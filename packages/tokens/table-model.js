const sharedCollator = new Intl.Collator("zh-CN", {
  numeric: true,
  sensitivity: "base",
});

export function paginationState(total, page, pageSize) {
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

export function filterRows(rows, columns, query) {
  const term = String(query ?? "").trim().toLocaleLowerCase();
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

export function sortRows(rows, columns, sort) {
  const column =
    sort &&
    columns.find((item) => item.key === sort.key && item.sortable);
  if (!sort || !column) return [...rows];
  return [...rows].sort((a, b) => {
    const left = a[column.key];
    const right = b[column.key];
    if (left == null) return right == null ? 0 : 1;
    if (right == null) return -1;
    const compared =
      typeof left === "number" && typeof right === "number"
        ? left - right
        : sharedCollator.compare(String(left), String(right));
    return compared * (sort.direction === "asc" ? 1 : -1);
  });
}

export function toggleSelection(selected, ids, checked) {
  const result = new Set(selected);
  for (const id of ids) {
    if (checked) result.add(id);
    else result.delete(id);
  }
  return [...result];
}

export function computeVirtualWindow(
  total,
  scrollTop,
  viewportHeight,
  rowHeight = 48,
  overscan = 4,
) {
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
