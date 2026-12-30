import { useEffect, useState } from "react";
import {
  UiTheme,
  UiInput,
  UiTextarea,
  UiButton,
  UiBadge,
  UiPanel,
  UiAlert,
  UiSelect,
  UiCheckbox,
  UiSwitch,
  UiRadioGroup,
  UiTabs,
  UiDialog,
  UiDrawer,
  UiSettingsSection,
  UiNumberInput,
  UiMetadataList,
  UiPopconfirm,
  UiDataTable,
  UiAuthLayout,
  UiBackdrop,
  UiAuthCharacters,
  UiCommandDock,
  type UiThemeOptions,
} from "@ai-design-system/react";
import TaskExample from "./TaskExample";
import { defaults, readSettings, saveSettings } from "../shared/settings";

const sampleNodes = [
  { id: "sh", name: "上海网关", region: "华东", latency: 18, status: "在线" },
  { id: "sg", name: "新加坡节点", region: "亚太", latency: 42, status: "在线" },
  { id: "jp", name: "东京备援", region: "亚太", latency: null, status: "待检" },
];

export default function App() {
  const key = "ai-design-system-integration-react-v1",
    [draft, setDraft] = useState({ ...defaults }),
    [status, setStatus] = useState("idle"),
    [message, setMessage] = useState(""),
    [dark, setDark] = useState(false),
    [open, setOpen] = useState(false),
    [drawerOpen, setDrawerOpen] = useState(false),
    [focus, setFocus] = useState(false),
    [layout, setLayout] = useState<"split" | "centered">("split"),
    [field, setField] = useState(false),
    [notify, setNotify] = useState(true),
    [agree, setAgree] = useState(true),
    [plan, setPlan] = useState("team"),
    [tab, setTab] = useState("nodes"),
    [seats, setSeats] = useState<number | undefined>(5),
    [lastNotice, setLastNotice] = useState(""),
    [progress, setProgress] = useState(0),
    [view, setView] = useState("profile");

  const theme: UiThemeOptions = {
    skin: "console",
    design: "astryx",
    palette: "cobalt",
    mode: dark ? "dark" : "light",
  };

  function load() {
    try {
      setDraft(readSettings(key));
      setStatus("idle");
      setMessage("");
    } catch (error) {
      setStatus("read-error");
      setMessage(
        "无法读取本机设置，当前输入已保留。" + (error as Error).message,
      );
    }
  }

  async function save() {
    if (status === "saving") return;
    setStatus("saving");
    try {
      const receipt = await saveSettings(key, draft);
      setStatus("saved");
      setMessage("已保存到本机：" + receipt.name);
    } catch (error) {
      setStatus("error");
      setMessage("保存失败，草稿已保留。" + (error as Error).message);
    }
  }

  useEffect(load, []);

  return (
    <UiTheme theme={theme} className="integration-page">
      <header className="integration-header">
        <h1>React · 真实包接入</h1>
        <div className="integration-actions">
          <UiBadge tone="info">React Admin</UiBadge>
          <UiButton type="button" onClick={() => setDark(!dark)}>
            {dark ? "切换浅色" : "切换深色"}
          </UiButton>
        </div>
      </header>
      <div className="integration-actions integration-toolbar">
        <UiSelect
          label="入口布局"
          value={layout}
          options={[
            { value: "split", label: "左右分屏" },
            { value: "centered", label: "中央浮层" },
          ]}
          onValueChange={(val) => setLayout(val as "split" | "centered")}
        />
        <UiSwitch
          label="五形态粒子背景"
          checked={field}
          onCheckedChange={setField}
        />
        {field && (
          <label>
            形态进度{" "}
            <input
              type="range"
              min="0"
              max="1"
              step=".25"
              value={progress}
              onChange={(event) => setProgress(Number(event.target.value))}
            />
          </label>
        )}
      </div>
      <UiAuthLayout
        pattern={layout}
        label="React 设置示例"
        visual={
          <>
            <UiBackdrop
              kind={
                field
                  ? "particle-field"
                  : layout === "centered"
                    ? "grid"
                    : "rays"
              }
              color={field ? "#ffffff" : "#579eff"}
              progress={progress}
            />
            {layout === "split" && (
              <>
                <strong>Craft UI / REACT</strong>
                <UiAuthCharacters mode={focus ? "typing" : "idle"} />
                <h2 className="integration-visual-title">
                  同一个视觉资产，
                  <br />
                  两种框架使用。
                </h2>
              </>
            )}
          </>
        }
        footer="本地演示 · 保存结果来自实际写入回执"
      >
        <UiCommandDock
          value={view}
          onValueChange={setView}
          items={[
            { id: "profile", label: "资料", symbol: "◇" },
            { id: "about", label: "说明", symbol: "◎" },
          ]}
        />
        <form
          hidden={view !== "profile"}
          className={view === "profile" ? "integration-stack" : undefined}
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
        >
          <UiInput
            label="工作室名称"
            required
            value={draft.name}
            onValueChange={(value) => setDraft({ ...draft, name: value })}
            onFocus={() => setFocus(true)}
            onBlur={() => setFocus(false)}
          />
          <UiTextarea
            label="介绍"
            rows={3}
            value={draft.note}
            onValueChange={(value) => setDraft({ ...draft, note: value })}
          />
          <UiRadioGroup
            label="部署形态"
            variant="segment"
            value={plan}
            onValueChange={setPlan}
            options={[
              { value: "personal", label: "个人" },
              { value: "team", label: "团队" },
            ]}
          />
          <UiCheckbox
            label="启用变更通知"
            checked={notify}
            onCheckedChange={setNotify}
          />
          <UiCheckbox
            label="确认本地存储规则"
            checked={agree}
            onCheckedChange={setAgree}
          />
          <div className="integration-actions">
            <UiButton
              type="submit"
              disabled={status === "saving" || !agree}
              aria-busy={status === "saving"}
            >
              {status === "saving" ? "保存中" : "保存到本机"}
            </UiButton>
            <UiButton
              type="button"
              variant="secondary"
              onClick={() => setOpen(true)}
            >
              查看预览
            </UiButton>
            <UiButton
              type="button"
              variant="outline"
              onClick={() => setDrawerOpen(true)}
            >
              管理抽屉
            </UiButton>
          </div>
        </form>
        <p hidden={view !== "about"} className="integration-muted">
          React 包现已覆盖基础表单、选择、页签、弹层抽屉与数据表格，并与 Vue 共用同一套 CSS 与主题属性传播。
        </p>
        {message && (
          <UiAlert
            title={
              status === "error" || status === "read-error"
                ? "操作未完成"
                : "本地状态"
            }
            description={message}
            tone={
              status === "error" || status === "read-error"
                ? "danger"
                : "success"
            }
            live
            action={
              <>
                {status === "error" && (
                  <UiButton type="button" onClick={save}>
                    重试保存
                  </UiButton>
                )}
                {status === "read-error" && (
                  <UiButton type="button" onClick={load}>
                    重试读取
                  </UiButton>
                )}
              </>
            }
          />
        )}
        <UiDialog
          open={open}
          onOpenChange={setOpen}
          title="工作室预览"
          description="查看当前草稿，关闭后继续编辑。"
          footer={
            <>
              <UiPopconfirm
                title="重置示例草稿？"
                description="将恢复默认工作室名称与备注内容。"
                confirmLabel="确认恢复"
                onConfirm={() => {
                  setDraft({ ...defaults });
                  setLastNotice("已在预览窗内重置草稿。");
                }}
                trigger={
                  <UiButton type="button" variant="secondary">
                    重置示例草稿
                  </UiButton>
                }
              />
              <UiButton type="button" onClick={() => setOpen(false)}>
                继续编辑
              </UiButton>
            </>
          }
        >
          <strong>{draft.name}</strong>
          <p>{draft.note}</p>
        </UiDialog>
        <UiDrawer
          open={drawerOpen}
          onOpenChange={setDrawerOpen}
          title="配置详情抽屉"
          description="检查当前生效参数。"
          footer={
            <UiButton type="button" onClick={() => setDrawerOpen(false)}>
              关闭
            </UiButton>
          }
        >
          <p>当前方案：{plan}</p>
        </UiDrawer>
      </UiAuthLayout>

      <UiPanel
        title="React 管理端数据视图"
        description="共用 core.css 与 table-model 逻辑"
        actions={
          <>
            <UiBadge color="blue">38 Components</UiBadge>
            <UiPopconfirm
              title="确认重置示例席位？"
              description="将恢复为默认 5 席位并清空提示记录。"
              confirmLabel="确认重置"
              onConfirm={() => {
                setSeats(5);
                setLastNotice("已就近重置示例席位。");
              }}
              trigger={
                <UiButton type="button" size="sm" variant="secondary">
                  重置席位
                </UiButton>
              }
            />
          </>
        }
      >
        <UiSettingsSection
          title="配额与摘要"
          description="与 Vue 共享同一套设置对齐和数值步进约束"
        >
          <UiNumberInput
            label="并发席位"
            value={seats}
            onValueChange={setSeats}
            min={1}
            max={100}
            step={1}
            unit="席"
          />
        </UiSettingsSection>
        <UiMetadataList
          label="当前配置摘要"
          items={[
            { id: "plan", label: "部署方案", value: plan === "team" ? "团队版" : "个人版" },
            { id: "seats", label: "席位配额", value: seats },
            { id: "note", label: "最近动作", value: lastNotice },
          ]}
        />
        <UiTabs
          label="工作区视图"
          value={tab}
          onValueChange={setTab}
          variant="segment"
          items={[
            {
              value: "nodes",
              label: "节点清单",
              content: (
                <UiDataTable
                  caption="节点列表"
                  rowKey="id"
                  selectable
                  rows={sampleNodes}
                  columns={[
                    { key: "name", label: "名称", sortable: true },
                    { key: "region", label: "区域" },
                    {
                      key: "latency",
                      label: "延迟(ms)",
                      sortable: true,
                      numeric: true,
                    },
                    { key: "status", label: "状态" },
                  ]}
                />
              ),
            },
            {
              value: "summary",
              label: "接入边界",
              content: (
                <p className="integration-muted">
                  支持客户端筛选、排序、分页和跨页稳定勾选；manual 模式可接服务端接口。
                </p>
              ),
            },
          ]}
        />
      </UiPanel>
      <TaskExample />
    </UiTheme>
  );
}
