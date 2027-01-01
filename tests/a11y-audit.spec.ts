import { test, expect } from "@playwright/test";

interface RouteAuditResult {
  hasH1: boolean;
  headingJumps: Array<{ prev: number; current: number; text: string }>;
  orphanedInputs: Array<{ tag: string; type: string; id: string }>;
  namelessButtons: Array<{ className: string; html: string }>;
  overflowX: number;
  pageHeight: number;
}

async function inspectPageA11y(page: import("@playwright/test").Page): Promise<RouteAuditResult> {
  return page.evaluate(() => {
    const isVisible = (el: Element) => {
      const style = getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden") return false;
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    };

    const headings = Array.from(document.querySelectorAll("h1, h2, h3, h4, h5, h6")).filter(
      (h) => isVisible(h) && !h.closest("[aria-hidden='true']"),
    );
    const hasH1 = headings.some((h) => h.tagName === "H1");
    const headingJumps: Array<{ prev: number; current: number; text: string }> = [];
    let prevLevel = 0;
    for (const h of headings) {
      const level = Number(h.tagName.slice(1));
      if (prevLevel > 0 && level - prevLevel > 1) {
        headingJumps.push({
          prev: prevLevel,
          current: level,
          text: (h.textContent || "").trim().slice(0, 60),
        });
      }
      prevLevel = level;
    }

    const orphanedInputs: Array<{ tag: string; type: string; id: string }> = [];
    for (const el of Array.from(document.querySelectorAll("input, select, textarea"))) {
      if (!isVisible(el) || el.getAttribute("type") === "hidden" || el.closest("[aria-hidden='true']")) continue;
      if (el.getAttribute("aria-label") || el.getAttribute("aria-labelledby") || el.getAttribute("title")) {
        continue;
      }
      const id = el.getAttribute("id");
      const hasForLabel = id ? Boolean(document.querySelector(`label[for="${CSS.escape(id)}"]`)) : false;
      const wrappedInLabel = Boolean(el.closest("label"));
      if (!hasForLabel && !wrappedInLabel) {
        orphanedInputs.push({
          tag: el.tagName.toLowerCase(),
          type: el.getAttribute("type") || "",
          id: id || "",
        });
      }
    }

    const namelessButtons: Array<{ className: string; html: string }> = [];
    for (const btn of Array.from(document.querySelectorAll("button"))) {
      if (!isVisible(btn) || btn.closest("[aria-hidden='true']")) continue;
      const text = (btn.textContent || "").replace(/\s+/g, " ").trim();
      const aria = btn.getAttribute("aria-label") || btn.getAttribute("aria-labelledby") || btn.getAttribute("title");
      if (!text && !aria) {
        namelessButtons.push({
          className: btn.className,
          html: btn.outerHTML.slice(0, 120),
        });
      }
    }

    return {
      hasH1,
      headingJumps,
      orphanedInputs,
      namelessButtons,
      overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      pageHeight: document.documentElement.scrollHeight,
    };
  });
}

test("automated a11y audit passes across overview, cases, and motion routes on desktop and mobile", async ({
  page,
}) => {
  test.setTimeout(90000);
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });

  // 1680px wide screen: verify no wasted lateral gray gutters, compact single-line header, and OHLAO avatar
  await page.setViewportSize({ width: 1680, height: 950 });
  await page.goto("/#overview", { waitUntil: "networkidle" });
  await page.locator(".profile-row .ui-avatar").waitFor({ state: "visible" });
  const wideLayout = await page.evaluate(() => {
    const body = document.querySelector(".studio-body") as HTMLElement | null;
    const main = document.querySelector("#main-content") as HTMLElement | null;
    const heading = document.querySelector(".page-heading") as HTMLElement | null;
    const topbar = document.querySelector(".studio-topbar") as HTMLElement | null;
    const avatar = document.querySelector(".profile-row .ui-avatar") as HTMLElement | null;
    if (!body || !main || !heading || !topbar || !avatar) return null;
    return {
      bodyWidth: body.getBoundingClientRect().width,
      mainWidth: main.getBoundingClientRect().width,
      headingHeight: heading.getBoundingClientRect().height,
      topbarHeight: topbar.getBoundingClientRect().height,
      avatarText: (avatar.textContent || "").trim(),
    };
  });
  expect(wideLayout).not.toBeNull();
  expect(wideLayout!.mainWidth).toBeGreaterThanOrEqual(wideLayout!.bodyWidth * 0.96);
  expect(wideLayout!.headingHeight).toBeLessThanOrEqual(56);
  expect(wideLayout!.topbarHeight).toBeLessThanOrEqual(54);
  expect(wideLayout!.avatarText).toBe("CU");
  const rootScrollbarAttrs = await page.evaluate(() => ({
    autohide: document.documentElement.dataset.uiScrollbarAutohide,
    mode: document.documentElement.dataset.uiMode,
  }));
  expect(rootScrollbarAttrs.autohide).toBe("true");
  expect(rootScrollbarAttrs.mode).toBe("light");
  await expect(
    page.getByRole("group", { name: "视觉语言" }).getByRole("button", { name: /归档风格/ }),
  ).toHaveCount(0);

  for (const hash of [
    "/",
    "/#overview",
    "/#component/UiSankeyChart",
    "/#forms",
    "/#navigation",
    "/#data",
    "/#overlays",
    "/#blocks",
    "/#workbench",
    "/#cases",
    "/#ai",
    "/#agent",
    "/#themes",
    "/#motion",
    "/#craft",
    "/#assets",
    "/#optical",
  ]) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(hash, { waitUntil: "networkidle" });
    await page.locator("#main-content h1").first().waitFor({ state: "visible" });
    const desktopAudit = await inspectPageA11y(page);
    expect(desktopAudit.hasH1, `${hash} missing h1`).toBe(true);
    expect(desktopAudit.headingJumps, `${hash} heading jumps`).toEqual([]);
    expect(desktopAudit.orphanedInputs, `${hash} orphaned inputs`).toEqual([]);
    expect(desktopAudit.namelessButtons, `${hash} nameless buttons`).toEqual([]);
    expect(desktopAudit.overflowX, `${hash} desktop overflow`).toBeLessThanOrEqual(1);

    if (["/#overview", "/#forms", "/#navigation", "/#overlays"].includes(hash)) {
      await page.locator(".overview-grid, .demo-grid").first().waitFor({ state: "visible" });
      const halfRowGaps = await page.evaluate(() => {
        const gaps: string[] = [];
        for (const grid of Array.from(document.querySelectorAll(".overview-grid, .demo-grid"))) {
          const gridRect = grid.getBoundingClientRect();
          const kids = Array.from(grid.children).filter(
            (el) => !el.classList.contains("ui-sr-only") && getComputedStyle(el).display !== "none",
          );
          const rows: HTMLElement[][] = [];
          for (const kid of kids) {
            const rect = kid.getBoundingClientRect();
            const row = rows.find((r) => Math.abs(r[0].getBoundingClientRect().top - rect.top) < 8);
            if (row) row.push(kid as HTMLElement);
            else rows.push([kid as HTMLElement]);
          }
          for (const row of rows) {
            if (row.length === 1 && row[0].getBoundingClientRect().width < gridRect.width * 0.6) {
              gaps.push(row[0].textContent?.slice(0, 30) || row[0].className);
            }
          }
        }
        return gaps;
      });
      expect(halfRowGaps, `${hash} half-row grid holes`).toEqual([]);
    }

    if (hash === "/#data") {
      const maxTableRadius = await page.evaluate(() => {
        const radii = Array.from(document.querySelectorAll(".ui-table-scroll")).map((el) =>
          parseFloat(getComputedStyle(el).borderTopLeftRadius || "0"),
        );
        return radii.length ? Math.max(...radii) : 0;
      });
      expect(maxTableRadius).toBeLessThanOrEqual(14);
    }

    if (hash === "/#forms") {
      const drawerTrigger = page.getByRole("button", { name: /^导出接口/ });
      await expect(drawerTrigger).toBeVisible();
      await drawerTrigger.click();
      const drawer = page.getByRole("dialog", { name: /导出与接口/ });
      await expect(drawer).toBeVisible();
      await expect(drawer.getByRole("table")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(drawer).toBeHidden();
      await expect(drawerTrigger).toBeFocused();
    }

    await page.setViewportSize({ width: 390, height: 844 });
    const mobileAudit = await inspectPageA11y(page);
    expect(mobileAudit.overflowX, `${hash} mobile overflow`).toBeLessThanOrEqual(1);
  }

  // Test KitesMotion micro-interaction primitives interactive semantics on #craft
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#craft", { waitUntil: "networkidle" });
  const cordSwitch = page.getByRole("switch", { name: "环境光开关" });
  await expect(cordSwitch).toHaveAttribute("aria-checked", "true");
  await cordSwitch.click();
  await expect(cordSwitch).toHaveAttribute("aria-checked", "false");

  const elasticSlider = page.getByRole("slider", {
    name: /弹性阻尼调节/,
  });
  await expect(elasticSlider).toHaveValue("68");

  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});

test("keyboard paths: tab reaches visible focus, landmarks labelled, Escape is safe", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#overview", { waitUntil: "networkidle" });
  // Landmarks exist for screen-reader navigation.
  const landmarks = await page.evaluate(() =>
    Array.from(document.querySelectorAll("nav, main, header, [role='navigation'], [role='main']")).length,
  );
  expect(landmarks).toBeGreaterThan(0);
  // Tabbing lands on visible, focusable elements (no focus black holes).
  let focusedVisible = 0;
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    const ok = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return false;
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    });
    if (ok) focusedVisible++;
  }
  expect(focusedVisible).toBeGreaterThanOrEqual(6);
  // Escape with nothing open must not error or blank the page.
  await page.keyboard.press("Escape");
  await expect(page.locator("body")).toBeVisible();
});
