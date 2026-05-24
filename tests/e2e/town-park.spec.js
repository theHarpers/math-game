import { expect, test } from "@playwright/test";

test("town map is a street scene and can enter the park scene", async ({ page }) => {
  await enterHome(page);

  await page.getByRole("button", { name: "出门" }).click();

  await expect(page.getByRole("heading", { name: "小镇街道" })).toBeVisible();
  await expect(page.locator(".town-scene")).toBeVisible();
  await expect(page.locator(".map-place.park")).toBeVisible();
  await expect(page.locator(".town-pet")).toBeVisible();
  await expect(page.locator(".map-building").first()).toBeVisible();
  const petBox = await page.locator(".town-pet-scale").boundingBox();
  expect(petBox.height).toBeLessThan(100);
  const petLeft = await page.locator(".town-pet").evaluate((node) => Number.parseFloat(getComputedStyle(node).left));
  await page.locator(".town-scene").evaluate((scene) => {
    const rect = scene.getBoundingClientRect();
    const viewport = scene.parentElement;
    const targetX = viewport.scrollLeft + Math.min(360, viewport.clientWidth - 40);
    scene.dispatchEvent(new MouseEvent("click", {
      bubbles: true,
      clientX: rect.left + targetX,
      clientY: rect.top + 610
    }));
  });
  await expect.poll(async () => {
    const nextLeft = await page.locator(".town-pet").evaluate((node) => Number.parseFloat(getComputedStyle(node).left));
    return Math.abs(nextLeft - petLeft);
  }).toBeGreaterThan(40);

  const townSize = await page.locator(".town-viewport").evaluate((node) => ({
    clientWidth: node.clientWidth,
    scrollWidth: node.scrollWidth
  }));
  expect(townSize.scrollWidth).toBeGreaterThan(townSize.clientWidth);

  await page.locator(".town-dock").getByRole("button", { name: /食品店/ }).click();
  await expect(page.getByRole("heading", { name: "食品店" })).toBeVisible();
  await expect(page.getByRole("dialog", { name: "食品店商品" })).toBeVisible();
  await expect(page.locator(".food-option").first().locator("img")).toBeVisible();
  await expect(page.locator(".shop-clerk img")).toBeVisible();
  await page.getByRole("button", { name: "回到街道" }).click();

  await page.locator(".town-dock").getByRole("button", { name: /打工站/ }).click();
  await expect(page.getByRole("heading", { name: "打工站" })).toBeVisible();
  await expect(page.getByRole("dialog", { name: "打工站任务" })).toBeVisible();
  await expect(page.locator(".work-desk-scene")).toBeVisible();
  await page.getByRole("button", { name: "回到街道" }).click();

  await page.locator(".town-dock").getByRole("button", { name: /玩具店/ }).click();
  await expect(page.getByRole("heading", { name: "玩具店" })).toBeVisible();
  await expect(page.getByRole("dialog", { name: "玩具店商品" })).toBeVisible();
  await expect(page.locator(".toy-display")).toBeVisible();
  await page.getByRole("button", { name: "回到街道" }).click();

  await page.locator(".town-dock").getByRole("button", { name: /宠物中心/ }).click();
  await expect(page.getByRole("heading", { name: "宠物中心" })).toBeVisible();
  await expect(page.getByRole("dialog", { name: "宠物中心" })).toBeVisible();
  await expect(page.locator(".center-incubator")).toBeVisible();
  await page.getByRole("button", { name: "回到街道" }).click();

  await page.locator(".town-dock").getByRole("button", { name: /公园/ }).click();
  await expect(page.getByRole("heading", { name: "🌳 小镇公园" })).toBeVisible();
  await expect(page.locator(".park-scene")).toBeVisible();
  await expect(page.locator(".park-object.route-sign")).toBeVisible();
  await expect(page.locator(".park-object.fruit-tree")).toBeVisible();
  await expect(page.getByRole("dialog", { name: "公园活动" })).toBeVisible();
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
