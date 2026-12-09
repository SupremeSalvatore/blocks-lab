import { expect, test } from "@playwright/test";
import { brandSlugs } from "./routes";

test("FAQ accordion opens and closes with the keyboard", async ({ page }) => {
  await page.goto("/northwind/#faq");
  const trigger = page.locator('[data-block="faq"] [data-slot="accordion-trigger"]').first();
  const panelId = await trigger.getAttribute("aria-controls");
  expect(panelId).toBeTruthy();
  const panel = page.locator(`#${panelId}`);

  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(panel).toBeHidden();

  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(panel).toBeVisible();

  await page.keyboard.press("Space");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
});

test("demo re-skin swaps data-brand without reloading", async ({ page }) => {
  await page.goto("/northwind/");
  const button = page.locator('[data-reskin-brand="volt"]');
  await button.click();
  await expect(page.locator("html")).toHaveAttribute("data-brand", "volt");
  await expect(button).toHaveAttribute("aria-pressed", "true");
  await expect(page).toHaveURL(/\/northwind\/$/);
});

test("brand switcher links to the same page in every brand", async ({ page, isMobile }) => {
  test.skip(isMobile, "Switcher sits in the mobile menu; covered on desktop");
  await page.goto("/northwind/about/");
  const switcher = page.getByRole("navigation", { name: "Switch brand" }).first();
  for (const brand of brandSlugs) {
    await expect(switcher.locator(`a[href="/${brand}/about/"]`)).toHaveCount(1);
  }
  await expect(switcher.locator('a[aria-current="page"]')).toHaveAttribute(
    "href",
    "/northwind/about/",
  );
});

test("brand tokens change layout density, not just color", async ({ page, isMobile }) => {
  test.skip(isMobile, "Density differences show at desktop widths");
  await page.setViewportSize({ width: 1440, height: 900 });
  const columns: Record<string, number> = {};
  for (const brand of brandSlugs) {
    await page.goto(`/${brand}/`);
    columns[brand] = await page
      .locator('[data-block="featureGrid"] ul')
      .first()
      .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length);
  }
  expect(columns).toEqual({ fern: 3, nightjar: 3, northwind: 3, volt: 4 });
});
