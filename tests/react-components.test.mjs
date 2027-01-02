import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  computeVirtualWindow,
  paginationState,
  filterRows,
  sortRows,
  toggleSelection,
} from "../packages/react/dist/core/table-model.js";
import { computeVirtualWindow as computeVueVirtualWindow } from "../packages/ui/src/core/table-model.ts";
import { resolveToastAction } from "../packages/ui/src/core/toast.ts";
import * as ReactAll from "../packages/react/dist/index.js";
import * as ReactCore from "../packages/react/dist/core.js";
import * as ReactAi from "../packages/react/dist/ai-entry.js";
import * as ReactEffects from "../packages/react/dist/effects-entry.js";
import * as Effects from "../packages/effects/index.js";

test("React subpath exports expose all 300 components without overlap errors", () => {
  const names = Object.keys(ReactAll).filter((key) => /^Ui[A-Z]/.test(key));
  assert.equal(names.length, 300, `Expected 300 Ui* exports, got ${names.length}: ${names.join(", ")}`);
  assert.ok("UiLayout" in ReactCore);
  assert.ok("UiResizable" in ReactCore);
  assert.ok("UiSpotlight" in ReactEffects);
  assert.ok("UiTransition" in ReactEffects);
  assert.ok("UiMotionSurface" in ReactEffects);
  assert.ok("UiSlider" in ReactCore);
  assert.ok("UiPinInput" in ReactCore);
  assert.ok("UiCarousel" in ReactCore);
  assert.ok("UiSegmentedControl" in ReactCore);
  assert.ok("UiRangeSlider" in ReactCore);
  assert.ok("UiDesktopShell" in ReactCore);
  assert.ok("UiPaneResizer" in ReactCore);
  assert.ok("UiAutonomySwitch" in ReactCore);
  assert.ok("UiRuntimeStatusPill" in ReactCore);
  assert.ok("UiSidePanelOverview" in ReactCore);
  assert.ok("UiDirectionTabs" in ReactCore);
  assert.ok("UiFamilyDrawer" in ReactCore);
  assert.ok("UiChoicePoll" in ReactAll);
  assert.ok("UiReleasePipelineCard" in ReactCore);
  assert.ok("UiBulletBar" in ReactCore);
  assert.ok("UiProportionBar" in ReactCore);
  assert.ok("UiMetricBarChart" in ReactCore);
  assert.ok("UiTrendChart" in ReactCore);
  assert.ok("UiRollingNumber" in ReactCore);
  assert.ok("UiCraftCard" in ReactCore);
  assert.ok("UiMetricBentoCard" in ReactCore);
  assert.ok("UiStackedDeckCard" in ReactCore);
  assert.ok("UiActionTriageCard" in ReactCore);
  assert.ok("UiLiveSpreadChart" in ReactCore);
  assert.ok("UiTactileDumbbell" in ReactCore);
  assert.ok("UiKineticRing" in ReactCore);
  assert.ok("UiMagneticWaffle" in ReactCore);
  assert.ok("UiWaterfallBridge" in ReactCore);
  assert.ok("UiGenerativeView" in ReactAi);
  assert.ok("UiCritiqueCard" in ReactAi);
  assert.ok("UiPreviewBanner" in ReactAi);
  assert.ok("UiThemeTokenEditor" in ReactAi);
  assert.ok("UiGhostInput" in ReactAi);
  assert.ok("UiLocaleSwitcher" in ReactCore);
  assert.ok("UiCanvasToolbar" in ReactCore);
  assert.ok("UiTaskLifecycleBadge" in ReactCore);
  assert.ok("UiPresenceOrb" in ReactAi);
  assert.ok("UiVoicePicker" in ReactAi);
  assert.ok("UiVoiceCallBar" in ReactAi);
  assert.ok("UiAppearancePicker" in ReactCore);
  assert.ok("UiExpandableSearch" in ReactCore);
  assert.ok("UiFocusCards" in ReactCore);
  assert.ok("UiDataTable" in ReactCore);
  assert.ok("UiDialog" in ReactCore);
  assert.ok("UiDrawer" in ReactCore);
  assert.ok("UiTabs" in ReactCore);
  assert.ok("UiSelect" in ReactCore);
  assert.ok("UiCheckbox" in ReactCore);
  assert.ok("UiSwitch" in ReactCore);
  assert.ok("UiRadioGroup" in ReactCore);
  assert.ok("UiMetadataList" in ReactCore);
  assert.ok("UiNumberInput" in ReactCore);
  assert.ok("UiSettingsSection" in ReactCore);
  assert.ok("UiTooltip" in ReactCore);
  assert.ok("UiPopover" in ReactCore);
  assert.ok("UiPopconfirm" in ReactCore);
  assert.ok("UiCtaBand" in ReactCore);
  assert.ok("UiSiteFooter" in ReactCore);
  assert.ok("UiToastProvider" in ReactCore);
  assert.ok("useToast" in ReactCore);
  assert.ok("UiAvatar" in ReactCore);
  assert.ok("UiSeparator" in ReactCore);
  assert.ok("UiCopyButton" in ReactCore);
  assert.ok("UiSkeleton" in ReactCore);
  assert.ok("UiProgress" in ReactCore);
  assert.ok("UiDropdownMenu" in ReactCore);
  assert.ok("UiCombobox" in ReactCore);
  assert.ok("UiStatCard" in ReactCore);
  assert.ok("UiFilterBar" in ReactCore);
  assert.ok("UiDateRangePicker" in ReactCore);
  assert.ok("UiBottomNav" in ReactCore);
  assert.ok("UiChartCard" in ReactCore);
  assert.ok("UiKeyValueEditor" in ReactCore);
  assert.ok("UiBulkActionBar" in ReactCore);
  assert.ok("UiAccordion" in ReactCore);
  assert.ok("UiBreadcrumbs" in ReactCore);
  assert.ok("UiCommand" in ReactCore);
  assert.ok("UiTagsInput" in ReactCore);
  assert.ok("UiFilePicker" in ReactCore);
  assert.ok("UiAsyncState" in ReactCore);
  assert.ok("UiTaskLog" in ReactAi);
  assert.ok("UiAgentShell" in ReactAi);
  assert.ok("UiChatMessage" in ReactAi);
  assert.ok("UiThinkingBlock" in ReactAi);
  assert.ok("UiApprovalCard" in ReactAi);
  assert.ok("UiCitationList" in ReactAi);
  assert.ok("UiCodeBlock" in ReactAi);
  assert.ok("UiSlashCommandMenu" in ReactAi);
  assert.ok("UiAgentPlanBar" in ReactAi);
  assert.ok("UiMessageFeedback" in ReactAi);
  assert.ok("UiBackdrop" in ReactEffects);
  assert.ok("UiLiquidGlassDock" in ReactEffects);
  assert.ok("UiOpticalCommandBar" in ReactEffects);
  assert.ok("UiMagneticVernier" in ReactEffects);
  assert.ok("UiOrbitalMagnifier" in ReactEffects);
  assert.ok("UiLiquidMorphButton" in ReactEffects);
  assert.ok("UiGyroResonator" in ReactEffects);
  assert.ok("UiDitherCanvas" in ReactEffects);
  assert.ok("UiProgressiveBlur" in ReactEffects);
  assert.ok("UiMorphPopover" in ReactEffects);
  assert.ok("UiMorphText" in ReactEffects);
  assert.ok("UiSlotCounter" in ReactEffects);
  assert.ok("UiRotaryDial" in ReactEffects);
  assert.ok("UiTaglineReveal" in ReactEffects);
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
        h(ReactCore.UiSettingsSection, {
          title: "基础配额",
          description: "校验分组容器与数字步进器",
        },
          h(ReactCore.UiNumberInput, {
            label: "席位数",
            defaultValue: 5,
            min: 1,
            max: 20,
            unit: "席",
            error: "配额不足",
          }),
        ),
        h(ReactCore.UiMetadataList, {
          label: "摘要测试",
          items: [
            { id: "zero", label: "零值", value: 0 },
            { id: "empty", label: "空值", value: "" },
          ],
        }),
        h(ReactCore.UiButton, {
          type: "button",
          loading: true,
          block: true,
          holdDuration: 1000,
        }, "执行同步"),
        h(ReactCore.UiTooltip, {
          text: "说明提示",
        }, h("span", null, "锚点")),
        h(ReactCore.UiPopover, {
          label: "设置弹出层",
          trigger: h("button", { type: "button" }, "打开浮层"),
        }),
        h(ReactCore.UiPopconfirm, {
          title: "确认移除？",
          trigger: h("button", { type: "button" }, "移除"),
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
        h(ReactCore.UiCtaBand, {
          eyebrow: "WORKFLOW",
          title: "立即启用规范驱动",
          description: "锁定角色色阶后构建。",
          layout: "split",
          surface: "contrast",
          actions: h(ReactCore.UiButton, { variant: "primary" }, "开始接入"),
        }),
        h(ReactCore.UiSiteFooter, {
          brand: "Craft UI",
          description: "统一设计底座",
          columns: [
            {
              title: "文档",
              links: [{ label: "接入指南", href: "#install" }],
            },
          ],
          legal: [{ label: "MIT", href: "#license" }],
          copyright: "© 2026",
          wordmark: "DESIGN",
          variant: "wordmark",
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
  assert.match(html, /class="ui-settings-section"/);
  assert.match(html, /class="ui-number-input"/);
  assert.match(html, /class="ui-number-unit"/);
  assert.match(html, /class="ui-metadata-list"/);
  assert.match(html, /<dd>0<\/dd>/);
  assert.match(html, /<dd>未提供<\/dd>/);
  assert.match(html, /class="ui-spinner"/);
  assert.match(html, /class="ui-button-hold-bar"/);
  assert.match(html, /data-block="true"/);
  assert.match(html, /<button[^>]*type="button"[^>]*class="ui-button"[^>]*>[\s\S]*?执行同步<\/button>/);
  assert.match(html, /class="ui-cta-band"/);
  assert.match(html, /data-surface="contrast"/);
  assert.match(html, /class="ui-site-footer"/);
  assert.match(html, /class="ui-site-footer-wordmark"/);
  assert.match(html, /aria-label="文档"/);
});

test("React themeAttributes, AI className forwarding and layered CSS exports work cleanly", () => {
  const defaultBtn = renderToStaticMarkup(h(ReactCore.UiButton, null, "默认按钮"));
  assert.match(defaultBtn, /^<button type="button" class="ui-button"[^>]*>默认按钮<\/button>$/);
  const attrs = ReactCore.themeAttributes({
    design: "glass",
    material: "liquid",
    transparency: 88,
    glassVariant: "clear",
    decoration: "gradient",
    buttonFeel: "tactile",
  });
  assert.equal(attrs["data-ui-material"], "liquid");
  assert.equal(attrs["data-ui-glass"], "clear");
  assert.equal(attrs["data-ui-decoration"], "gradient");
  assert.equal(attrs["data-ui-button-feel"], "tactile");
  assert.equal(attrs.style["--ui-glass-tint"], "12%");

  const vermilionAttrs = ReactCore.themeAttributes({
    palette: "vermilion",
    decoration: "paper",
    buttonFeel: "stamp",
  });
  assert.equal(vermilionAttrs["data-ui-palette"], "vermilion");
  assert.equal(vermilionAttrs["data-ui-decoration"], "paper");
  assert.equal(vermilionAttrs["data-ui-button-feel"], "stamp");

  const virtualReact = computeVirtualWindow(10000, 4800, 384, 48, 4);
  const virtualVue = computeVueVirtualWindow(10000, 4800, 384, 48, 4);
  assert.deepEqual(virtualReact, virtualVue);
  assert.equal(virtualReact.start, 96);
  assert.equal(virtualReact.end, 112);
  assert.equal(virtualReact.totalHeight, 480000);
  assert.deepEqual(computeVirtualWindow(0, 100, 384), {
    start: 0,
    end: 0,
    topPadding: 0,
    bottomPadding: 0,
    totalHeight: 0,
  });

  const virtualTableHtml = renderToStaticMarkup(
    h(ReactCore.UiDataTable, {
      caption: "虚拟节点表",
      rowKey: "id",
      stickyHeader: true,
      virtual: true,
      maxHeight: 320,
      rows: Array.from({ length: 40 }, (_, idx) => ({ id: idx + 1, name: `node-${idx + 1}` })),
      columns: [
        { key: "id", label: "ID", pinned: "left", width: 80 },
        { key: "name", label: "节点名", pinned: "right" },
      ],
    }),
  );
  assert.match(virtualTableHtml, /data-sticky-header="true"/);
  assert.match(virtualTableHtml, /data-pinned="left"/);
  assert.match(virtualTableHtml, /data-pinned="right"/);
  assert.match(virtualTableHtml, /class="ui-table-spacer"/);

  const agentHtml = renderToStaticMarkup(
    h(
      ReactAi.UiAgentShell,
      { title: "流式助手", autoFollow: true },
      h("p", null, "streaming message"),
    ),
  );
  assert.match(agentHtml, /class="ui-agent-stream-wrap"/);

  const distFiles = [];
  const collectDist = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = `${dir}/${entry.name}`;
      if (entry.isDirectory()) collectDist(full);
      else if (entry.name.endsWith(".js")) distFiles.push({ name: entry.name, path: full });
    }
  };
  collectDist(new URL("../packages/react/dist", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
  const pureNonClient = new Set([
    "index.js",
    "core.js",
    "ai-entry.js",
    "effects-entry.js",
    "table-model.js",
  ]);
  for (const file of distFiles) {
    if (pureNonClient.has(file.name)) continue;
    const head = readFileSync(file.path, "utf8").trimStart();
    assert.ok(
      head.startsWith('"use client";') || head.startsWith("'use client';"),
      `Expected ${file.name} to keep "use client" directive at top`,
    );
  }

  const aiHtml = renderToStaticMarkup(
    h(
      "div",
      null,
      h(ReactAi.UiAiComposer, {
        value: "",
        onValueChange: () => {},
        onSubmit: () => {},
        className: "host-composer",
      }),
      h(ReactAi.UiAiSuggestion, {
        before: "a",
        after: "b",
        onApply: () => {},
        onDismiss: () => {},
        className: "host-suggestion",
      }),
      h(ReactAi.UiToolActivity, {
        title: "检查",
        status: "running",
        className: "host-activity",
      }),
    ),
  );
  assert.match(aiHtml, /class="ui-ai-composer host-composer"/);
  assert.match(aiHtml, /class="ui-ai-suggestion host-suggestion"/);
  assert.match(aiHtml, /class="ui-tool-activity host-activity"/);

  const v1Html = renderToStaticMarkup(
    h(
      ReactCore.UiToastProvider,
      null,
      h(
        ReactCore.UiSurface,
        { material: "glass", decoration: "gradient", glassVariant: "clear" },
        h(ReactCore.UiAvatar, { name: "王二", size: "md" }),
        h(ReactCore.UiAvatar, { name: "OHLAO", fallback: "OHLAO", size: "lg" }),
        h(ReactCore.UiSeparator),
        h(ReactCore.UiCopyButton, { text: "v1.0.0" }),
        h(ReactCore.UiSkeleton, { lines: 2 }),
        h(ReactCore.UiProgress, { value: 64, label: "同步进度" }),
        h(ReactCore.UiStatCard, { label: "工作区", value: "12", delta: "+2", deltaTone: "success" }),
        h(ReactCore.UiFilterBar, { search: "ops" }),
        h(ReactCore.UiDateRangePicker, { label: "日期范围", start: "2026-12-01", end: "2026-12-02" }),
        h(ReactCore.UiBottomNav, {
          variant: "indicator",
          items: [
            { id: "home", label: "首页" },
            { id: "agent", label: "助手", badge: "2" },
          ],
        }),
        h(
          ReactAi.UiAgentShell,
          { mode: "embedded", title: "二呆助手", status: "thinking" },
          h(
            ReactAi.UiChatMessage,
            {
              role: "assistant",
              author: "二呆",
              thinking: h(ReactAi.UiThinkingBlock, {
                title: "检索文档",
                durationLabel: "0.8s",
                steps: ["读取配置"],
                defaultOpen: true,
              }),
              citations: h(ReactAi.UiCitationList, {
                items: [{ id: "1", title: "AGENTS.md", source: "本地规则" }],
              }),
            },
            "已完成分析",
          ),
          h(ReactAi.UiApprovalCard, {
            title: "同步供应商包",
            risk: "medium",
            status: "pending",
            details: [{ label: "目标", value: "vendor/" }],
          }),
        ),
      ),
    ),
  );
  assert.match(v1Html, /data-material="glass"/);
  assert.match(v1Html, /data-decoration="gradient"/);
  assert.match(v1Html, /data-ui-glass="clear"/);
  assert.match(v1Html, /data-dense="true"[^>]*>OHLAO</);
  assert.match(v1Html, /class="ui-stat-card"/);
  assert.match(v1Html, /class="ui-filter-bar"/);
  assert.match(v1Html, /class="ui-date-range"/);
  assert.match(v1Html, /class="ui-bottom-nav"/);
  assert.match(v1Html, /class="ui-agent-shell"/);
  assert.match(v1Html, /class="ui-chat-message"/);
  assert.match(v1Html, /class="ui-thinking-block"/);
  assert.match(v1Html, /class="ui-approval-card"/);
  assert.match(v1Html, /class="ui-citation-list"/);

  const v11Html = renderToStaticMarkup(
    h(
      "div",
      null,
      h(ReactCore.UiEmptyState, {
        title: "无数据",
        description: "提示",
        illustration: "agent",
      }),
      h(ReactCore.UiChartCard, {
        title: "请求趋势",
        legend: [{ label: "总计", color: "#2563eb" }],
      }),
      h(ReactCore.UiKeyValueEditor, {
        defaultValue: [{ key: "ENV", value: "prod" }],
      }),
      h(ReactCore.UiBulkActionBar, { selectedCount: 2 }),
      h(ReactCore.UiAccordion, {
        items: [{ value: "a", title: "条目", description: "描述" }],
        defaultValue: ["a"],
      }),
      h(ReactCore.UiBreadcrumbs, {
        items: [{ label: "首页", href: "#" }, { label: "当前" }],
      }),
      h(ReactCore.UiCommand, {
        open: false,
        items: [{ id: "go", label: "前往" }],
      }),
      h(ReactCore.UiTagsInput, {
        label: "标签",
        defaultValue: ["react"],
      }),
      h(ReactCore.UiFilePicker, { label: "附件" }),
      h(ReactCore.UiAsyncState, {
        status: "refreshing",
        label: "加载状态",
        retainContent: true,
      }, h("span", null, "旧数据")),
      h(ReactAi.UiCodeBlock, {
        language: "ts",
        code: "const ok = true;",
      }),
      h(ReactAi.UiSlashCommandMenu, {
        open: true,
        items: [{ id: "audit", trigger: "/audit", label: "审计" }],
      }),
      h(ReactAi.UiAgentPlanBar, {
        steps: [{ id: "1", label: "扫描", status: "done" }],
      }),
      h(ReactAi.UiMessageFeedback, {
        followUps: ["继续检查"],
      }),
    ),
  );
  assert.match(v11Html, /class="ui-empty-illustration"/);
  assert.match(v11Html, /class="ui-chart-card"/);
  assert.match(v11Html, /class="ui-kv-editor"/);
  assert.match(v11Html, /class="ui-bulk-bar"/);
  assert.match(v11Html, /class="ui-accordion"/);
  assert.match(v11Html, /class="ui-breadcrumbs"/);
  assert.match(v11Html, /class="ui-tags"/);
  assert.match(v11Html, /class="ui-file-drop"/);
  assert.match(v11Html, /class="ui-async-state"/);
  assert.match(v11Html, /class="ui-code-block"/);
  assert.match(v11Html, /class="ui-slash-menu"/);
  assert.match(v11Html, /class="ui-agent-plan"/);
  assert.match(v11Html, /class="ui-msg-feedback"/);

  const b1Html = renderToStaticMarkup(
    h(
      ReactCore.UiTheme,
      { skin: "workspace", design: "geist" },
      h(
        "div",
        null,
        h(ReactCore.UiTreeView, {
          nodes: [{ id: "root", label: "工作区", children: [{ id: "sub", label: "子目录" }] }],
        }),
        h(ReactCore.UiKanbanBoard, {
          columns: [{ id: "todo", title: "待处理", cards: [{ id: "c1", title: "构建包" }] }],
        }),
        h(ReactCore.UiModelSelector, {
          models: [{ id: "gpt-4o", name: "GPT-4o", provider: "Gateway" }],
        }),
        h(ReactCore.UiSecretField, {
          label: "API Key",
          secret: "sk-demo-****-9f2a",
        }),
        h(ReactCore.UiUptimeCard, {
          service: "Gateway Edge",
          uptimePercent: "99.98",
          slices: [{ date: "2026-12-03", status: "up" }],
        }),
        h(ReactAi.UiContextMeter, { used: 24000, limit: 128000 }),
        h(ReactAi.UiAgentQueue, {
          items: [{ id: "q1", agent: "Planner", task: "校验配置", status: "running" }],
        }),
      ),
    ),
  );
  assert.match(b1Html, /class="ui-tree"/);
  assert.match(b1Html, /class="ui-kanban"/);
  assert.match(b1Html, /class="ui-model-selector"/);
  assert.match(b1Html, /class="ui-secret-field"/);
  assert.match(b1Html, /class="ui-uptime-card"/);
  assert.match(b1Html, /class="ui-context-meter"/);
  assert.match(b1Html, /class="ui-agent-queue"/);

  const b2Html = renderToStaticMarkup(
    h(
      ReactCore.UiTheme,
      { skin: "workspace", design: "carbon" },
      h(
        "div",
        null,
        h(ReactCore.UiEntityBanner, { title: "数据节点 Cluster-A", status: "运行中", tone: "success" }),
        h(ReactCore.UiTelemetryTile, { label: "吞吐速率", value: "1,420", unit: "req/s" }),
        h(ReactCore.UiPermissionMatrix, {
          roles: ["Admin", "Viewer"],
          rows: [{ resource: "models", label: "模型管理", permissions: { Admin: true, Viewer: false } }],
        }),
        h(ReactCore.UiTwoFactorSetup, { setupKey: "DEMO-2FA-SETUP-KEY", recoveryCodes: ["1111-2222"] }),
        h(ReactAi.UiEvalScoreCard, { suiteName: "回归评测集", score: 94, passedCount: 47, totalCount: 50 }),
        h(ReactAi.UiWorkflowNodeCard, { id: "n1", title: "意图路由", nodeType: "Router", status: "done" }),
      ),
    ),
  );
  assert.match(b2Html, /class="ui-entity-banner"/);
  assert.match(b2Html, /class="ui-telemetry-tile"/);
  assert.match(b2Html, /class="ui-perm-matrix"/);
  assert.match(b2Html, /class="ui-two-factor"/);
  assert.match(b2Html, /class="ui-eval-card"/);
  assert.match(b2Html, /class="ui-workflow-node"/);

  const b3Html = renderToStaticMarkup(
    h(
      ReactCore.UiTheme,
      { skin: "console", design: "astryx" },
      h(
        "div",
        null,
        h(ReactCore.UiReconcileDiff, { title: "月度结算", ledgerTotal: 1000, statementTotal: 1000 }),
        h(ReactCore.UiInvoiceSummary, { invoiceNo: "INV-2026-01", period: "2026-12", total: "¥ 240.00" }),
        h(ReactCore.UiLogStreamPanel, { lines: [{ id: "1", time: "04:15", level: "info", message: "Stream ready" }] }),
        h(ReactCore.UiMetricSparkCard, { label: "QPS", value: 420, points: [380, 410, 420] }),
        h(ReactCore.UiRangeSlider, { label: "并发限制", min: 0, max: 100, defaultStart: 10, defaultEnd: 80 }),
        h(ReactCore.UiJsonEditorField, { defaultValue: '{"ok":true}' }),
      ),
    ),
  );
  assert.match(b3Html, /class="ui-reconcile-diff"/);
  assert.match(b3Html, /class="ui-invoice-summary"/);
  assert.match(b3Html, /class="ui-log-stream"/);
  assert.match(b3Html, /class="ui-spark-card"/);
  assert.match(b3Html, /class="[^"]*\bui-range-slider\b/);
  assert.match(b3Html, /class="ui-json-editor"/);

  const b4Html = renderToStaticMarkup(
    h(
      ReactCore.UiTheme,
      { skin: "warm", design: "atelier" },
      h(
        "div",
        null,
        h(ReactCore.UiMediaGalleryGrid, {
          items: [{ id: "m1", title: "Banner", kind: "image" }],
        }),
        h(ReactCore.UiVerificationCodeCard, { service: "Auth", code: "482910" }),
        h(ReactCore.UiBentoGrid, {
          tiles: [{ id: "t1", title: "Grid", summary: "Responsive bento grid" }],
        }),
        h(ReactCore.UiErrorPage, { code: 404, title: "未找到", description: "返回首页" }),
        h(ReactAi.UiToolSchemaPreview, {
          toolName: "run_query",
          parameters: [{ name: "sql", type: "string", required: true }],
        }),
        h(ReactAi.UiVoiceWaveBar, { active: true }),
      ),
    ),
  );
  assert.match(b4Html, /class="ui-media-gallery"/);
  assert.match(b4Html, /class="ui-verify-code-card"/);
  assert.match(b4Html, /class="ui-bento-grid"/);
  assert.match(b4Html, /class="ui-error-page"/);
  assert.match(b4Html, /class="ui-tool-schema"/);
  assert.match(b4Html, /class="ui-voice-wave"/);

  const auditHtml = renderToStaticMarkup(
    h(
      ReactCore.UiTheme,
      { skin: "console", design: "base" },
      h(
        "div",
        null,
        h(ReactCore.UiRatingInput, { defaultValue: 3 }),
        h(ReactCore.UiPropertySheet, {
          fields: [{ key: "mode", label: "模式", value: "auto", type: "select", options: [{ value: "auto", label: "自动" }] }],
        }),
        h(ReactCore.UiScheduleTimeline, {
          startHour: 8,
          endHour: 20,
          lanes: [{ id: "l1", label: "通道1" }],
          items: [{ id: "e1", laneId: "l1", title: "末班", startHour: 19.9, endHour: 20 }],
        }),
      ),
    ),
  );
  assert.match(auditHtml, /role="radio"/);
  assert.doesNotMatch(auditHtml, /id="prop-mode"/);
  assert.match(auditHtml, /class="ui-select"/);
  assert.match(auditHtml, /left:\s*96%;\s*width:\s*4%/);

  const navbarHtml = renderToStaticMarkup(
    h(
      ReactCore.UiTheme,
      { skin: "console", design: "geist" },
      h(
        "div",
        null,
        h(ReactCore.UiPageHeader, {
          title: "控制台概览",
          eyebrow: "CONSOLE",
          description: "全局节点与实时配额状态",
          sticky: true,
          frosted: true,
          collapsible: true,
          collapseProgress: 1,
          windowDrag: true,
          tintColor: "#175969",
          actions: h(ReactCore.UiExpandableSearch, { defaultOpen: true, defaultValue: "sub2api" }),
        }),
        h(ReactCore.UiPageHeader, {
          title: "浅色取色",
          tintColor: "#eef4fb",
        }),
        h(ReactCore.UiTabs, {
          label: "导航",
          items: [
            { value: "a", label: "总览" },
            { value: "b", label: "明细" },
          ],
        }),
        h(ReactCore.UiTabs, {
          label: "文件夹页签",
          variant: "folder",
          items: [
            { value: "home", label: "首页", content: "首页内容" },
            { value: "design", label: "设计稿", content: "设计稿内容" },
          ],
        }),
        h(ReactCore.UiFocusCards, {
          items: [
            { id: "c1", title: "主卡", summary: "重点入口" },
            { id: "c2", title: "次卡 A", summary: "辅助" },
            { id: "c3", title: "次卡 B", summary: "辅助" },
          ],
        }),
      ),
    ),
  );
  assert.match(navbarHtml, /data-sticky="true"/);
  assert.match(navbarHtml, /data-frosted="true"/);
  assert.match(navbarHtml, /data-collapsed="true"/);
  assert.match(navbarHtml, /data-contrast="dark"/);
  assert.match(navbarHtml, /data-contrast="light"/);
  assert.match(navbarHtml, /ui-window-drag/);
  assert.match(navbarHtml, /class="ui-expandable-search"/);
  assert.match(navbarHtml, /class="ui-tabs-list ui-scroll-x"/);
  assert.match(navbarHtml, /class="ui-tabs-indicator"/);
  assert.match(navbarHtml, /data-variant="folder"/);
  assert.match(navbarHtml, /class="ui-tab-folder-active"/);
  assert.match(navbarHtml, /class="ui-tab-folder-flank" data-side="left"/);
  assert.match(navbarHtml, /class="ui-tab-folder-flank" data-side="right"/);
  assert.match(navbarHtml, /class="ui-focus-cards"/);
  assert.match(navbarHtml, /data-primary="true"/);

  assert.equal(typeof Effects.trackDualSpringIndicator, "function");
  assert.equal(typeof Effects.trackFolderTabsIndicator, "function");
  assert.equal(typeof Effects.observeScrollCollapse, "function");
  assert.equal(typeof Effects.observeSmartHeader, "function");
  assert.equal(typeof Effects.enableAutoHideScrollbars, "function");
  assert.equal(typeof Effects.withThemeTransition, "function");
  const darkTint = Effects.resolveHeaderContrast("#175969");
  assert.equal(darkTint?.tone, "dark");
  assert.equal(darkTint?.foreground, "#ffffff");
  const lightTint = Effects.resolveHeaderContrast("#eef4fb");
  assert.equal(lightTint?.tone, "light");
  assert.equal(lightTint?.foreground, "#0f172a");

  for (const [pkgFile, files] of [
    ["packages/styles/package.json", ["tokens.css", "layered.css"]],
    ["packages/ui/package.json", ["tokens.css", "layered.css"]],
    ["packages/react/package.json", ["tokens.css", "layered.css"]],
  ]) {
    const pkg = JSON.parse(readFileSync(new URL(`../${pkgFile}`, import.meta.url), "utf8"));
    for (const file of files) {
      assert.ok(`./${file}` in pkg.exports, `${pkgFile} missing ./${file} export`);
      const target = pkg.exports[`./${file}`].replace(/^\.\//, "");
      assert.ok(existsSync(new URL(`../${pkgFile.replace(/\/package\.json$/, "")}/${target}`, import.meta.url)));
    }
  }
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

test("React UiAppearancePicker SSR renders single-screen curated themes, swatch row and segmented controls", async () => {
  const html = renderToStaticMarkup(
    h(ReactCore.UiAppearancePicker, {
      inline: true,
      mode: "dark",
      design: "glass",
      palette: "black-gold",
      fontSize: 17,
      onReset: () => {},
      bundles: [
        {
          id: "liquid-black-gold",
          label: "黑金流光 · 液态玻璃",
          design: "glass",
          palette: "black-gold",
          mode: "dark",
          swatches: ["#0B0A08", "#E2BE68"],
        },
      ],
    }),
  );
  assert.match(html, /data-slot="appearance-picker"/);
  assert.match(html, /ui-ap-mini-win/);
  assert.match(html, /黑金流光/);
  assert.doesNotMatch(html, /ui-ap-swatch-row/); // accent layer deleted by default: theme pack is sole entry
  assert.match(html, /ui-ap-seg-group/);
  assert.match(html, /17px/);
  assert.doesNotMatch(html, /role="tablist"/);
  assert.match(html, /data-cols="2"/);
  assert.match(html, /恢复默认/);

  const hiddenResetHtml = renderToStaticMarkup(
    h(ReactCore.UiAppearancePicker, {
      inline: true,
      hideMode: true,
      showReset: false,
      onReset: () => {},
      fontSize: Number.NaN,
      minFontSize: 19,
      maxFontSize: 13,
    }),
  );
  assert.doesNotMatch(hiddenResetHtml, /恢复默认/);
  assert.doesNotMatch(hiddenResetHtml, /ui-ap-mode-icons/);
  assert.match(hiddenResetHtml, /15px/);

  const reactApMod = await import("../packages/react/dist/shell/appearance-picker.js");
  const tokenApMod = await import("@ai-design-system/tokens/appearance-presets");
  assert.equal(reactApMod.DEFAULT_BUNDLES, tokenApMod.DEFAULT_BUNDLES);
  assert.equal(reactApMod.ALL_BUNDLES, tokenApMod.ALL_BUNDLES);
  assert.equal(reactApMod.DEFAULT_FONT_STOPS, tokenApMod.DEFAULT_FONT_STOPS);
  assert.equal(reactApMod.DEFAULT_DESIGNS, tokenApMod.DEFAULT_DESIGNS);
  assert.equal(reactApMod.DEFAULT_PALETTES, tokenApMod.DEFAULT_PALETTES);
  assert.equal(reactApMod.DEFAULT_FONTS, tokenApMod.DEFAULT_FONTS);
  assert.equal(reactApMod.DEFAULT_SIDEBAR_VARIANTS, tokenApMod.DEFAULT_SIDEBAR_VARIANTS);
  assert.equal(reactApMod.DEFAULT_AMBIENT_MODES, tokenApMod.DEFAULT_AMBIENT_MODES);

  const shellControlsHtml = renderToStaticMarkup(
    h(
      ReactCore.UiAppShell,
      {
        sidebarVariant: "fluid-ribbon",
        ambient: "soft",
        sidebar: h(ReactCore.UiSidebarNav, {
          variant: "fluid-ribbon",
          activeId: "home",
          items: [{ id: "home", label: "首页" }],
        }),
      },
      h(ReactCore.UiAppearancePicker, {
        inline: true,
        showSidebarControls: true,
        showAmbientControl: true,
        sidebarVariant: "fluid-ribbon",
        ambientBreath: "soft",
      }),
    ),
  );
  assert.match(shellControlsHtml, /data-ui-sidebar="fluid-ribbon"/);
  assert.match(shellControlsHtml, /data-ui-ambient="soft"/);
  assert.match(shellControlsHtml, /ui-ambient-field/);
  assert.match(shellControlsHtml, /ui-ambient-veil--1/);
  assert.doesNotMatch(shellControlsHtml, /ui-ambient-veil--2/);
  assert.match(shellControlsHtml, /data-variant="fluid-ribbon"/);
  assert.match(shellControlsHtml, /ui-ap-sidebar-seg/);
  assert.match(shellControlsHtml, /导航栏形态/);
  assert.match(shellControlsHtml, /呼吸光场/);

  const liquidPickerHtml = renderToStaticMarkup(
    h(ReactCore.UiAppearancePicker, {
      inline: true,
      design: "ios",
      pack: "liquid",
      glassVariant: "regular",
      transparency: 64,
    }),
  );
  assert.match(liquidPickerHtml, /ui-ap-glass-strip/);
  assert.match(liquidPickerHtml, /液态玻璃调节/);
  assert.match(liquidPickerHtml, /柔霜/);
  assert.match(liquidPickerHtml, /冰川/);
  assert.match(liquidPickerHtml, /36%/);

  const nonLiquidPickerHtml = renderToStaticMarkup(
    h(ReactCore.UiAppearancePicker, {
      inline: true,
      design: "astryx",
      pack: "paper",
    }),
  );
  assert.doesNotMatch(nonLiquidPickerHtml, /ui-ap-glass-strip/);

  const glowHtml = renderToStaticMarkup(
    h(
      ReactEffects.UiGlowBorder,
      {
        intensity: "vivid",
        trigger: "hover",
        frame: "flush",
        dual: true,
        duration: 8,
      },
      h("div", null, "Glow Target"),
    ),
  );
  assert.match(glowHtml, /data-intensity="vivid"/);
  assert.match(glowHtml, /data-trigger="hover"/);
  assert.match(glowHtml, /data-frame="flush"/);
  assert.match(glowHtml, /data-dual="true"/);

  const badgeCraftHtml = renderToStaticMarkup(
    h(
      "div",
      null,
      h(ReactCore.UiBadge, { variant: "dot", tone: "warning" }, "预警"),
      h(ReactCore.UiBadge, { tone: "warning", prefix: "预警" }, "老客户端失效 Key 重试"),
      h(ReactCore.UiBadge, { variant: "quiet", mono: true }, "/v1/chat/completions"),
    ),
  );
  assert.match(badgeCraftHtml, /data-variant="dot"/);
  assert.match(badgeCraftHtml, /ui-badge-dot/);
  assert.match(badgeCraftHtml, /data-variant="compound"/);
  assert.match(badgeCraftHtml, /ui-badge-prefix/);
  assert.match(badgeCraftHtml, /ui-badge-body/);
  assert.match(badgeCraftHtml, /data-variant="quiet"/);
  assert.match(badgeCraftHtml, /data-mono="true"/);
});

test("React optical & zero-GC components SSR render semantic stages safely", () => {
  const html = renderToStaticMarkup(
    h(
      "div",
      null,
      h(ReactEffects.UiLiquidGlassDock, { label: "液态玻璃悬浮 Dock" }),
      h(ReactEffects.UiOpticalCommandBar, { label: "光学扫光命令栏" }),
      h(ReactEffects.UiMagneticVernier, { valueMm: 35, label: "精密磁吸游标尺" }),
      h(ReactEffects.UiOrbitalMagnifier, { title: "Optics", label: "轨道光学放大镜" }),
      h(ReactEffects.UiLiquidMorphButton, { phase: "syncing", label: "液态玻璃变形胶囊按钮" }),
      h(ReactEffects.UiGyroResonator, { label: "3D 陀螺光学谐振仪" }),
    ),
  );
  assert.match(html, /ui-liquid-glass-dock/);
  assert.match(html, /ui-optical-command-bar/);
  assert.match(html, /ui-magnetic-vernier/);
  assert.match(html, /aria-valuenow="35"/);
  assert.match(html, /ui-orbital-magnifier/);
  assert.match(html, /ui-liquid-morph-button/);
  assert.match(html, /role="button"/);
  assert.match(html, /ui-gyro-resonator/);
});

test("React craft batch-2 shader & tactile primitives SSR render semantic markup and ARIA attributes", () => {
  const html = renderToStaticMarkup(
    h(
      "div",
      null,
      h(ReactEffects.UiDitherCanvas, {
        mode: "halftone",
        color: "#38bdf8",
        label: "半色调光影画布",
      }),
      h(
        ReactEffects.UiProgressiveBlur,
        { direction: "bottom", blurPx: 20, height: 80, label: "景深渐进遮罩" },
        h("p", null, "底层滚动内容"),
      ),
      h(
        ReactEffects.UiMorphPopover,
        { triggerLabel: "快捷筛选", defaultOpen: true, label: "筛选操作面板" },
        h("div", null, "同心圆角内嵌内容"),
      ),
      h(ReactEffects.UiSlotCounter, {
        value: 128450.5,
        decimals: 1,
        prefix: "$",
        label: "月度营收",
      }),
      h(ReactEffects.UiRotaryDial, {
        value: 72,
        min: 0,
        max: 100,
        unit: "dB",
        label: "增益阻尼旋钮",
      }),
      h(ReactEffects.UiTaglineReveal, {
        text: "为精密光学与直觉交互而造",
        progress: 0.5,
      }),
      h(ReactEffects.UiPullCordSwitch, {
        checked: true,
        label: "夜间拉绳",
      }),
      h(ReactEffects.UiElasticSlider, {
        value: 42,
        unit: "%",
        label: "阻尼强度",
      }),
      h(ReactEffects.UiWaveLoader, {
        variant: "heartbeat",
        showPauseToggle: true,
        label: "心电采样",
      }),
    ),
  );

  assert.match(html, /ui-dither-canvas/);
  assert.match(html, /data-mode="halftone"/);
  assert.match(html, /ui-progressive-blur/);
  assert.match(html, /ui-progressive-blur-layer/);
  assert.match(html, /ui-morph-popover/);
  assert.match(html, /aria-expanded="true"/);
  assert.match(html, /role="dialog"/);
  assert.match(html, /ui-slot-counter/);
  assert.match(html, /月度营收: \$128,450\.5/);
  assert.match(html, /ui-rotary-dial/);
  assert.match(html, /role="slider"/);
  assert.match(html, /aria-valuenow="72"/);
  assert.match(html, /72dB/);
  assert.match(html, /ui-tagline-reveal/);
  assert.match(html, /ui-tagline-word/);
  assert.match(html, /ui-pull-cord/);
  assert.match(html, /role="switch"/);
  assert.match(html, /ui-elastic-slider/);
  assert.match(html, /42%/);
  assert.match(html, /ui-wave-loader/);
  assert.match(html, /data-variant="heartbeat"/);
});

test("React i18n theme propagation, RTL dir, and multi-voice/canvas/lifecycle SSR render cleanly", () => {
  const voices = [
    { id: "v-zh", name: "晨露", locale: "zh-CN", style: "温柔" },
    { id: "v-en", name: "Nova", locale: "en-US", style: "Crisp" },
  ];

  const enHtml = renderToStaticMarkup(
    h(
      ReactCore.UiTheme,
      { theme: { skin: "workspace", mode: "light", density: "comfortable", palette: "mineral", locale: "en-US" } },
      h(ReactCore.UiLocaleSwitcher, { variant: "segmented" }),
      h(ReactAi.UiPresenceOrb, { state: "listening", level: 0.7 }),
      h(ReactAi.UiVoicePicker, { voices, value: "v-en", previewingId: "v-en" }),
      h(ReactAi.UiVoiceCallBar, { state: "speaking", voiceName: "Nova", durationLabel: "01:12", muted: true, rate: 1.25 }),
      h(ReactCore.UiCanvasToolbar, { zoom: 125, mode: "pan" }),
      h(ReactCore.UiTaskLifecycleBadge, { status: "manual", nextAction: "Approve", evidence: "job-42" }),
    ),
  );
  assert.match(enHtml, /data-ui-palette="mineral"/);
  assert.match(enHtml, /lang="en-US"/);
  assert.match(enHtml, /dir="ltr"/);
  assert.match(enHtml, /Listening/);
  assert.match(enHtml, /Voice and language selector/);
  assert.match(enHtml, /Stop/);
  assert.match(enHtml, /Unmute mic/);
  assert.match(enHtml, /1\.25x/);
  assert.match(enHtml, /125%/);
  assert.match(enHtml, /Manual review/);
  assert.match(enHtml, /job-42/);
  assert.match(enHtml, /Approve/);

  const arHtml = renderToStaticMarkup(
    h(
      ReactCore.UiTheme,
      { theme: { skin: "console", mode: "dark", density: "compact", locale: "ar-SA" } },
      h(ReactAi.UiPresenceOrb, { state: "thinking" }),
      h(ReactCore.UiTaskLifecycleBadge, { status: "unknown" }),
    ),
  );
  assert.match(arHtml, /lang="ar-SA"/);
  assert.match(arHtml, /dir="rtl"/);
  assert.match(arHtml, /يفكر/);
  assert.match(arHtml, /حالة غير معروفة/);

  const liquidHtml = renderToStaticMarkup(
    h(
      ReactCore.UiTheme,
      { theme: { skin: "workspace", mode: "light", design: "glass", material: "liquid" } },
      h(ReactCore.UiSurface, { interactive: true }, "Liquid Surface"),
    ),
  );
  assert.match(liquidHtml, /data-material="liquid"/);
  assert.match(liquidHtml, /data-interactive="true"/);
  assert.match(liquidHtml, /class="ui-lens"/);
  assert.match(liquidHtml, /class="ui-surface-content"/);

  const absorbedHtml = renderToStaticMarkup(
    h(
      ReactCore.UiTheme,
      { theme: { skin: "console", mode: "light", density: "comfortable", design: "nexus", palette: "nexus" } },
      h(ReactCore.UiQrCode, { value: "https://ohlao.dev/qr", caption: "Offline QR" }),
      h(ReactCore.UiSparkAreaChart, { title: "QPS", data: [12, 24, 18, 36], unit: " req/s" }),
      h(ReactCore.UiArcGauge, { value: 14, min: -25, max: 25, safeRange: [-10, 18], label: "Pressure", unit: " Pa" }),
      h(ReactCore.UiHeartbeatMatrix, {
        title: "Nodes",
        items: [{ id: "sg", label: "SG-1", status: "ok", latencyMs: 32 }],
      }),
      h(ReactCore.UiDualCompare, { beforeLabel: "A", afterLabel: "B" }),
      h(ReactCore.UiUptimeCard, {
        service: "Edge",
        uptimePercent: 99.9,
        variant: "stepped",
        slices: [{ date: "12-07", status: "up" }],
      }),
      h(ReactEffects.UiSlideToConfirm, { label: "Slide" }),
      h(ReactEffects.UiLiquidActionButton, null, "Deploy"),
      h(ReactEffects.UiDynamicIsland, { status: "progress", title: "Sync", progress: 80 }),
      h(ReactEffects.UiPaymentSeal, { status: "sealed", amount: "99.00", referenceId: "PAY-1" }),
      h(ReactEffects.UiMagneticField, null, h("span", null, "Magnet")),
      h(ReactEffects.UiActionFeedbackButton, { state: "success", variant: "send" }),
      h(ReactEffects.UiBookmarkToggle, { label: "Save", count: 10 }),
      h(ReactEffects.UiNotificationBell, { count: 4 }),
      h(ReactEffects.UiAnimatedChecklist, {
        title: "Checks",
        defaultItems: [{ id: "1", label: "Check A", done: true }],
      }),
      h(ReactEffects.UiPaginationDots, { total: 4, defaultActive: 1 }),
      h(ReactEffects.UiRippleSurface, { bouncy: true }, "Touch"),
    ),
  );
  assert.match(absorbedHtml, /Offline QR/);
  assert.match(absorbedHtml, /ui-spark-area-card/);
  assert.match(absorbedHtml, /ui-arc-gauge/);
  assert.match(absorbedHtml, /SG-1/);
  assert.match(absorbedHtml, /ui-dual-compare/);
  assert.match(absorbedHtml, /data-variant="stepped"/);
  assert.match(absorbedHtml, /ui-slide-confirm/);
  assert.match(absorbedHtml, /ui-liquid-btn/);
  assert.match(absorbedHtml, /ui-dynamic-island/);
  assert.match(absorbedHtml, /PAY-1/);
  assert.match(absorbedHtml, /ui-magnetic-field/);
  assert.match(absorbedHtml, /ui-action-feedback/);
  assert.match(absorbedHtml, /ui-bookmark-toggle/);
  assert.match(absorbedHtml, /ui-notify-bell/);
  assert.match(absorbedHtml, /ui-checklist/);
  assert.match(absorbedHtml, /ui-pagination-dots/);
  assert.match(absorbedHtml, /ui-ripple-surface/);

  const ghostHtml = renderToStaticMarkup(
    h(ReactAi.UiGhostInput, {
      label: "幽灵补全",
      value: "请帮我",
      suggestions: ["请帮我生成检查清单"],
    }),
  );
  assert.match(ghostHtml, /ui-ghost-input-wrap/);
  assert.match(ghostHtml, /生成检查清单/);
  assert.match(ghostHtml, /接纳/);
});

test("v1.24 9-standards primitives: undo normalization, 0-CLS async stage, concise defaults & roving tabindex", () => {
  let undone = 0;
  const fromUndoFn = resolveToastAction({
    title: "已归档",
    undo: () => {
      undone += 1;
    },
  });
  assert.equal(fromUndoFn?.label, "撤销");
  fromUndoFn?.onClick();
  assert.equal(undone, 1);

  const fromOnUndo = resolveToastAction({
    title: "已重置",
    undoLabel: "撤回",
    onUndo: () => {
      undone += 10;
    },
  });
  assert.equal(fromOnUndo?.label, "撤回");
  assert.match(fromOnUndo?.shortcut ?? "", /^(⌘Z|Ctrl\+Z)$/);
  fromOnUndo?.onClick();
  assert.equal(undone, 11);

  const parityV145Html = renderToStaticMarkup(
    h(
      ReactCore.UiTheme,
      { theme: "liquid", forceGlass: true },
      h(ReactEffects.UiSpotlight, { label: "光晕区" }, "内容"),
      h(ReactEffects.UiTransition, { show: true, preset: "fade" }, "过渡内容"),
      h(ReactEffects.UiMotionSurface, { effect: "tilt" }, "倾斜面"),
      h(
        ReactCore.UiLayout,
        {
          pattern: "sidebar",
          label: "工作台",
          header: "顶栏",
          navigation: "导航",
          aside: "侧栏",
          footer: "页脚",
        },
        "主体",
      ),
      h(ReactCore.UiResizable, {
        label: "分栏",
        defaultSize: 40,
        first: "左",
        second: "右",
      }),
      h(ReactCore.UiBadge, {
        tone: "danger",
        variant: "compound",
        emphasis: "body",
        prefix: "#6",
        value: "分组缺失",
      }),
      h(ReactCore.UiTabs, {
        label: "分段",
        variant: "segment",
        size: "sm",
        block: true,
        hidePanels: true,
        items: [{ value: "a", label: "总览", badge: 3 }],
      }),
      h(ReactCore.UiRollingNumber, { value: "$10.00", align: "end" }),
      h(ReactCore.UiBottomNav, {
        scrim: true,
        items: [{ id: "home", label: "首页" }],
      }),
      h(ReactCore.UiCombobox, {
        label: "模型",
        searchable: false,
        value: "a",
        options: [{ value: "a", label: "Model A" }],
      }),
      h(ReactCore.UiSelect, {
        label: "档位",
        portal: true,
        value: "pro",
        options: [{ value: "pro", label: "专业版" }],
      }),
      h(ReactCore.UiAppearancePicker, {
        inline: true,
        decorations: ReactCore.DEFAULT_DECORATIONS,
        decoration: "aurora",
      }),
      h(ReactCore.UiSkeleton, { variant: "page", cards: 4, panels: 2 }),
      h(ReactCore.UiSkeleton, { variant: "table", rows: 3, columns: 4 }),
      h(ReactCore.UiSkeleton, { variant: "block", width: 120, height: 24 }),
    ),
  );
  assert.match(parityV145Html, /class="ui-spotlight"/);
  assert.match(parityV145Html, /class="ui-transition"/);
  assert.match(parityV145Html, /class="ui-motion-surface"/);
  assert.match(parityV145Html, /class="ui-layout"/);
  assert.match(parityV145Html, /class="ui-resizable"/);
  assert.match(parityV145Html, /data-emphasis="body"/);
  assert.match(parityV145Html, /data-size="sm"/);
  assert.match(parityV145Html, /data-block="true"/);
  assert.match(parityV145Html, /class="ui-tab-badge"/);
  assert.match(parityV145Html, /data-align="end"/);
  assert.match(parityV145Html, /class="ui-bottom-nav-scrim"/);
  assert.match(parityV145Html, /ui-combobox-select-trigger/);
  assert.match(parityV145Html, /极光流彩/);
  assert.match(parityV145Html, /class="ui-skel-page"/);
  assert.match(parityV145Html, /ui-skel-table/);
  assert.match(parityV145Html, /ui-skel-block/);

  const edgeHtml = renderToStaticMarkup(
    h(
      "div",
      null,
      h(
        ReactCore.UiEmptyState,
        { illustration: "search", compact: true },
        h(ReactCore.UiButton, { size: "sm" }, "清空"),
      ),
      h(ReactCore.UiAlert, {
        as: "aside",
        compact: true,
        tone: "warning",
        title: "配额接近上限",
      }),
      h(
        ReactCore.UiAsyncState,
        { status: "success", label: "无闪烁态", minHeight: 96 },
        h("div", null, "稳定正文"),
      ),
      h(ReactCore.UiBulkActionBar, { selectedCount: 3 }),
      h(ReactCore.UiFilterBar, {
        activeFilters: [{ id: "f1", label: "状态", value: "活跃" }],
      }),
      h(ReactCore.UiSearchCommandBar, {}),
      h(ReactCore.UiShortcutKey, { keys: ["⌘", "K"], label: "打开命令面板" }),
      h(ReactCore.UiAppearancePicker, {
        inline: true,
        showMoreBundles: true,
      }),
    ),
  );

  assert.match(edgeHtml, /data-compact="true"/);
  assert.match(edgeHtml, /class="ui-empty-actions"/);
  assert.doesNotMatch(edgeHtml, /<div class="ui-empty"[^>]*>[\s\S]*?<p><\/p>/);
  assert.match(edgeHtml, /<aside class="ui-alert" data-tone="warning" data-compact="true">/);
  assert.match(edgeHtml, /class="ui-async-stage"/);
  assert.match(edgeHtml, /--ui-async-min-h:96px/);
  assert.doesNotMatch(edgeHtml, /内容已更新。/);
  assert.match(edgeHtml, /已选 3 项/);
  assert.match(edgeHtml, /placeholder="搜索或输入指令…"/);
  assert.match(edgeHtml, /aria-label="打开命令面板"/);
  assert.doesNotMatch(edgeHtml, /宣纸衬线|曜石鎏金/);
  assert.doesNotMatch(edgeHtml, /ui-ap-more-drawer/); // all packs shown, no more-fold

  const loadingBtnHtml = renderToStaticMarkup(
    h(ReactCore.UiButton, { loading: true }, "保存中"),
  );
  assert.match(loadingBtnHtml, /aria-busy="true"/);
  assert.match(loadingBtnHtml, /aria-disabled="true"/);
  assert.match(loadingBtnHtml, /data-loading="true"/);
  assert.doesNotMatch(loadingBtnHtml, /\sdisabled=""/);

  // Wave-2 React SSR: UiMorphText + UiGenerativeView
  const morphHtml = renderToStaticMarkup(
    h(ReactEffects.UiMorphText, { text: "Quiet Luxury Craft", label: "状态" }),
  );
  assert.match(morphHtml, /ui-morph-text/);
  assert.match(morphHtml, /Quiet Luxury Craft/);

  const genHtml = renderToStaticMarkup(
    h(ReactAi.UiGenerativeView, {
      spec: {
        type: "stat-strip",
        children: [
          {
            type: "stat-card",
            props: { label: "MRR", value: "$128.4k", delta: "+14%", sparkline: [10, 14, 18, 24], variant: "strip" },
          },
          { type: "disallowed-widget", props: {} },
        ],
      },
      showDiagnostics: true,
    }),
  );
  assert.match(genHtml, /ui-generative-view/);
  assert.match(genHtml, /ui-stat-strip/);
  assert.match(genHtml, /\$128\.4k/);
  assert.match(genHtml, /ui-gen-spark-svg/);
  assert.match(genHtml, /ui-gen-diagnostics/);

  // Absorbed studio & workshop SSR: UiCritiqueCard + UiPreviewBanner + UiThemeTokenEditor
  const studioHtml = renderToStaticMarkup(
    h(
      "div",
      null,
      h(ReactAi.UiCritiqueCard, {
        round: 2,
        score: 91,
        targetScore: 85,
        history: [
          { round: 1, score: 74 },
          { round: 2, score: 91 },
        ],
        summary: "主体构图与材质质感已达标",
        issues: ["背景亮度略高"],
        suggestions: ["收紧边缘补光"],
        originalText: "自然光线产品静物",
        tunedText: "柔和棚拍侧光产品静物",
      }),
      h(ReactAi.UiPreviewBanner, {
        active: true,
        subject: "霜降黑金",
        badge: "沙盒试穿",
        primaryLabel: "应用方案",
        secondaryLabel: "导出 JSON",
      }),
      h(ReactAi.UiThemeTokenEditor, {
        defaultValue: {
          canvas: "#0d1016",
          sidebar: "#131722",
          surface: "#181d2b",
          text: "#eef2f8",
          accent: "#d9b65b",
          border: "#2a3142",
        },
      }),
    ),
  );
  assert.match(studioHtml, /ui-critique-card/);
  assert.match(studioHtml, /data-status="passed"/);
  assert.match(studioHtml, /R1:74 \/ R2:91/);
  assert.match(studioHtml, /ui-critique-diff-add/);
  assert.match(studioHtml, /ui-critique-diff-del/);
  assert.match(studioHtml, /ui-preview-banner/);
  assert.match(studioHtml, /霜降黑金/);
  assert.match(studioHtml, /Esc/);
  assert.match(studioHtml, /ui-token-editor/);
  assert.match(studioHtml, /#D9B65B/);
  assert.match(studioHtml, /ui-token-preview/);

  // v1.27 editorial precision data-viz SSR
  const vizHtml = renderToStaticMarkup(
    h(
      "div",
      null,
      h(ReactCore.UiBulletBar, {
        label: "首台准点达标",
        value: 75,
        target: 85,
        max: 100,
        unit: "%",
        targetLabel: "国考 ≥85%",
      }),
      h(ReactCore.UiProportionBar, {
        title: "今日用量分布",
        items: [
          { label: "客户按量扣费", value: 104.4, formattedValue: "$104.40", tone: "ink" },
          { label: "管理员用量", value: 14.23, formattedValue: "$14.23", tone: "accent" },
        ],
      }),
      h(ReactCore.UiMetricBarChart, {
        orientation: "horizontal",
        prefix: "$",
        series: [
          { key: "rev", label: "客户扣费", tone: "ink" },
          { key: "cost", label: "渠道扣款", tone: "amber" },
        ],
        items: [{ label: "主站", values: [66, 48] }],
      }),
      h(ReactCore.UiMetricBarChart, {
        orientation: "vertical",
        items: [
          { label: "0-1s", value: 12 },
          { label: "10s+", value: 702 },
        ],
      }),
      h(ReactCore.UiTrendChart, {
        labels: ["20:25", "20:33", "20:41"],
        referenceLine: { value: 0.35, label: "P95" },
        series: [
          { id: "qps", label: "QPS", data: [0.12, 0.45, 0.3], area: true },
          { id: "tps", label: "TPS", data: [15, 48, 26], yAxis: "right", dashed: true },
        ],
      }),
    ),
  );
  assert.match(vizHtml, /ui-bullet-marker/);
  assert.match(vizHtml, /国考 ≥85%/);
  assert.match(vizHtml, /ui-prop-rail/);
  assert.match(vizHtml, /\$104\.40/);
  assert.match(vizHtml, /ui-mbar-hlist/);
  assert.match(vizHtml, /ui-mbar-vsvg/);
  assert.match(vizHtml, /ui-trend-svg/);
  assert.match(vizHtml, /ui-trend-ref/);
});

test("React UiStatCard enforces 10th Iron Law L1-L4 slots, unit subordination, and 3-state numerical honesty", () => {
  const readyHtml = renderToStaticMarkup(
    h(ReactCore.UiStatCard, {
      label: "可用余额",
      prefix: "$",
      value: "41,366.60",
      baseline: "较昨日",
      delta: "+12.4%",
      deltaTone: "success",
      subMetrics: [{ label: "缓存命中", value: "74%", tone: "success" }],
      syncedAt: "12:33 同步",
    }),
  );
  assert.match(readyHtml, /class="ui-stat-label">可用余额<\/p>/);
  assert.match(readyHtml, /class="ui-stat-prefix">\$<\/span>/);
  assert.match(readyHtml, /data-status="ready">41,366\.60<\/span>/);
  assert.match(readyHtml, /class="ui-stat-submetric-label">缓存命中<\/span>/);
  assert.match(readyHtml, /class="ui-stat-submetric-value">74%<\/span>/);
  assert.match(readyHtml, /较昨日 \+12\.4%/);
  assert.match(readyHtml, /class="ui-stat-synced">12:33 同步<\/span>/);

  const uncollectedHtml = renderToStaticMarkup(
    h(ReactCore.UiStatCard, {
      label: "今日消耗",
      prefix: "$",
      value: null,
      status: "uncollected",
    }),
  );
  assert.match(uncollectedHtml, /data-status="uncollected">—<\/span>/);
  assert.doesNotMatch(uncollectedHtml, /ui-stat-prefix/);
  assert.match(uncollectedHtml, /class="ui-stat-synced">尚未同步<\/span>/);

  const errorHtml = renderToStaticMarkup(
    h(ReactCore.UiStatCard, {
      label: "可用余额",
      prefix: "$",
      value: "41,366.60",
      status: "error",
      statusBadge: "刷新失败",
      syncedAt: "12:20 上次同步",
    }),
  );
  assert.match(errorHtml, /data-status="error"/);
  assert.match(errorHtml, /class="ui-stat-status-badge" data-tone="danger">刷新失败<\/span>/);
  assert.match(errorHtml, /41,366\.60/);

  const dotsHtml = renderToStaticMarkup(
    h(ReactCore.UiStatCard, {
      label: "活跃度",
      value: "92%",
      sparkline: [2, 5, 3, 8, 10, 7],
      sparkVariant: "dots",
      sparkFocusRange: [3, 5],
      sparkNote: "近 6 日活跃",
      deltaTone: "success",
    }),
  );
  assert.match(dotsHtml, /data-spark-variant="dots"/);
  assert.match(dotsHtml, /class="ui-stat-spark-note">近 6 日活跃<\/span>/);
  assert.match(dotsHtml, /opacity="0\.26"/);

  const ticksHtml = renderToStaticMarkup(
    h(ReactCore.UiStatCard, {
      label: "峰值延迟",
      value: "184",
      unit: "ms",
      sparkline: [120, 140, 210, 184, 150],
      sparkVariant: "ticks",
      sparkFocusRange: [2, 3],
      deltaTone: "warning",
    }),
  );
  assert.match(ticksHtml, /data-spark-variant="ticks"/);
  assert.match(ticksHtml, /<line /);
});
