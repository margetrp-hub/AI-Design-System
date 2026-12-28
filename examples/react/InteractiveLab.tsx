import { useRef, useState } from "react";
import {
  DEFAULT_DECORATIONS,
  UiAppearancePicker,
  UiBadge,
  UiBottomNav,
  UiButton,
  UiCombobox,
  UiCommand,
  UiCraftCard,
  UiDateRangePicker,
  UiLayout,
  UiMotionSurface,
  UiResizable,
  UiRollingNumber,
  UiSelect,
  UiSpotlight,
  UiTabs,
  UiTheme,
  UiToastProvider,
  UiTransition,
  useToast,
  type SidebarIconMotion,
} from "@ai-design-system/react";

const SAMPLE_ICON_MOTION: SidebarIconMotion = "swing";

function ToastHarness() {
  const toast = useToast();
  const [undoCount, setUndoCount] = useState(0);
  return (
    <section data-testid="toast-section">
      <UiButton
        type="button"
        onClick={() => {
          toast.notify({
            title: "已归档分组",
            description: "可按快捷键撤回",
            duration: 1500,
            undo: () => setUndoCount((c) => c + 1),
          });
        }}
      >
        触发撤销通知
      </UiButton>
      <output data-testid="undo-count">{undoCount}</output>
    </section>
  );
}

export default function InteractiveLab() {
  const [comboVal, setComboVal] = useState("claude");
  const [selectVal, setSelectVal] = useState("pro");
  const [rangeStart, setRangeStart] = useState("2026-12-10");
  const [rangeEnd, setRangeEnd] = useState("2026-12-14");
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdSelected, setCmdSelected] = useState("");
  const [amount, setAmount] = useState("$9.99");
  const [navId, setNavId] = useState("home");
  const [tabId, setTabId] = useState("overview");
  const [sizes, setSizes] = useState<[number, number]>([40, 60]);
  const [showPanel, setShowPanel] = useState(true);
  const [leftCount, setLeftCount] = useState(0);
  const [decoration, setDecoration] = useState("gradient");
  const [forceGlass, setForceGlass] = useState(true);
  const returnFocusRef = useRef<HTMLButtonElement | null>(null);

  return (
    <UiTheme
      theme="liquid"
      forceGlass={forceGlass}
      decoration={decoration as "gradient" | "aurora" | "none"}
      className="integration-page"
      data-icon-motion={SAMPLE_ICON_MOTION}
    >
      <UiToastProvider>
        <main style={{ display: "grid", gap: "20px", padding: "20px" }}>
          <h1>React 19 Interactive Parity Lab</h1>

          <UiSpotlight label="互动光晕测试区" data-testid="spotlight-box">
            <p>Spotlight Surface</p>
          </UiSpotlight>

          <UiCraftCard surface="porcelain" data-testid="liquid-craft-card">
            <div style={{ padding: "12px" }}>
              <UiBadge
                data-testid="compound-badge"
                tone="danger"
                variant="compound"
                emphasis="body"
                prefix="#6"
              >
                分组缺失
              </UiBadge>
            </div>
          </UiCraftCard>

          <UiCombobox
            label="模型选择"
            searchable={false}
            value={comboVal}
            onValueChange={setComboVal}
            options={[
              { value: "claude", label: "Claude Opus", description: "主力" },
              { value: "gpt", label: "GPT-6.3", description: "推理" },
            ]}
            renderValue={(opt) => (
              <span data-testid="combo-rich-val">
                {opt ? `${opt.label} (${opt.description})` : "未选择"}
              </span>
            )}
            renderOption={(opt, state) => (
              <span data-testid={`combo-opt-${opt.value}`}>
                {opt.label} · {state.selected ? "已选" : "可选"}
              </span>
            )}
          />
          <output data-testid="combo-value">{comboVal}</output>

          <UiSelect
            label="计费档位"
            portal
            value={selectVal}
            onValueChange={setSelectVal}
            options={[
              { value: "free", label: "基础版", description: "入门" },
              { value: "pro", label: "专业版", description: "高并发" },
            ]}
            renderOption={(opt) => (
              <span data-testid={`select-opt-${opt.value}`}>
                {opt.label} / {opt.description}
              </span>
            )}
          />
          <output data-testid="select-value">{selectVal}</output>

          <UiDateRangePicker
            label="账单周期"
            start={rangeStart}
            end={rangeEnd}
            min="2026-12-05"
            max="2026-12-25"
            onStartChange={setRangeStart}
            onEndChange={setRangeEnd}
            presets={[
              {
                id: "dec-week",
                label: "12月第二周",
                start: "2026-12-08",
                end: "2026-12-14",
              },
            ]}
          />
          <output data-testid="date-range-value">
            {rangeStart}..{rangeEnd}
          </output>

          <div>
            <UiButton type="button" onClick={() => setCmdOpen(true)}>
              打开命令面板
            </UiButton>
            <UiCommand
              open={cmdOpen}
              onOpenChange={setCmdOpen}
              onSelect={setCmdSelected}
              items={[
                { id: "sync", label: "同步上游密钥", shortcut: "⌘S" },
                { id: "audit", label: "运行健康审计", shortcut: "⌘A" },
              ]}
            />
            <output data-testid="command-selected">{cmdSelected}</output>
          </div>

          <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
            <UiRollingNumber
              value={amount}
              align="end"
              data-testid="rolling-num"
            />
            <UiButton
              type="button"
              onClick={() => setAmount((v) => (v === "$9.99" ? "$10.00" : "$9.99"))}
            >
              切换金额
            </UiButton>
          </div>

          <UiBottomNav
            scrim
            label="移动底栏"
            value={navId}
            onValueChange={setNavId}
            items={[
              { id: "home", label: "首页" },
              { id: "billing", label: "账单", badge: 3 },
            ]}
          />
          <output data-testid="bottom-nav-value">{navId}</output>

          <UiTabs
            label="分段页签"
            variant="segment"
            size="sm"
            block
            hidePanels
            value={tabId}
            onValueChange={setTabId}
            items={[
              { value: "overview", label: "概览", badge: 4 },
              { value: "alerts", label: "告警", badge: 2 },
            ]}
          />
          <output data-testid="tabs-value">{tabId}</output>

          <UiLayout
            pattern="sidebar"
            label="实验布局"
            header={<span>布局顶栏</span>}
            navigation={<span>布局导航</span>}
            aside={<span>布局侧栏</span>}
            footer={<span>布局页脚</span>}
          >
            <p>布局主区</p>
          </UiLayout>

          <UiResizable
            label="代码预览分栏"
            defaultSize={40}
            minSize={20}
            onResize={setSizes}
            first={<p>左分栏</p>}
            second={<p>右分栏</p>}
          />
          <output data-testid="resizable-value">{sizes.join("/")}</output>

          <div>
            <UiButton
              ref={returnFocusRef}
              type="button"
              onClick={() => setShowPanel((s) => !s)}
            >
              切换过渡面板
            </UiButton>
            <UiTransition
              show={showPanel}
              preset="fade"
              duration={40}
              returnFocus={returnFocusRef}
              onAfterLeave={() => setLeftCount((n) => n + 1)}
            >
              <div data-testid="transition-body">
                <button
                  type="button"
                  data-testid="transition-inner-btn"
                  onClick={() => setShowPanel(false)}
                >
                  关闭内部面板
                </button>
              </div>
            </UiTransition>
            <output data-testid="transition-left">{leftCount}</output>
          </div>

          <UiMotionSurface effect="tilt" data-testid="motion-tilt">
            <div style={{ width: "200px", height: "80px" }}>Tilt Card</div>
          </UiMotionSurface>
          <UiMotionSurface effect="reveal" data-testid="motion-reveal">
            <div>Reveal Card</div>
          </UiMotionSurface>

          <UiAppearancePicker
            inline
            pack="liquid"
            design="ios"
            decoration={decoration}
            decorations={DEFAULT_DECORATIONS}
            forceGlass={forceGlass}
            onDecorationChange={setDecoration}
          />
          <UiButton type="button" onClick={() => setForceGlass((v) => !v)}>
            切换强制玻璃
          </UiButton>
          <output data-testid="decoration-value">{decoration}</output>

          <ToastHarness />
        </main>
      </UiToastProvider>
    </UiTheme>
  );
}
