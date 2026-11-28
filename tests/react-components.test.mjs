import test from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  paginationState,
  filterRows,
  sortRows,
  toggleSelection,
} from "../packages/react/dist/table-model.js";
import * as ReactAll from "../packages/react/dist/index.js";
import * as ReactCore from "../packages/react/dist/core.js";
import * as ReactAi from "../packages/react/dist/ai-entry.js";
import * as ReactEffects from "../packages/react/dist/effects-entry.js";

test("React subpath exports expose all 32 components without overlap errors", () => {
  const names = Object.keys(ReactAll).filter((key) => /^Ui[A-Z]/.test(key));
  assert.equal(names.length, 32, `Expected 32 Ui* exports, got ${names.length}: ${names.join(", ")}`);
  assert.ok("UiDataTable" in ReactCore);
  assert.ok("UiDialog" in ReactCore);
  assert.ok("UiDrawer" in ReactCore);
  assert.ok("UiTabs" in ReactCore);
  assert.ok("UiSelect" in ReactCore);
  assert.ok("UiCheckbox" in ReactCore);
  assert.ok("UiSwitch" in ReactCore);
  assert.ok("UiRadioGroup" in ReactCore);
  assert.ok("UiTaskLog" in ReactAi);
  assert.ok("UiBackdrop" in ReactEffects);
});

test("React SSR renders admin controls with matching .ui-* CSS classes and ARIA semantics", () => {
  const html = renderToStaticMarkup(
    h(
      ReactCore.UiTheme,
      { theme: { design: "astryx", palette: "cobalt", mode: "light" } },
      h(
        ReactCore.UiPanel,
        {
          title: "配置摘要",
          color: "blue",
          actions: h(ReactCore.UiBadge, { tone: "success" }, "可用"),
        },
        h(ReactCore.UiAlert, {
          title: "注意",
          description: "本地校验通过",
          tone: "info",
          live: true,
        }),
        h(ReactCore.UiInput, {
          label: "项目名",
          error: "不能为空",
          required: true,
          defaultValue: "",
        }),
        h(ReactCore.UiSelect, {
          label: "区域",
          defaultValue: "sh",
          options: [{ value: "sh", label: "上海" }],
        }),
        h(ReactCore.UiCheckbox, {
          label: "半选状态",
          checked: "indeterminate",
        }),
        h(ReactCore.UiSwitch, {
          label: "自动同步",
          defaultChecked: true,
        }),
        h(ReactCore.UiRadioGroup, {
          label: "模式",
          variant: "segment",
          defaultValue: "a",
          options: [
            { value: "a", label: "标准" },
            { value: "b", label: "紧凑" },
          ],
        }),
        h(ReactCore.UiTabs, {
          label: "切换",
          items: [
            { value: "one", label: "第一页", content: "正文" },
            { value: "two", label: "第二页" },
          ],
        }),
        h(ReactCore.UiDataTable, {
          caption: "测试表",
          rowKey: "id",
          selectable: true,
          rows: [{ id: 1, name: "节点A", count: 5 }],
          columns: [
            { key: "name", label: "名称", sortable: true },
            { key: "count", label: "数量", numeric: true, sortable: true },
          ],
        }),
      ),
    ),
  );

  assert.match(html, /class="ui-theme"/);
  assert.match(html, /data-ui-design="astryx"/);
  assert.match(html, /class="ui-panel"/);
  assert.match(html, /class="ui-badge"/);
  assert.match(html, /class="ui-alert"/);
  assert.match(html, /aria-invalid="true"/);
  assert.match(html, /class="ui-checkbox"/);
  assert.match(html, /data-state="indeterminate"/);
  assert.match(html, /role="switch"/);
  assert.match(html, /data-choice="segment"/);
  assert.match(html, /role="tablist"/);
  assert.match(html, /class="ui-data-table"/);
  assert.match(html, /class="ui-pagination"/);
});

test("React table-model retains numeric sorting, filtering, selection and pagination bounds", () => {
  const rows = [
    { id: 1, name: "节点10", latency: 10 },
    { id: 2, name: "节点2", latency: null },
    { id: 3, name: "备援", latency: 2 },
  ];
  const cols = [
    { key: "name", label: "名", sortable: true },
    { key: "latency", label: "延迟", sortable: true },
  ];
  assert.deepEqual(
    sortRows(rows, cols, { key: "latency", direction: "asc" }).map((r) => r.id),
    [3, 1, 2],
  );
  assert.deepEqual(
    filterRows(rows, cols, "节点").map((r) => r.id),
    [1, 2],
  );
  assert.deepEqual(toggleSelection([1], [2, 3], true), [1, 2, 3]);
  assert.deepEqual(paginationState(0, 5, 10), {
    total: 0,
    size: 10,
    count: 1,
    current: 1,
  });
});
