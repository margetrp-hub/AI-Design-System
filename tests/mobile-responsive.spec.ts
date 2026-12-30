import { test, expect } from "@playwright/test";

test.describe("Mobile & responsive craft guardrails", () => {
  test("single-row compact topbar, zero overflow, and no landscape sidebar island across viewports", async ({
    page,
  }) => {
    const viewports = [
      { width: 375, height: 667, maxTopbar: 62 },
      { width: 390, height: 844, maxTopbar: 62 },
      { width: 768, height: 1024, maxTopbar: 64 },
      { width: 844, height: 390, maxTopbar: 54 },
    ];
    const routes = ["#home", "#forms", "#data", "#compose", "#cases", "#install"];

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const hash of routes) {
        await page.goto(`/${hash}`);
        await page.waitForSelector("main");
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, `${vp.width}x${vp.height} ${hash} overflowX`).toBeLessThanOrEqual(1);

        if (hash === "#home") {
          const menuBtn = page.locator(".home-mobile-menu");
          await expect(menuBtn).toBeVisible();
          const radius = await menuBtn.evaluate((el) => parseFloat(getComputedStyle(el).borderRadius));
          expect(radius, `home menu button styled at ${vp.width}x${vp.height}`).toBeGreaterThan(0);
        } else {
          await expect(page.locator(".studio-sidebar")).toBeHidden();
          const topbarH = await page.locator(".studio-topbar").evaluate((el) => el.getBoundingClientRect().height);
          expect(topbarH, `${vp.width}x${vp.height} ${hash} topbar height`).toBeLessThanOrEqual(vp.maxTopbar);
        }
      }
    }
  });

  test("mobile overlays (AppearancePicker bottom sheet & top-docked UiCommand) and multi-option seg groups", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/#themes");
    await page.waitForSelector(".ui-ap-seg-btn");

    // No clipped segmented buttons inside UiAppearancePicker
    const clippedSegs = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>(".ui-ap-seg-btn")]
        .filter((el) => el.offsetWidth > 0 && el.scrollWidth > el.clientWidth + 2)
        .map((el) => ({ text: el.textContent?.trim(), cw: el.clientWidth, sw: el.scrollWidth })),
    );
    expect(clippedSegs).toEqual([]);

    // Mobile AppearancePicker opens as centered full-width bottom drawer with backdrop & close button
    await page.getByRole("button", { name: "快捷外观设置" }).click();
    const drawer = page.locator('.ui-dialog[data-placement="bottom"]');
    await expect(drawer).toBeVisible();
    const drawerBox = await drawer.boundingBox();
    expect(drawerBox).not.toBeNull();
    expect(drawerBox!.width).toBeGreaterThanOrEqual(360);
    expect(drawerBox!.x).toBeLessThanOrEqual(16);
    await expect(drawer.getByRole("button", { name: "关闭对话框" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(drawer).toHaveCount(0);

    // Mobile UiCommand docks near top safe area so soft keyboard won't occlude results
    await page.getByRole("button", { name: "打开全局命令面板" }).click();
    const cmdDialog = page.locator('[role="dialog"]').first();
    await expect(cmdDialog).toBeVisible();
    const cmdBox = await cmdDialog.boundingBox();
    expect(cmdBox!.y).toBeLessThanOrEqual(48);
    await page.keyboard.press("Escape");
  });

  test("core mobile craft: segmented controls, UiTextScramble non-overlap, dark auth card, case viewport default 390, stable home stage bar, and hub auto-scroll", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });

    // 1. Controls: equal-width UiSegmentedControl must not clip labels
    await page.goto("/#controls");
    await page.waitForSelector('.ui-tabs[data-variant="segment"]');
    const clippedSegBtns = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('.ui-tabs[data-variant="segment"][data-block="true"] .ui-tab')]
        .filter((el) => el.scrollWidth > el.clientWidth + 2)
        .map((el) => el.textContent?.trim()),
    );
    expect(clippedSegBtns).toEqual([]);

    // 2. Motion: UiTextScramble never overlaps replay button
    await page.goto("/#motion");
    const scrambleBtn = page.getByRole("button", { name: "重播字符解码" });
    await scrambleBtn.scrollIntoViewIfNeeded();
    const headingBox = await page.locator("h2.motion-display").first().boundingBox();
    const btnBox = await scrambleBtn.boundingBox();
    expect(headingBox!.y + headingBox!.height).toBeLessThanOrEqual(btnBox!.y + 2);

    // 3. Assets: admin console login card keeps dark surface (never white-on-white)
    await page.goto("/#assets");
    await page.waitForSelector(".ui-auth-console-card");
    const bgLuminance = await page.locator(".ui-auth-console-card").first().evaluate((el) => {
      const m = getComputedStyle(el).backgroundColor.match(/\d+/g)?.map(Number) ?? [255, 255, 255];
      return 0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2];
    });
    expect(bgLuminance).toBeLessThan(60);

    // 4. Cases detail: defaults to 390px phone viewport and iframe is visible above the fold
    await page.goto("/#cases/claude");
    const iframe = page.locator("iframe").first();
    await expect(iframe).toBeVisible();
    await expect(page.locator(".ui-viewport-caption output")).toContainText("390 × 844");
    const iframeBox = await iframe.boundingBox();
    expect(iframeBox!.y).toBeLessThan(700);

    // 5. Home stage bar stays stable height across theme switches (zero layout shift)
    await page.goto("/#home");
    const bar = page.locator(".home-stage-bar");
    await expect(bar).toBeVisible();
    const hBefore = (await bar.boundingBox())!.height;
    await page.locator(".home-stage-pack-btn", { hasText: "墨界" }).click();
    await page.waitForTimeout(150);
    const hAfter = (await bar.boundingBox())!.height;
    expect(Math.abs(hAfter - hBefore)).toBeLessThanOrEqual(2);

    // 6. Hub sub-navigation auto-scrolls active pill into view on narrow screens
    await page.goto("/#logs");
    const activePill = page.locator('.catalog-hub-pill[data-active="true"]');
    await expect(activePill).toBeVisible();
    const inView = await activePill.evaluate((el) => {
      const parent = el.parentElement!.getBoundingClientRect();
      const rect = el.getBoundingClientRect();
      return rect.left >= parent.left - 2 && rect.right <= parent.right + 2;
    });
    expect(inView).toBe(true);
  });
});
