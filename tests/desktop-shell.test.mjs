import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  DESKTOP_AUTONOMY_MODES,
  DESKTOP_DENSITY_SPEC,
  DESKTOP_LAYOUT_MODES,
  DESKTOP_MOTION_MODES,
  DESKTOP_SURFACE_TONES,
  applyDesktopShellPreferences,
  getContrastRatio,
  installDesktopNativeGuards,
  resolveDesktopHostBackground,
  resolveDesktopSurfaceLadder,
  toDesktopShellCssVars,
} from "../packages/tokens/runtime.js";
import {
  UiAutonomySwitch,
  UiChoicePoll,
  UiCommand,
  UiDesktopShell,
  UiDirectionTabs,
  UiFamilyDrawer,
  UiPaneResizer,
  UiRuntimeStatusPill,
  UiSidePanelOverview,
} from "../packages/react/dist/index.js";

test("desktop-shell tokens: 4-step surface ladders meet high contrast & resolve native host RGB", () => {
  assert.deepEqual(DESKTOP_LAYOUT_MODES, ["islands", "classic", "inverted"]);
  assert.deepEqual(DESKTOP_MOTION_MODES, ["system", "full", "reduced"]);
  assert.deepEqual(DESKTOP_SURFACE_TONES, ["cool-neutral", "warm-paper"]);
  assert.equal(DESKTOP_AUTONOMY_MODES.length, 3);
  assert.equal(DESKTOP_DENSITY_SPEC.chromeFontSize, 13);
  assert.equal(DESKTOP_DENSITY_SPEC.rowHeight, 34);

  for (const surface of DESKTOP_SURFACE_TONES) {
    for (const mode of ["light", "dark"]) {
      const ladder = resolveDesktopSurfaceLadder(mode, surface);
      assert.ok(
        getContrastRatio(ladder.island, ladder.text) >= 10,
        `Expected strong island->text contrast for ${surface}/${mode}`,
      );
      assert.ok(
        getContrastRatio(ladder.ctaBg, ladder.ctaFg) >= 10,
        `Expected inverted CTA contrast for ${surface}/${mode}`,
      );
      const host = resolveDesktopHostBackground(mode, surface);
      assert.equal(host.isDark, mode === "dark");
      assert.equal(host.a, 255);
      assert.match(host.hex, /^#[0-9A-F]{6}$/i);
      assert.ok(host.r >= 0 && host.r <= 255);
    }
  }
  assert.throws(() => resolveDesktopSurfaceLadder("light", "invalid"), TypeError);

  const classicVars = toDesktopShellCssVars({ mode: "dark", layout: "classic" });
  assert.equal(classicVars["--ui-desk-gutter"], "0px");
  assert.equal(classicVars["--ui-desk-radius"], "0px");
  const islandVars = toDesktopShellCssVars({ mode: "light", layout: "islands" });
  assert.equal(islandVars["--ui-desk-gutter"], "6px");
  assert.equal(islandVars["--ui-desk-radius"], "10px");
});

test("applyDesktopShellPreferences & installDesktopNativeGuards behave cleanly without leaking browser defaults", () => {
  const attrs = new Map();
  const fakeRoot = { setAttribute: (k, v) => attrs.set(k, v) };
  const applied = applyDesktopShellPreferences({
    root: fakeRoot,
    layout: "inverted",
    motion: "reduced",
    surface: "warm-paper",
  });
  assert.deepEqual(applied, {
    layout: "inverted",
    motion: "reduced",
    surface: "warm-paper",
  });
  assert.equal(attrs.get("data-ui-desktop-layout"), "inverted");
  assert.equal(attrs.get("data-ui-motion"), "reduced");
  assert.equal(attrs.get("data-ui-desktop-surface"), "warm-paper");

  const listeners = new Map();
  const fakeTarget = {
    addEventListener: (type, fn) => listeners.set(type, fn),
    removeEventListener: (type) => listeners.delete(type),
  };
  const cleanup = installDesktopNativeGuards(fakeTarget);

  let prevented = false;
  listeners.get("contextmenu")({
    target: { nodeType: 1, tagName: "DIV" },
    preventDefault: () => {
      prevented = true;
    },
  });
  assert.equal(prevented, true);

  let inputPrevented = false;
  listeners.get("contextmenu")({
    target: { nodeType: 1, tagName: "TEXTAREA" },
    preventDefault: () => {
      inputPrevented = true;
    },
  });
  assert.equal(inputPrevented, false);

  let reloadPrevented = false;
  listeners.get("keydown")({
    key: "r",
    ctrlKey: true,
    altKey: false,
    preventDefault: () => {
      reloadPrevented = true;
    },
  });
  assert.equal(reloadPrevented, true);

  let zoomPrevented = false;
  listeners.get("wheel")({
    ctrlKey: true,
    preventDefault: () => {
      zoomPrevented = true;
    },
  });
  assert.equal(zoomPrevented, true);

  cleanup();
  assert.equal(listeners.size, 0);
});

test("UiDesktopShell, UiRuntimeStatusPill & UiCommand(variant=desktop) render cleanly under SSR", () => {
  const html = renderToStaticMarkup(
    React.createElement(
      UiDesktopShell,
      {
        layout: "islands",
        motion: "reduced",
        surface: "cool-neutral",
        topbar: React.createElement("div", null, "Titlebar"),
        rail: React.createElement("div", null, "Rail"),
        sidebar: React.createElement(UiRuntimeStatusPill, {
          title: "本机内核",
          status: "online",
          statusLabel: "14ms",
          metrics: [
            { label: "模型", value: "Claude 4" },
            { label: "会话", value: 3 },
          ],
          autonomyMode: "auto",
          showAutonomy: true,
        }),
      },
      React.createElement("div", null, "Main Canvas"),
      React.createElement(UiCommand, {
        open: true,
        variant: "desktop",
        items: [
          { id: "new-task", label: "新建任务", shortcut: "Ctrl + K" },
        ],
      }),
    ),
  );
  assert.ok(html.includes('data-ui-desktop-layout="islands"'));
  assert.ok(html.includes('data-ui-motion="reduced"'));
  assert.ok(html.includes("ui-desktop-runtime-pill"));
  assert.ok(html.includes('data-status="online"'));
  assert.ok(html.includes("ui-desktop-autonomy"));
  assert.ok(html.includes('data-mode="auto"'));
  assert.ok(html.includes('aria-pressed="true"'));
});

test("v1.31 resizable dual-pane shell, UiSidePanelOverview, UiDirectionTabs, UiFamilyDrawer & UiChoicePoll render cleanly under SSR", () => {
  const html = renderToStaticMarkup(
    React.createElement(
      UiDesktopShell,
      {
        resizable: true,
        leftWidth: 248,
        rightWidth: 340,
        topbar: React.createElement(UiSidePanelOverview, {
          panelOpen: true,
          onTogglePanel: () => {},
          items: [
            { id: "review", label: "审阅", deltaAdd: 120, deltaRemove: 24, active: true },
            { id: "files", label: "文件" },
          ],
          stats: [{ id: "agents", label: "活跃会话", count: 5 }],
        }),
        sidebar: React.createElement("div", null, "Left Sidebar"),
        inspector: React.createElement(
          UiDirectionTabs,
          {
            items: [
              { id: "review", label: "审阅", badge: 3 },
              { id: "files", label: "文件" },
            ],
            value: "review",
          },
          React.createElement("div", null, "Inspector Content"),
        ),
      },
      React.createElement(UiAutonomySwitch, { value: "approve" }),
      React.createElement(UiChoicePoll, {
        title: "选择布局落地顺序",
        options: [
          { id: "r1", label: "先沉淀组件库再同步", recommended: true },
          { id: "r2", label: "先直接改客户端" },
        ],
        defaultValue: ["r1"],
        submitted: true,
      }),
      React.createElement(UiFamilyDrawer, {
        open: true,
        title: "工作区面板",
        views: [{ id: "tasks", title: "审阅", content: React.createElement("div", null, "Tasks") }],
      }),
      React.createElement(UiPaneResizer, { side: "left", width: 248 }),
    ),
  );
  assert.ok(html.includes("ui-desktop-resizer"));
  assert.ok(html.includes('role="separator"'));
  assert.ok(html.includes("ui-sidepanel-overview"));
  assert.ok(html.includes("ui-direction-tabs"));
  assert.ok(html.includes("ui-choice-poll"));
  assert.ok(html.includes("ui-family-drawer-sheet"));
  assert.ok(html.includes("width:248px"));
  assert.ok(html.includes("width:340px"));
});

test("desktop-shell CSS contract: zero blur command palette, 3 layout modes, reduced motion & zero hover jump", () => {
  const css = fs.readFileSync(
    path.resolve("packages/styles/desktop-shell.css"),
    "utf8",
  );
  assert.ok(css.includes('[data-ui-desktop-layout="classic"]'));
  assert.ok(css.includes('[data-ui-desktop-layout="inverted"]'));
  assert.ok(css.includes('[data-ui-motion="reduced"]'));
  assert.ok(css.includes("backdrop-filter: none"));
  assert.ok(css.includes("mask-image: linear-gradient"));
  assert.ok(css.includes("prefers-reduced-motion: reduce"));

  const hoverRules = [...css.matchAll(/:hover[^{]*\{([^}]*)\}/g)];
  for (const [fullRule, body] of hoverRules) {
    assert.ok(!/scale\s*\(/i.test(body), `Desktop hover rule must not scale: ${fullRule}`);
    assert.ok(!/translateY\s*\(/i.test(body), `Desktop hover rule must not jump: ${fullRule}`);
  }
});
