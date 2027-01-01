import { expect, test } from "@playwright/test";

test("React Radix Dialog traps Tab/Shift+Tab focus and nested Popconfirm closes topmost layer on Escape", async ({
  page,
}) => {
  await page.goto(`${process.env.UI_EXAMPLES_URL || "http://127.0.0.1:4319"}/react/`);

  const nameInput = page.getByRole("textbox", { name: /^工作室名称/ });
  await nameInput.fill("嵌套浮层栈验证工作室");

  const previewBtn = page.getByRole("button", { name: "查看预览", exact: true });
  await previewBtn.click();

  const dialog = page.getByRole("dialog", { name: "工作室预览" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("嵌套浮层栈验证工作室", { exact: true })).toBeVisible();

  // Verify Radix Dialog focus trap keeps Tab & Shift+Tab strictly inside dialog
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press("Tab");
    const inside = await dialog.evaluate((el) => el.contains(document.activeElement));
    expect(inside).toBe(true);
  }
  await page.keyboard.press("Shift+Tab");
  expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);

  const resetTrigger = dialog.getByRole("button", { name: "重置示例草稿", exact: true });
  await resetTrigger.click();

  const popconfirm = page.getByRole("alertdialog", { name: "重置示例草稿？" });
  await expect(popconfirm).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(popconfirm).not.toBeVisible();
  await expect(dialog).toBeVisible();
  await expect(resetTrigger).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(previewBtn).toBeFocused();
  await expect(nameInput).toHaveValue("嵌套浮层栈验证工作室");
});
