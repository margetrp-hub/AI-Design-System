import { expect, test } from "@playwright/test";

const LAB_URL = `${process.env.UI_EXAMPLES_URL || "http://127.0.0.1:4319"}/react/?lab=interactive`;

test.describe("React 19 Interactive Parity Suite (v1.45.0)", () => {
  test("Spotlight, Liquid CraftCard non-bleed, and Compound Badge render & react properly", async ({
    page,
  }) => {
    await page.goto(LAB_URL);

    const spotlight = page.getByTestId("spotlight-box");
    await expect(spotlight).toBeVisible();
    const box = await spotlight.boundingBox();
    expect(box).not.toBeNull();
    await page.mouse.move(box!.x + 40, box!.y + 20);
    await expect
      .poll(() =>
        spotlight.evaluate((el) => el.style.getPropertyValue("--ui-spot-x")),
      )
      .not.toBe("50%");

    // Verify Liquid Glass UiCraftCard outer porcelain frame is transparent (no gray-blue bleed)
    const craftCard = page.locator(".ui-craft-card").first();
    const outerBg = await craftCard.evaluate(
      (el) => getComputedStyle(el).backgroundColor,
    );
    expect(outerBg).toBe("rgba(0, 0, 0, 0)");

    // Verify UiBadge compound emphasis="body"
    const badge = page.getByTestId("compound-badge");
    await expect(badge).toHaveAttribute("data-variant", "compound");
    await expect(badge).toHaveAttribute("data-emphasis", "body");
    await expect(badge.locator(".ui-badge-prefix")).toHaveText("#6");
    await expect(badge.locator(".ui-badge-body")).toHaveText("分组缺失");
  });

  test("UiCombobox searchable=false + custom renderOption & UiSelect portal inherit force-glass", async ({
    page,
  }) => {
    await page.goto(LAB_URL);

    const comboTrigger = page.getByRole("combobox", { name: "模型选择" });
    await expect(page.getByTestId("combo-rich-val")).toHaveText(
      "Claude Opus (主力)",
    );
    await comboTrigger.click();
    const comboOpt = page.getByTestId("combo-opt-gpt");
    await expect(comboOpt).toBeVisible();
    // Portal wrapper itself inherits data-ui-force-glass="true"
    await expect(
      comboOpt.locator(
        "xpath=ancestor::div[contains(@class,'ui-portal') and @data-ui-force-glass='true']",
      ),
    ).toHaveCount(1);
    await comboOpt.click();
    await expect(page.getByTestId("combo-value")).toHaveText("gpt");

    const selectTrigger = page.getByRole("combobox", { name: "计费档位" });
    await selectTrigger.click();
    const freeOpt = page.getByTestId("select-opt-free");
    await expect(freeOpt).toBeVisible();
    await freeOpt.click();
    await expect(page.getByTestId("select-value")).toHaveText("free");
  });

  test("UiDateRangePicker popover calendar selects range, respects min/max, applies presets, and closes on Escape", async ({
    page,
  }) => {
    await page.goto(LAB_URL);

    const trigger = page.locator(".ui-date-range-trigger");
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: "账单周期日历" });
    await expect(dialog).toBeVisible();

    // Out-of-bounds day (< 2026-12-05) must be disabled
    await expect(
      dialog.locator('button[data-date="2026-12-04"]'),
    ).toBeDisabled();

    // Click two days in reverse order -> auto-normalized range
    await dialog.locator('button[data-date="2026-12-18"]').click();
    await dialog.locator('button[data-date="2026-12-12"]').click();
    await expect(dialog).not.toBeVisible();
    await expect(page.getByTestId("date-range-value")).toHaveText(
      "2026-12-12..2026-12-18",
    );

    // Reopen and close with Escape restores focus to trigger
    await trigger.click();
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
    await expect(trigger).toBeFocused();

    // Preset click updates range directly
    await page.getByRole("button", { name: "12月第二周" }).click();
    await expect(page.getByTestId("date-range-value")).toHaveText(
      "2026-12-08..2026-12-14",
    );
  });

  test("UiCommand guards IME composition Enter and commits on normal Enter", async ({
    page,
  }) => {
    await page.goto(LAB_URL);

    await page.getByRole("button", { name: "打开命令面板" }).click();
    const search = page.getByRole("searchbox", { name: "搜索命令" });
    await expect(search).toBeVisible();

    // Simulate active IME composition -> Enter must NOT commit or close
    await search.evaluate((el) => {
      el.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true }));
      el.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "Enter",
          bubbles: true,
          cancelable: true,
        }),
      );
    });
    await expect(page.getByTestId("command-selected")).toHaveText("");
    await expect(search).toBeVisible();

    // End composition then press real Enter -> commits first highlighted command
    await search.evaluate((el) => {
      el.dispatchEvent(new CompositionEvent("compositionend", { bubbles: true }));
    });
    await search.press("Enter");
    await expect(page.getByTestId("command-selected")).toHaveText("sync");
  });

  test("UiRollingNumber align, UiBottomNav scrim, UiTabs parity, UiLayout, UiResizable, UiTransition & UiMotionSurface", async ({
    page,
  }) => {
    await page.goto(LAB_URL);

    const rolling = page.locator(".ui-rolling-num").first();
    await expect(rolling).toHaveAttribute("data-align", "end");
    await expect(rolling).toHaveAttribute("aria-label", "$9.99");
    await page.getByRole("button", { name: "切换金额" }).click();
    await expect(rolling).toHaveAttribute("aria-label", "$10.00");

    // UiBottomNav scrim
    const bottomNav = page.getByRole("navigation", { name: "移动底栏" });
    await expect(bottomNav).toHaveAttribute("data-scrim", "true");
    await expect(bottomNav.locator(".ui-bottom-nav-scrim")).toHaveCount(1);
    await bottomNav.getByRole("button", { name: "账单" }).click();
    await expect(page.getByTestId("bottom-nav-value")).toHaveText("billing");

    // UiTabs size/block/hidePanels/badge
    const tabsRoot = page.locator(".ui-tabs").first();
    await expect(tabsRoot).toHaveAttribute("data-size", "sm");
    await expect(tabsRoot).toHaveAttribute("data-block", "true");
    await expect(tabsRoot.locator('[role="tabpanel"]')).toHaveCount(0);
    await expect(tabsRoot.locator(".ui-tab-badge").first()).toHaveText("4");
    const firstTab = tabsRoot.getByRole("tab", { name: /概览/ });
    await firstTab.focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByTestId("tabs-value")).toHaveText("alerts");

    // UiLayout
    const layout = page.locator(".ui-layout[data-layout='sidebar']");
    await expect(layout.locator(".ui-layout-header")).toContainText("布局顶栏");
    await expect(layout.locator(".ui-layout-navigation")).toContainText("布局导航");
    await expect(layout.locator(".ui-layout-aside")).toContainText("布局侧栏");
    await expect(layout.locator(".ui-layout-footer")).toContainText("布局页脚");

    // UiResizable keyboard resize + reset
    const sep = page.getByRole("separator", { name: "调整代码预览分栏" });
    await expect(sep).toHaveAttribute("aria-valuenow", "40");
    await sep.focus();
    await page.keyboard.press("ArrowRight");
    await expect(sep).toHaveAttribute("aria-valuenow", "45");
    await expect(page.getByTestId("resizable-value")).toHaveText("45/55");
    await page.getByRole("button", { name: "重置分栏" }).click();
    await expect(sep).toHaveAttribute("aria-valuenow", "40");

    // UiTransition focus return on exit + onAfterLeave
    const innerBtn = page.getByTestId("transition-inner-btn");
    await innerBtn.focus();
    await innerBtn.click();
    await expect(
      page.getByRole("button", { name: "切换过渡面板" }),
    ).toBeFocused();
    await expect(page.getByTestId("transition-body")).toHaveCount(0);
    await expect(page.getByTestId("transition-left")).toHaveText("1");

    // UiMotionSurface tilt + reveal
    const tilt = page.getByTestId("motion-tilt");
    const tiltBox = await tilt.boundingBox();
    expect(tiltBox).not.toBeNull();
    await page.mouse.move(tiltBox!.x + tiltBox!.width * 0.8, tiltBox!.y + 20);
    await expect
      .poll(() =>
        tilt.evaluate((el) => Number(el.style.getPropertyValue("--ui-pointer-x"))),
      )
      .toBeGreaterThan(0.1);
    const reveal = page.getByTestId("motion-reveal");
    await reveal.scrollIntoViewIfNeeded();
    await expect(reveal).toHaveAttribute("data-seen", "true");
  });

  test("UiAppearancePicker aurora decoration/forceGlass & UiToastProvider Ctrl+Z undo shortcut badge", async ({
    page,
  }) => {
    await page.goto(LAB_URL);

    // Decoration aurora option (expand surface decoration disclosure if collapsed)
    const decoToggle = page.getByRole("button", { name: /表面肌理/ });
    if (await decoToggle.isVisible()) {
      await decoToggle.click();
    }
    const auroraBtn = page.getByRole("button", { name: "极光流彩" });
    await expect(auroraBtn).toBeVisible();
    await auroraBtn.click();
    await expect(page.getByTestId("decoration-value")).toHaveText("aurora");

    // forceGlass toggle removes data-ui-force-glass from root
    await page.getByRole("button", { name: "切换强制玻璃" }).click();
    await expect
      .poll(() =>
        page.evaluate(() =>
          document.documentElement.getAttribute("data-ui-force-glass"),
        ),
      )
      .toBeNull();

    // UiToastProvider undo shortcut badge + Ctrl+Z hotkey
    await page.getByRole("button", { name: "触发撤销通知" }).click();
    const toastAction = page.locator(".ui-toast-action");
    await expect(toastAction).toBeVisible();
    await expect(toastAction.locator(".ui-kbd")).toHaveText(/^(⌘Z|Ctrl\+Z)$/);

    // Hover pauses toast timer
    await page.locator(".ui-toast-viewport").hover();
    await expect(page.locator(".ui-toast")).toHaveAttribute("data-paused", "true");

    // Ctrl+Z triggers undoLast
    await page.keyboard.press("Control+z");
    await expect(page.getByTestId("undo-count")).toHaveText("1");
    await expect(page.locator(".ui-toast")).toHaveCount(0);
  });
});
