import { test, expect } from "@playwright/test";
import reactPackage from "../packages/react/package.json" with { type: "json" };
import { catalogCounts } from "../apps/catalog/src/catalog-meta";

test("case discovery, preview state and copy recovery form one usable journey", async ({
  page,
}) => {
  await page.addInitScript(() => {
    let first = true;
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (text: string) => {
          if (first) {
            first = false;
            throw new Error("Clipboard unavailable");
          }
          (window as any).copiedCase = text;
        },
      },
    });
  });
  await page.goto("/#cases");
  const search = page.getByRole("searchbox", { name: "搜索案例" });
  await search.fill("  失败后重试  ");
  await expect(page.getByRole("link", { name: /^体验案例/ })).toHaveCount(1);
  await search.fill("UiTextarea");
  await expect(page.getByRole("link", { name: /^体验案例/ })).toHaveCount(2);
  await page.getByRole("button", { name: "AI 与数据 2", exact: true }).click();
  await page
    .getByRole("link", { name: "体验案例 · 纸语 · Agent 思考伙伴", exact: true })
    .click();
  await expect(page).toHaveURL(/#cases\/claude\?/);
  const preview = page.frameLocator('iframe[title="纸语 · Agent 思考伙伴"]');
  const draft = preview.getByRole("textbox", { name: "想和助手讨论什么" });
  await draft.fill("保留这个长中文草稿，切换尺寸和说明后继续编辑。");
  await page.getByRole("button", { name: "手机390", exact: true }).click();
  await page.getByRole("button", { name: "设计与接入", exact: true }).click();
  await page
    .getByRole("button", { name: "复制源码", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "重试复制", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "重试复制", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "已复制", exact: true }),
  ).toBeVisible();
  expect(await page.evaluate(() => (window as any).copiedCase)).toContain(
    "案例样板：claude",
  );
  expect(await page.evaluate(() => (window as any).copiedCase)).toContain(
    "@ai-design-system/ui",
  );
  await page.getByRole("button", { name: "交互预览", exact: true }).click();
  await expect(draft).toHaveValue(
    "保留这个长中文草稿，切换尺寸和说明后继续编辑。",
  );
  await expect(page.getByRole("spinbutton", { name: "预览宽度" })).toHaveValue(
    "390",
  );
  await page.goBack();
  await expect(search).toHaveValue("UiTextarea");
  await expect(
    page.getByRole("button", { name: "AI 与数据 2" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(
    page.getByRole("link", { name: "体验案例 · 纸语 · Agent 思考伙伴" }),
  ).toBeFocused();
  await page.goForward();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "纸语 · Agent 思考伙伴", level: 1 }),
  ).toBeVisible();
});

test("return restores list position; empty and missing entries have reachable recovery", async ({
  page,
}) => {
  await page.goto("/#cases");
  const link = page.getByRole("link", {
    name: "体验案例 · 格构 · 算力与数据总控",
    exact: true,
  });
  await link.scrollIntoViewIfNeeded();
  const scroll = await page.evaluate(() => window.scrollY);
  await link.click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await page.getByRole("link", { name: "返回案例库", exact: true }).click();
  await expect(link).toBeFocused();
  await expect
    .poll(async () =>
      Math.abs((await page.evaluate(() => window.scrollY)) - scroll),
    )
    .toBeLessThan(5);
  await page
    .getByRole("searchbox", { name: "搜索案例" })
    .fill("没有这种案例-123");
  await expect(
    page.getByRole("heading", { name: "没有匹配的案例" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "显示全部案例" }).click();
  await expect(page.getByRole("link", { name: /^体验案例/ })).toHaveCount(12);
  await page.goto("/#cases/missing");
  await expect(
    page.getByRole("heading", { name: "没有找到这个案例" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "返回案例库" }).click();
  await expect(page.getByRole("link", { name: /^体验案例/ })).toHaveCount(12);
});

test("navigation retains orientation through collapse, history and short windows", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.goto("/#themes");
  const navigation = page.getByRole("navigation", { name: "组件库导航" });
  const visual = navigation.getByRole("button", {
    name: /^开始与定制/,
  });
  const themeHub = navigation.getByRole("link", {
    name: /^主题与组合器/,
  });
  await expect(visual).toHaveAttribute("aria-expanded", "true");
  await expect(themeHub).toHaveAttribute("aria-current", "page");
  await expect(
    page
      .getByRole("navigation", { name: "主题与组合器子频道切换" })
      .getByRole("link", { name: /^外观与语义色板/ }),
  ).toHaveAttribute("aria-current", "page");
  await visual.focus();
  await visual.press("Enter");
  await expect(themeHub).toBeHidden();
  const current = navigation.getByRole("button", {
    name: "开始与定制 当前",
    exact: true,
  });
  await expect(current).toBeFocused();
  await expect(current).toHaveAttribute("aria-expanded", "false");
  await navigation.getByRole("link", { name: /^按钮与表单/ }).click();
  await expect(page).toHaveURL(/#forms/);
  await page.goBack();
  await expect(themeHub).toBeVisible();
  await expect(themeHub).toHaveAttribute("aria-current", "page");
  await navigation
    .getByRole("button", { name: /^专项扩展与实验室/ })
    .click();
  const install = navigation.getByRole("link", {
    name: "安装与接入",
    exact: true,
  });
  const bounds = await install.boundingBox();
  expect(bounds!.y).toBeGreaterThan(0);
  expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(600);
  await install.click();
  await expect(
    page.getByRole("heading", { name: "安装与接入", exact: true }),
  ).toBeVisible();
});

test("mobile navigation dismisses and reaches the real React installation guide", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#cases");
  const menu = page.getByRole("button", { name: "打开导航" });
  await menu.click();
  await expect(page.getByRole("dialog", { name: "浏览设计库" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await menu.click();
  await page
    .getByRole("dialog")
    .getByRole("link", { name: "安装与接入" })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page
    .getByRole("button", {
      name: `React ${catalogCounts.react} 个组件`,
      exact: true,
    })
    .click();
  await expect(page.locator(".install-command")).toContainText(
    `ai-design-system-react-${reactPackage.version}.tgz`,
  );
  await expect(page.locator(".install-guide")).toContainText("theme={{");
  for (const width of [320, 390, 768, 801, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        ),
      )
      .toBeLessThanOrEqual(1);
  }
});

test("long translated actions keep readable labels at the largest type setting", async ({
  page,
}) => {
  await page.goto("/#forms");
  await page.getByRole("button", { name: "快捷外观设置" }).click();
  await page
    .getByRole("group", { name: "字体大小" })
    .getByRole("button", { name: "特大", exact: true })
    .click();
  await page.keyboard.press("Escape");
  await page.getByRole("switch", { name: "窄容器预览" }).check();
  const action = page.getByRole("button", {
    name: "Alle Dateien herunterladen",
    exact: true,
  });
  await action.click();
  await expect(page.getByText("已触发演示操作，不下载文件")).toBeVisible();
  for (const width of [390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await action.evaluate((el) => {
        const bounds = el.getBoundingClientRect();
        const parent = el
          .closest(".translation-example")!
          .getBoundingClientRect();
        return (
          bounds.left >= parent.left &&
          bounds.right <= parent.right &&
          el.scrollWidth <= el.clientWidth + 1 &&
          el.scrollHeight <= el.clientHeight + 1
        );
      }),
    ).toBe(true);
  }
});

test("cases gallery filters across all 10 styles and exports source, AI prompt, and theme contract", async ({
  page,
}) => {
  await page.goto("/#cases");
  await expect(page.getByRole("heading", { name: /案例\s*12/ })).toBeVisible();
  await page.getByRole("group", { name: "按 10 套风格筛选" }).getByRole("button", { name: "波普 brutal" }).click();
  await expect(page.getByRole("heading", { name: "波普 · 潮玩发售与交互沙盒" })).toBeVisible();

  await page.getByRole("link", { name: /波普 · 潮玩发售与交互沙盒/ }).click();
  await expect(page.getByRole("combobox", { name: "切换案例风格" })).toBeVisible();
  await page.getByRole("button", { name: "设计与接入", exact: true }).click();
  await page.getByRole("tab", { name: "主题设计契约", exact: true }).click();
  await expect(page.locator("pre code")).toContainText("references/themes/brutal.md");
});

test("slash search, Ctrl+K intent execution, optimistic Ctrl+Z undo, and global Vue/React context work end-to-end", async ({
  page,
}) => {
  await page.goto("/#overview");
  await expect(page.getByRole("heading", { name: "总览与精选", exact: true })).toBeVisible();

  // 1. "/" focuses inline search; typo shows rescue + intent pills; Esc clears optimistically
  const searchInput = page.locator("[data-catalog-search-input]");
  await expect(searchInput).toBeVisible();
  await page.keyboard.press("/");
  await expect(searchInput).toBeFocused();
  await searchInput.fill("UiGhostInpt");
  const rescueBtn = page.getByRole("button", { name: /试试 UiGhostInput/ });
  await expect(rescueBtn).toBeVisible();
  await expect(page.getByRole("button", { name: "搭建登录认证" }).first()).toBeVisible();
  await rescueBtn.click();
  await expect(searchInput).toHaveValue("UiGhostInput");
  await searchInput.focus();
  await page.keyboard.press("Escape");
  await expect(searchInput).toHaveValue("");
  await page.locator("#main-content").click({ position: { x: 8, y: 8 } });

  // 2. Ctrl+K executes flagship intent action 0ms optimistically; Ctrl+Z rolls it back
  await page.keyboard.press("Control+k");
  const cmdInput = page.getByRole("searchbox", { name: "搜索命令、页面或组件" });
  await expect(cmdInput).toBeFocused();
  await cmdInput.fill("暗黑奢曜换肤");
  await cmdInput.press("Enter");
  await expect(page.locator(".studio-shell")).toHaveAttribute("data-ui-design", "glass");
  await expect(page.locator(".studio-shell")).toHaveAttribute("data-ui-mode", "dark");
  await expect(page.getByRole("button", { name: "撤销" }).first()).toBeVisible();
  await page.keyboard.press("Control+z");
  await expect(page.locator(".studio-shell")).toHaveAttribute("data-ui-design", "base");
  await expect(page.locator(".studio-shell")).toHaveAttribute("data-ui-mode", "light");

  // 3. Optimistic row archive without confirmation dialog + Ctrl+Z rollback
  await page.goto("/#data");
  const table = page.getByRole("region", { name: "演示空间列表" });
  await expect(table.getByText("产品设计 1", { exact: true })).toBeVisible();
  await table.getByRole("button", { name: "归档 WS-001", exact: true }).click();
  await expect(table.getByText("产品设计 1", { exact: true })).toHaveCount(0);
  await page.keyboard.press("Control+z");
  await expect(table.getByText("产品设计 1", { exact: true })).toBeVisible();

  // 4. Spatial continuity indicator in .catalog-hub-bar
  await page.goto("/#navigation");
  const indicator = page.locator(".catalog-hub-indicator");
  await expect(indicator).toBeVisible();
  const initialTransform = await indicator.evaluate((el) => el.style.transform);
  await page
    .getByRole("navigation", { name: "导航与浮层子频道切换" })
    .getByRole("link", { name: /^浮层与面板/ })
    .click();
  await expect
    .poll(() => indicator.evaluate((el) => el.style.transform))
    .not.toBe(initialTransform);

  // 5. Global Vue / React context syncs across DemoCard, API drawer, InstallGuide, and reload
  await page
    .getByRole("group", { name: "代码框架视角" })
    .getByRole("button", { name: "React", exact: true })
    .click();
  await page.goto("/#forms");
  await page.getByRole("button", { name: "查看代码：数值步进", exact: true }).click();
  await expect(page.locator(".demo-source .code-block")).toContainText("@ai-design-system/react");
  await page.getByRole("button", { name: /^导出接口/ }).click();
  await expect(page.getByRole("dialog", { name: /导出与接口/ })).toContainText("@ai-design-system/react");
  await page.keyboard.press("Escape");

  await page.goto("/#install");
  await expect(
    page.getByRole("button", { name: `React ${catalogCounts.react} 个组件`, exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".install-command")).toContainText(
    `ai-design-system-react-${reactPackage.version}.tgz`,
  );
  await page.reload();
  await expect(
    page.getByRole("group", { name: "代码框架视角" }).getByRole("button", { name: "React", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
});

test("stage-first DemoCard, CatalogSearchPanel, Ctrl+K, and InstallGuide copy framework-aware AI Markdown and expose llms.txt", async ({
  page,
}) => {
  await page.addInitScript(() => {
    (window as any).__copiedLog = [] as string[];
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (text: string) => {
          (window as any).__copiedLog.push(text);
        },
      },
    });
  });

  // 1. Overview CatalogSearchPanel inspector copies Vue AI Markdown + exposes llms.txt
  await page.goto("/#overview");
  await expect(page.getByRole("link", { name: "llms.txt ↗" }).first()).toHaveAttribute(
    "href",
    /llms\.txt$/,
  );
  const inspectorCopyBtn = page
    .getByRole("complementary", { name: "组件接口速查" })
    .getByRole("button", { name: /^复制 AI Markdown：/ });
  await expect(inspectorCopyBtn).toBeVisible();
  await inspectorCopyBtn.click();
  await expect(inspectorCopyBtn).toContainText("已复制");
  const vueInspectorMd = await page.evaluate(
    () => (window as any).__copiedLog.at(-1) as string,
  );
  expect(vueInspectorMd).toContain("(Vue 3)");
  expect(vueInspectorMd).toContain("@ai-design-system/ui/");
  expect(vueInspectorMd).toContain("llms.txt");

  // 2. Switch global context to React -> DemoCard stage micro-toolbar copies React AI Markdown in 0ms
  await page
    .getByRole("group", { name: "代码框架视角" })
    .getByRole("button", { name: "React", exact: true })
    .click();
  await page.goto("/#forms");
  const demoAiBtn = page.getByRole("button", {
    name: "复制 AI Markdown：数值步进",
    exact: true,
  });
  await expect(demoAiBtn).toBeVisible();
  await demoAiBtn.click();
  await expect(demoAiBtn).toHaveAttribute("data-copied", "true");
  const reactDemoMd = await page.evaluate(
    () => (window as any).__copiedLog.at(-1) as string,
  );
  expect(reactDemoMd).toContain("UiNumberInput");
  expect(reactDemoMd).toContain("(React)");
  expect(reactDemoMd).toContain("@ai-design-system/react/core");
  expect(reactDemoMd).toContain("llms.txt");

  // 3. Ctrl+K command palette exposes and executes AI Markdown & llms.txt commands
  await page.keyboard.press("Control+k");
  const cmdInput = page.getByRole("searchbox", { name: "搜索命令、页面或组件" });
  await expect(cmdInput).toBeFocused();
  await cmdInput.fill("llms.txt");
  await expect(
    page.getByRole("option", { name: /打开 llms\.txt/ }),
  ).toBeVisible();
  await cmdInput.fill("AI 规范");
  await cmdInput.press("Enter");
  await expect
    .poll(() => page.evaluate(() => (window as any).__copiedLog.length))
    .toBeGreaterThanOrEqual(3);
  const systemAiMd = await page.evaluate(
    () => (window as any).__copiedLog.at(-1) as string,
  );
  expect(systemAiMd).toContain("Craft UI · AI 接入摘要 (React)");

  // 4. InstallGuide (#install) exposes AI Markdown copy + llms.txt link synced with React context
  await page.goto("/#install");
  await expect(
    page.locator(".install-ai-actions").getByRole("link", { name: "llms.txt ↗" }),
  ).toHaveAttribute("href", /llms\.txt$/);
  const installAiBtn = page.getByRole("button", {
    name: "复制 AI Markdown",
    exact: true,
  });
  await installAiBtn.click();
  await expect(installAiBtn).toHaveAttribute("data-copied", "true");
  const installAiMd = await page.evaluate(
    () => (window as any).__copiedLog.at(-1) as string,
  );
  expect(installAiMd).toContain(`ai-design-system-react-${reactPackage.version}.tgz`);
});

test("homepage gallery cards open dedicated #component/<Name> pages with live preview, code, API, and sidebar browsing", async ({
  page,
}) => {
  await page.goto("/#overview");
  await expect(page.getByRole("heading", { name: "组件展厅", exact: true })).toBeVisible();

  // Filter to 数据与图表 and click UiSankeyChart card -> dedicated page
  await page.getByRole("button", { name: "数据与图表", exact: true }).click();
  const sankeyCard = page.locator(".gallery-card", { hasText: "UiSankeyChart" }).first();
  await expect(sankeyCard).toBeVisible();
  await sankeyCard.click();

  await expect(page).toHaveURL(/#component\/UiSankeyChart$/);
  await expect(page.getByRole("heading", { name: "UiSankeyChart", level: 1 })).toBeVisible();
  await expect(page.locator(".comp-detail-preview-canvas svg").first()).toBeVisible();

  // Switch between 代码示例, 接口, and back to 实时预览
  await page.getByRole("tab", { name: /代码示例/ }).click();
  await expect(page.locator(".comp-detail-code-pane")).toContainText("UiSankeyChart");
  await expect(page.locator(".comp-detail-code-pane")).toContainText("@ai-design-system/styles/layered.css");

  await page.getByRole("tab", { name: /接口/ }).click();
  await expect(page.locator(".comp-detail-api-pane")).toContainText("packages/ui/src/data/UiSankeyChart.vue");

  // Direct jump via left sidebar "全部组件" browser
  const compFilter = page.getByRole("searchbox", { name: "按名称筛选左侧组件列表" });
  await expect(compFilter).toBeVisible();
  await compFilter.fill("UiCraftCard");
  await page.locator(".catalog-nav-comp-link", { hasText: "UiCraftCard" }).first().click();
  await expect(page).toHaveURL(/#component\/UiCraftCard$/);
  await expect(page.getByRole("heading", { name: "UiCraftCard", level: 1 })).toBeVisible();

  // Return to homepage cleanly
  await page.getByRole("button", { name: /返回首页/ }).click();
  await expect(page.getByRole("heading", { name: "总览与精选", exact: true })).toBeVisible();
});

test("standalone brand homepage renders full-bleed live craft stage, switches themes live, and enters component pages cleanly", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");

  // Full-bleed home shell: no sidebar, sticky brand navbar, H1 display heading
  await expect(page.locator(".studio-shell.is-home")).toBeVisible();
  await expect(page.locator(".studio-sidebar")).toHaveCount(0);
  await expect(page.locator(".home-navbar")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("精工界面系统");

  // Live Hero stage interactions: +128 increments rolling metric; clicking 黑金 switches full site theme
  const rolling = page.locator(".home-rolling-value .ui-rolling-num");
  const beforeLabel = await rolling.getAttribute("aria-label");
  await page.getByRole("button", { name: "增加演示吞吐量" }).click();
  await expect(rolling).not.toHaveAttribute("aria-label", beforeLabel ?? "");

  await page.getByRole("group", { name: "舞台快捷换肤" }).getByRole("button", { name: "黑金" }).click();
  await expect(page.locator(".studio-shell")).toHaveAttribute("data-ui-design", "glass");
  await expect(page.locator(".studio-shell")).toHaveAttribute("data-ui-mode", "dark");
  await page.keyboard.press("Control+z");
  await expect(page.locator(".studio-shell")).toHaveAttribute("data-ui-design", "base");
  await expect(page.locator(".studio-shell")).toHaveAttribute("data-ui-mode", "light");

  // Click a component card on homepage -> enters sidebar component detail page
  const switchCard = page.locator(".home-gallery-card", { hasText: "UiSwitch" }).first();
  await expect(switchCard).toBeVisible();
  await switchCard.click();
  await expect(page).toHaveURL(/#component\/UiSwitch$/);
  await expect(page.locator(".studio-sidebar")).toBeVisible();
  await expect(page.getByRole("heading", { name: "UiSwitch", level: 1 })).toBeVisible();

  // Click top-left CU Craft UI brand badge -> returns to full-bleed brand homepage
  await page.locator(".studio-sidebar .studio-brand").click();
  await expect(page.locator(".studio-shell.is-home")).toBeVisible();
  await expect(page.locator(".studio-sidebar")).toHaveCount(0);
});
