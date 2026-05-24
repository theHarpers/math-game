import { expect, test } from "@playwright/test";

test("home room renders as a horizontally explorable scene", async ({ page }) => {
  await enterHome(page);

  const viewport = page.locator(".room-viewport");
  const scene = page.locator(".room-scene");
  await expect(viewport).toBeVisible();
  await expect(scene).toBeVisible();

  const sizes = await viewport.evaluate((node) => ({
    clientWidth: node.clientWidth,
    scrollWidth: node.scrollWidth
  }));
  expect(sizes.scrollWidth).toBeGreaterThan(sizes.clientWidth + 200);

  await expect(page.getByRole("button", { name: "玩具角" })).toBeVisible();
  await expect(page.getByRole("button", { name: "生活区" })).toBeVisible();
  await expect(page.getByRole("button", { name: "门口" })).toBeVisible();
  await expect(page.getByRole("button", { name: "浴室角" })).toBeVisible();

  await page.getByRole("button", { name: "浴室角" }).click();
  const targetScroll = Math.max(20, Math.min(180, sizes.scrollWidth - sizes.clientWidth - 20));
  await expect.poll(() => viewport.evaluate((node) => node.scrollLeft)).toBeGreaterThan(targetScroll);

  await page.getByRole("button", { name: "玩具角" }).click();
  await expect.poll(() => viewport.evaluate((node) => node.scrollLeft)).toBeLessThan(40);
});

test("room objects remain clickable through the scene", async ({ page }) => {
  await enterHome(page);

  await page.getByRole("button", { name: "生活区" }).click();
  await page.getByRole("button", { name: "食盆" }).click();
  await expect(page.locator(".pet-actor.action-eat")).toBeVisible();
  await expect(page.locator(".modal.active")).toBeVisible();
  await page.getByRole("button", { name: "继续" }).click();

  await page.getByRole("button", { name: "玩具角" }).click();
  await page.getByRole("button", { name: "玩具箱" }).click();
  await expect(page.locator(".modal.active")).toBeVisible();
  await expect(page.getByRole("heading", { name: "玩具箱" })).toBeVisible();
});

async function enterHome(page) {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "欢迎回到宠物小镇" })).toBeVisible();

  const existingPlayer = page.locator(".player-card", { has: page.locator(".player-name") }).first();
  if (await existingPlayer.count()) {
    await existingPlayer.click();
    return;
  }

  await page.getByRole("button", { name: /新建小朋友/ }).click();
  await page.getByRole("button", { name: "进入小屋" }).click();
}
