<script setup lang="ts" generic="T extends Record<string, unknown>">
import { computed, onBeforeUnmount, onMounted, ref, watch, type CSSProperties } from "vue";
import type { DataColumn, RowId, SortState } from "../core/types";
import {
  computeVirtualWindow,
  filterRows,
  sortRows,
  toggleSelection,
  paginationState,
} from "../core/table-model";
import UiTable from "./UiTable.vue";
import UiCheckbox from "../forms/UiCheckbox.vue";
import UiInput from "../forms/UiInput.vue";
import UiButton from "../primitives/UiButton.vue";
import UiPopover from "../overlay/UiPopover.vue";
import UiPagination from "../navigation/UiPagination.vue";
import UiAlert from "./UiAlert.vue";
import UiSkeleton from "./UiSkeleton.vue";
import UiEmptyState from "./UiEmptyState.vue";
const props = withDefaults(
  defineProps<{
    rows: readonly T[];
    columns: readonly DataColumn<T>[];
    rowKey: keyof T & string;
    caption: string;
    searchable?: boolean;
    selectable?: boolean;
    loading?: boolean;
    error?: string;
    manual?: boolean;
    total?: number;
    stickyHeader?: boolean;
    maxHeight?: string | number;
    virtual?: boolean;
    rowHeight?: number;
    overscan?: number;
    columnConfigurable?: boolean;
    floatingSelection?: boolean;
    rowClickable?: boolean;
    activeRowId?: RowId | null;
  }>(),
  { searchable: true, rowHeight: 48, overscan: 4 },
);
const query = defineModel<string>("query", { default: "" }),
  page = defineModel<number>("page", { default: 1 }),
  pageSize = defineModel<number>("pageSize", { default: 10 });
const selected = defineModel<RowId[]>("selected", { default: () => [] }),
  sort = defineModel<SortState>("sort", { default: null });
const emit = defineEmits<{ retry: []; rowClick: [row: T, index: number] }>();
const tableRef = ref<InstanceType<typeof UiTable> | null>(null);
const colPickerOpen = ref(false);
const columnOrder = ref<string[]>(props.columns.map((c) => c.key));
const hiddenKeys = ref<string[]>(
  props.columns.filter((c) => c.defaultHidden && !c.locked).map((c) => c.key),
);
const draggingKey = ref<string | null>(null);
const dragOverKey = ref<string | null>(null);
const scrollTop = ref(0);
const viewportHeight = ref(384);
let scrollRaf = 0;

watch(
  () => props.columns.map((c) => c.key).join("|"),
  () => {
    const valid = new Set(props.columns.map((c) => c.key));
    const kept = columnOrder.value.filter((k) => valid.has(k));
    const added = props.columns.map((c) => c.key).filter((k) => !kept.includes(k));
    columnOrder.value = [...kept, ...added];
    hiddenKeys.value = hiddenKeys.value.filter((k) => valid.has(k));
  },
);

const orderedColumns = computed(() => {
  const byKey = new Map(props.columns.map((c) => [c.key, c]));
  const res: DataColumn<T>[] = [];
  for (const key of columnOrder.value) {
    const col = byKey.get(key);
    if (col) res.push(col);
  }
  for (const col of props.columns) {
    if (!res.includes(col)) res.push(col);
  }
  return res;
});

const activeColumns = computed(() => {
  if (!props.columnConfigurable) return props.columns;
  const hidden = new Set(hiddenKeys.value);
  const shown = orderedColumns.value.filter((c) => c.locked || !hidden.has(c.key));
  return shown.length ? shown : orderedColumns.value.slice(0, 1);
});

function toggleColumn(key: string, checked: boolean | "indeterminate") {
  const col = props.columns.find((c) => c.key === key);
  if (col?.locked) return;
  const show = checked === true;
  if (show) {
    hiddenKeys.value = hiddenKeys.value.filter((k) => k !== key);
  } else if (activeColumns.value.length > 1 && !hiddenKeys.value.includes(key)) {
    hiddenKeys.value = [...hiddenKeys.value, key];
  }
}

function moveColumn(key: string, delta: -1 | 1) {
  const order = orderedColumns.value.map((c) => c.key);
  const idx = order.indexOf(key);
  const nextIdx = idx + delta;
  if (idx < 0 || nextIdx < 0 || nextIdx >= order.length) return;
  const next = [...order];
  [next[idx], next[nextIdx]] = [next[nextIdx], next[idx]];
  columnOrder.value = next;
}

function dropColumn(targetKey: string) {
  const sourceKey = draggingKey.value;
  draggingKey.value = null;
  dragOverKey.value = null;
  if (!sourceKey || sourceKey === targetKey) return;
  const order = orderedColumns.value.map((c) => c.key);
  const from = order.indexOf(sourceKey);
  const to = order.indexOf(targetKey);
  if (from < 0 || to < 0) return;
  order.splice(from, 1);
  order.splice(to, 0, sourceKey);
  columnOrder.value = order;
}

function resetColumns() {
  columnOrder.value = props.columns.map((c) => c.key);
  hiddenKeys.value = props.columns
    .filter((c) => c.defaultHidden && !c.locked)
    .map((c) => c.key);
}

function onRowActivate(event: MouseEvent, row: T, index: number) {
  if (!props.rowClickable) return;
  const el = event.target as HTMLElement | null;
  if (
    el?.closest(
      'button, a, input, select, textarea, label, [role="checkbox"], [role="combobox"], [role="menuitem"]',
    )
  ) {
    return;
  }
  emit("rowClick", row, index);
}

function syncScrollMetrics() {
  const el = tableRef.value?.scrollEl;
  if (!el) return;
  scrollTop.value = el.scrollTop;
  if (el.clientHeight > 0) viewportHeight.value = el.clientHeight;
}

function onTableScroll() {
  if (!props.virtual || scrollRaf) return;
  scrollRaf = requestAnimationFrame(() => {
    scrollRaf = 0;
    syncScrollMetrics();
  });
}

onMounted(syncScrollMetrics);
onBeforeUnmount(() => {
  if (scrollRaf) {
    cancelAnimationFrame(scrollRaf);
    scrollRaf = 0;
  }
});

const filtered = computed(() =>
  props.manual
    ? [...props.rows]
    : sortRows(
        filterRows(props.rows, props.columns, query.value),
        props.columns,
        sort.value,
      ),
);
const totalRows = computed(() =>
  props.manual ? (props.total ?? props.rows.length) : filtered.value.length,
);
const pagination = computed(() =>
  paginationState(totalRows.value, page.value, pageSize.value),
);
const virtualWindow = computed(() =>
  computeVirtualWindow(
    filtered.value.length,
    scrollTop.value,
    viewportHeight.value,
    props.rowHeight,
    props.overscan,
  ),
);
const visible = computed(() =>
  props.virtual
    ? filtered.value.slice(virtualWindow.value.start, virtualWindow.value.end)
    : props.manual
      ? filtered.value
      : filtered.value.slice(
          (pagination.value.current - 1) * pagination.value.size,
          pagination.value.current * pagination.value.size,
        ),
);
const colSpanCount = computed(
  () => activeColumns.value.length + (props.selectable ? 1 : 0),
);
const hasPinnedLeft = computed(() =>
  activeColumns.value.some((col) => col.pinned === "left"),
);
function colStyle(column: DataColumn<T>): CSSProperties | undefined {
  if (column.width == null && column.minWidth == null) return undefined;
  const toSize = (val: string | number | undefined) =>
    typeof val === "number" ? `${val}px` : val;
  return {
    width: toSize(column.width),
    minWidth: toSize(column.minWidth),
  };
}
const rowIds = computed(() =>
  visible.value.map((row) => row[props.rowKey] as RowId),
);
const allChecked = computed<boolean | "indeterminate">(() => {
  const n = rowIds.value.filter((id) => selected.value.includes(id)).length;
  return n === 0 ? false : n === rowIds.value.length ? true : "indeterminate";
});
watch(query, () => {
  page.value = 1;
});
function changeSort(column: DataColumn<T>) {
  sort.value =
    sort.value?.key === column.key
      ? sort.value.direction === "asc"
        ? { key: column.key, direction: "desc" }
        : null
      : { key: column.key, direction: "asc" };
}
function select(ids: RowId[], checked: boolean | "indeterminate") {
  selected.value = toggleSelection(selected.value, ids, checked === true);
}
</script>
<template>
  <section
    class="ui-data-table"
    :aria-label="caption"
    :aria-busy="loading || undefined"
  >
    <div v-if="searchable || columnConfigurable || $slots.toolbar" class="ui-data-toolbar">
      <UiInput
        v-if="searchable"
        v-model="query"
        label="搜索"
        placeholder="搜索当前表格"
      />
      <div class="ui-actions">
        <slot name="toolbar" />
        <UiPopover
          v-if="columnConfigurable"
          v-model:open="colPickerOpen"
          label="自定义列"
          side="bottom"
          align="end"
        >
          <template #trigger>
            <UiButton size="sm" variant="secondary">
              自定义列 {{ activeColumns.length }}/{{ columns.length }}
            </UiButton>
          </template>
          <div class="ui-col-picker">
            <div class="ui-col-picker-head">
              <span>已显示 {{ activeColumns.length }}/{{ columns.length }} 个字段</span>
              <UiButton size="sm" variant="ghost" @click="resetColumns">恢复默认</UiButton>
            </div>
            <ul class="ui-col-picker-list">
              <li
                v-for="(col, idx) in orderedColumns"
                :key="col.key"
                class="ui-col-picker-item"
                draggable="true"
                :data-drag-over="dragOverKey === col.key || undefined"
                @dragstart="draggingKey = col.key"
                @dragover.prevent="dragOverKey = col.key"
                @dragleave="dragOverKey = dragOverKey === col.key ? null : dragOverKey"
                @drop.prevent="dropColumn(col.key)"
                @dragend="draggingKey = null; dragOverKey = null"
              >
                <UiCheckbox
                  :model-value="col.locked || !hiddenKeys.includes(col.key)"
                  :label="col.label"
                  :disabled="
                    col.locked ||
                    (!hiddenKeys.includes(col.key) && activeColumns.length <= 1)
                  "
                  @update:model-value="toggleColumn(col.key, $event)"
                />
                <span class="ui-col-picker-move">
                  <button
                    type="button"
                    :disabled="idx === 0"
                    :aria-label="`上移 ${col.label}`"
                    @click="moveColumn(col.key, -1)"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    :disabled="idx === orderedColumns.length - 1"
                    :aria-label="`下移 ${col.label}`"
                    @click="moveColumn(col.key, 1)"
                  >
                    ↓
                  </button>
                </span>
              </li>
            </ul>
          </div>
        </UiPopover>
      </div>
    </div>
    <div v-if="selectable && !floatingSelection" class="ui-data-selection">
      <span>已选择 {{ selected.length }} 项</span>
      <div class="ui-actions">
        <slot
          name="selection"
          :ids="selected"
          :clear="() => (selected = [])"
        /><UiButton
          size="sm"
          variant="ghost"
          :disabled="!selected.length"
          @click="selected = []"
          >清除选择</UiButton
        >
      </div>
    </div>
    <UiAlert
      v-if="error"
      title="加载未完成"
      :description="error"
      tone="danger"
      live
      ><template #action
        ><UiButton @click="emit('retry')">重试加载</UiButton></template
      ></UiAlert
    >
    <div v-if="loading" class="ui-data-loading" role="status">
      {{ rows.length ? "正在刷新，保留现有数据…" : "正在加载数据…"
      }}<UiSkeleton v-if="!rows.length" :lines="4" />
    </div>
    <UiTable
      ref="tableRef"
      :caption="caption"
      :sticky-header="stickyHeader || virtual"
      :max-height="maxHeight ?? (virtual ? 384 : undefined)"
      @scroll="onTableScroll"
      ><template #head
        ><tr>
          <th
            v-if="selectable"
            scope="col"
            class="ui-selection-cell"
            :data-pinned="hasPinnedLeft ? 'left' : undefined"
          >
            <UiCheckbox
              :model-value="allChecked"
              label="选择本页"
              hide-label
              :disabled="!rowIds.length"
              @update:model-value="select(rowIds, $event)"
            />
          </th>
          <th
            v-for="column in activeColumns"
            :key="column.key"
            scope="col"
            :class="{ 'ui-number': column.numeric }"
            :data-pinned="column.pinned || undefined"
            :style="colStyle(column)"
            :aria-sort="
              column.sortable
                ? sort?.key === column.key
                  ? sort.direction === 'asc'
                    ? 'ascending'
                    : 'descending'
                  : 'none'
                : undefined
            "
          >
            <button
              v-if="column.sortable"
              type="button"
              class="ui-sort-button"
              @click="changeSort(column)"
            >
              {{ column.label
              }}<span aria-hidden="true">{{
                sort?.key === column.key
                  ? sort.direction === "asc"
                    ? "↑"
                    : "↓"
                  : "↕"
              }}</span></button
            ><template v-else>{{ column.label }}</template>
          </th>
        </tr></template
      >
      <tr
        v-if="virtual && virtualWindow.topPadding > 0"
        class="ui-table-spacer"
        aria-hidden="true"
      >
        <td :colspan="colSpanCount" :style="{ height: virtualWindow.topPadding + 'px' }" />
      </tr>
      <tr
        v-for="(row, rowIdx) in visible"
        :key="row[rowKey] as RowId"
        :data-selected="selected.includes(row[rowKey] as RowId) || undefined"
        :data-clickable="rowClickable || undefined"
        :data-active="activeRowId != null && activeRowId === (row[rowKey] as RowId) ? 'true' : undefined"
        @click="onRowActivate($event, row, rowIdx)"
      >
        <td
          v-if="selectable"
          class="ui-selection-cell"
          :data-pinned="hasPinnedLeft ? 'left' : undefined"
        >
          <UiCheckbox
            :model-value="selected.includes(row[rowKey] as RowId)"
            :label="'选择 ' + String(row[rowKey])"
            hide-label
            @update:model-value="select([row[rowKey] as RowId], $event)"
          />
        </td>
        <td
          v-for="column in activeColumns"
          :key="column.key"
          :class="{ 'ui-number': column.numeric }"
          :data-pinned="column.pinned || undefined"
          :style="colStyle(column)"
        >
          <slot
            :name="'cell-' + column.key"
            :row="row"
            :value="row[column.key]"
            >{{
              row[column.key] == null
                ? "—"
                : column.format
                  ? column.format(row[column.key], row)
                  : row[column.key]
            }}</slot
          >
        </td>
      </tr>
      <tr
        v-if="virtual && virtualWindow.bottomPadding > 0"
        class="ui-table-spacer"
        aria-hidden="true"
      >
        <td :colspan="colSpanCount" :style="{ height: virtualWindow.bottomPadding + 'px' }" />
      </tr></UiTable
    ><UiEmptyState
      v-if="!loading && !error && !visible.length"
      :title="query ? '没有匹配的结果' : '暂无记录'"
      :description="
        query ? '调整搜索条件，或清除搜索。' : '新增数据后会显示在这里。'
      "
      ><UiButton v-if="query" @click="query = ''">清除搜索</UiButton
      ><slot v-else name="empty" /></UiEmptyState
    ><aside
      v-if="selectable && floatingSelection && selected.length > 0"
      class="ui-data-selection-float"
      aria-label="批量操作"
    >
      <span>已选择 <strong>{{ selected.length }}</strong> 项</span>
      <div class="ui-actions">
        <slot
          name="selection"
          :ids="selected"
          :clear="() => (selected = [])"
        /><UiButton size="sm" variant="ghost" @click="selected = []"
          >清除选择</UiButton
        >
      </div>
    </aside
    ><UiPagination
      v-if="!virtual"
      v-model="page"
      v-model:page-size="pageSize"
      :total="totalRows"
      :disabled="loading"
    />
  </section>
</template>
