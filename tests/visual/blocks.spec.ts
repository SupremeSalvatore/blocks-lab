import { expect, test } from "@playwright/test";
import { brandSlugs } from "../e2e/routes";

test("every block in every brand matches its baseline", async ({ page }) => {
  await page.goto("/lab/blocks/");
  await page.evaluate(() => document.fonts.ready);
  const sections = page.locator("section[id^='lab-']");
  const count = await sections.count();
  expect(count).toBeGreaterThan(0);

  for (let i = 0; i < count; i++) {
    const section = sections.nth(i);
    const blockType = (await section.getAttribute("id"))!.replace("lab-", "");
    for (const brand of brandSlugs) {
      const column = section.locator(`[data-lab-brand="${brand}"]`);
      await column.scrollIntoViewIfNeeded();
      await expect
        .soft(column, `${blockType} / ${brand}`)
        .toHaveScreenshot(`${blockType}-${brand}.png`);
    }
  }
});
