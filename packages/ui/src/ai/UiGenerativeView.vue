<script setup lang="ts">
import { computed, defineComponent, h, type PropType, type VNode } from "vue";
import {
  validateGenerativeUiSpec,
  type GenerativeUiCatalog,
  type GenerativeUiNode,
} from "@ai-design-system/stream";
import { sampleSparkSeries } from "@ai-design-system/effects";

const props = withDefaults(
  defineProps<{
    spec: unknown;
    catalog?: GenerativeUiCatalog;
    streaming?: boolean;
    maxDepth?: number;
    maxNodes?: number;
    showDiagnostics?: boolean;
    emptyText?: string;
    label?: string;
  }>(),
  {
    streaming: false,
    maxDepth: 6,
    maxNodes: 80,
    showDiagnostics: false,
    emptyText: "暂无可渲染的生成式界面结构",
    label: "生成式界面视图",
  },
);

const validated = computed(() =>
  validateGenerativeUiSpec(props.spec, {
    catalog: props.catalog,
    maxDepth: props.maxDepth,
    maxNodes: props.maxNodes,
    allowPartial: true,
  }),
);

function str(v: unknown, fallback = ""): string {
  if (typeof v === "string") return v;
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  return fallback;
}

function nums(v: unknown): number[] {
  if (!Array.isArray(v)) return [];
  return v.filter((n): n is number => typeof n === "number" && Number.isFinite(n));
}

function renderSparkSvg(values: number[], width: number, height: number, area = false): VNode | null {
  if (values.length < 2) return null;
  const s = sampleSparkSeries(values, width, height, 3);
  const children: VNode[] = [];
  if (area) {
    children.push(
      h("line", { class: "ui-gen-spark-grid", x1: 0, y1: height * 0.25, x2: width, y2: height * 0.25 }),
      h("line", { class: "ui-gen-spark-grid", x1: 0, y1: height * 0.65, x2: width, y2: height * 0.65 }),
      h("path", { class: "ui-gen-spark-area", d: s.areaPath }),
    );
  }
  children.push(h("path", { class: "ui-gen-spark-line", d: s.linePath, fill: "none" }));
  const last = s.points[s.points.length - 1];
  if (last) {
    children.push(h("circle", { class: "ui-gen-spark-dot", cx: last.x, cy: last.y, r: 2.5 }));
  }
  return h("svg", { class: "ui-gen-spark-svg", viewBox: `0 0 ${width} ${height}`, "aria-hidden": "true" }, children);
}

function renderNode(node: GenerativeUiNode): VNode {
  const { type, props: p, children = [] } = node;
  const renderChildren = (): VNode[] => children.map((child) => renderNode(child));

  if (type === "stack") {
    const direction = p.direction === "row" ? "row" : "column";
    const gap = typeof p.gap === "number" ? `${p.gap}px` : str(p.gap, "12px");
    return h("div", { key: node.id, class: "ui-gen-stack", "data-direction": direction, style: { gap } }, renderChildren());
  }
  if (type === "grid") {
    const cols = typeof p.columns === "number" ? Math.max(1, Math.min(6, Math.round(p.columns))) : 2;
    const gap = typeof p.gap === "number" ? `${p.gap}px` : str(p.gap, "12px");
    return h(
      "div",
      { key: node.id, class: "ui-gen-grid", style: { "--ui-gen-cols": String(cols), gap } },
      renderChildren(),
    );
  }
  if (type === "stat-strip") {
    return h("div", { key: node.id, class: "ui-stat-strip", "aria-label": str(p.label) || undefined }, renderChildren());
  }
  if (type === "panel") {
    const title = str(p.title);
    const eyebrow = str(p.eyebrow);
    const description = str(p.description);
    return h("section", { key: node.id, class: "ui-panel ui-gen-panel", "data-tone": str(p.tone) || undefined }, [
      title || eyebrow || description
        ? h("header", { class: "ui-gen-panel-head" }, [
            eyebrow ? h("span", { class: "ui-gen-eyebrow" }, eyebrow) : null,
            title ? h("strong", { class: "ui-gen-panel-title" }, title) : null,
            description ? h("p", { class: "ui-gen-panel-desc" }, description) : null,
          ])
        : null,
      h("div", { class: "ui-gen-panel-body" }, renderChildren()),
    ]);
  }
  if (type === "stat-card") {
    const series = nums(p.sparkline);
    const delta = str(p.delta);
    const hint = str(p.hint);
    return h(
      "article",
      {
        key: node.id,
        class: "ui-stat-card",
        "data-variant": p.variant === "strip" ? "strip" : "card",
        "data-tone": str(p.tone) || undefined,
      },
      [
        h("div", { class: "ui-stat-head" }, [
          h("span", { class: "ui-stat-label" }, str(p.label)),
          delta ? h("span", { class: "ui-stat-delta" }, delta) : null,
        ]),
        h("div", { class: "ui-stat-body" }, [
          h("strong", { class: "ui-stat-value" }, str(p.value, "—")),
          series.length >= 2 ? renderSparkSvg(series, 88, 28, false) : null,
        ]),
        hint ? h("p", { class: "ui-stat-hint" }, hint) : null,
      ],
    );
  }
  if (type === "spark-area") {
    const series = nums(p.values);
    const unit = str(p.unit);
    const latest = series.length ? `${series[series.length - 1]}${unit}` : "—";
    const height = typeof p.height === "number" ? Math.max(48, Math.min(200, p.height)) : 88;
    return h("figure", { key: node.id, class: "ui-gen-spark-card", "data-tone": str(p.tone) || undefined }, [
      h("figcaption", { class: "ui-gen-spark-head" }, [
        h("span", str(p.label, "趋势")),
        h("strong", latest),
      ]),
      renderSparkSvg(series, 280, height, true),
    ]);
  }
  if (type === "alert") {
    const title = str(p.title);
    const desc = str(p.description);
    return h("div", { key: node.id, class: "ui-alert", role: "status", "data-tone": str(p.tone, "info") }, [
      title ? h("strong", title) : null,
      desc ? h("p", desc) : null,
    ]);
  }
  if (type === "badge") {
    return h("span", { key: node.id, class: "ui-badge", "data-tone": str(p.tone, "neutral") }, str(p.label));
  }
  if (type === "table") {
    const columns = Array.isArray(p.columns) ? p.columns.map((c) => str(c)) : [];
    const rows = Array.isArray(p.rows) ? p.rows : [];
    const caption = str(p.caption);
    return h("div", { key: node.id, class: "ui-gen-table-wrap" }, [
      h("table", { class: "ui-table ui-gen-table" }, [
        caption ? h("caption", caption) : null,
        columns.length
          ? h("thead", [h("tr", columns.map((col, idx) => h("th", { key: idx }, col)))])
          : null,
        h(
          "tbody",
          rows.map((row, rIdx) => {
            const cells = Array.isArray(row)
              ? row.map((v) => str(v))
              : row && typeof row === "object"
                ? columns.map((col) => str((row as Record<string, unknown>)[col]))
                : [str(row)];
            return h("tr", { key: rIdx }, cells.map((cell, cIdx) => h("td", { key: cIdx }, cell)));
          }),
        ),
      ]),
    ]);
  }
  if (type === "kv-list") {
    const items = Array.isArray(p.items) ? p.items : [];
    const title = str(p.title);
    return h("div", { key: node.id, class: "ui-gen-kv-wrap" }, [
      title ? h("strong", { class: "ui-gen-kv-title" }, title) : null,
      h(
        "dl",
        { class: "ui-gen-kv" },
        items.flatMap((entry, idx) => {
          const obj = entry && typeof entry === "object" ? (entry as Record<string, unknown>) : {};
          return [
            h("dt", { key: `k-${idx}` }, str(obj.label ?? obj.key)),
            h("dd", { key: `v-${idx}` }, str(obj.value)),
          ];
        }),
      ),
    ]);
  }
  if (type === "code") {
    const title = str(p.title);
    const lang = str(p.language);
    return h("div", { key: node.id, class: "ui-gen-code" }, [
      title || lang
        ? h("header", { class: "ui-gen-code-head" }, [
            h("span", title || lang),
            title && lang ? h("code", lang) : null,
          ])
        : null,
      h("pre", [h("code", str(p.code))]),
    ]);
  }
  return h(
    "p",
    {
      key: node.id,
      class: "ui-gen-text",
      "data-variant": str(p.variant, "body"),
      "data-muted": p.muted ? "true" : undefined,
    },
    str(p.content),
  );
}

const GenerativeNodeView = defineComponent({
  name: "UiGenerativeNodeView",
  props: {
    node: { type: Object as PropType<GenerativeUiNode>, required: true },
  },
  setup(nodeProps) {
    return () => renderNode(nodeProps.node);
  },
});
</script>

<template>
  <section
    class="ui-generative-view"
    :aria-label="label"
    :data-streaming="streaming || validated.partial ? 'true' : undefined"
    :data-ok="validated.ok ? 'true' : 'false'"
  >
    <GenerativeNodeView v-if="validated.root" :node="validated.root" />
    <div v-else class="ui-gen-empty" role="status">{{ emptyText }}</div>
    <details v-if="showDiagnostics && validated.issues.length" class="ui-gen-diagnostics">
      <summary>
        安全校验拦截 {{ validated.issues.length }} 项（已剥离 {{ validated.strippedProps }} 个不安全属性）
      </summary>
      <ul>
        <li v-for="(issue, idx) in validated.issues" :key="idx">
          <code>{{ issue.code }}</code> {{ issue.path }} — {{ issue.message }}
        </li>
      </ul>
    </details>
  </section>
</template>
