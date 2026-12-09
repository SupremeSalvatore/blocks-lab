import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { brandRoutes, labRoutes } from "./routes";

async function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  return errors;
}

async function expectNoAxeViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  const summary = results.violations.map(
    (v) =>
      `${v.id} (${v.impact}): ${v.help}\n    ${v.nodes.map((n) => n.target.join(" ")).join("\n    ")}`,
  );
  expect(summary, "axe violations").toEqual([]);
}

for (const route of brandRoutes) {
  test.describe(`${route.brand} ${route.slug}`, () => {
    test("renders with the right brand, one h1 and no errors", async ({ page }) => {
      const errors = await collectErrors(page);
      const response = await page.goto(route.path);
      expect(response?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("data-brand", route.brand);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page).toHaveTitle(/.+/);
      expect(await page.locator('meta[name="description"]').getAttribute("content")).toBeTruthy();
      expect(errors).toEqual([]);
    });

    test("every image has alt, width and height; only the first hero image is eager", async ({
      page,
    }) => {
      await page.goto(route.path);
      const images = await page.locator("main img").evaluateAll((imgs) =>
        imgs.map((img) => ({
          src: img.getAttribute("src"),
          alt: img.getAttribute("alt"),
          width: img.getAttribute("width"),
          height: img.getAttribute("height"),
          loading: img.getAttribute("loading"),
          fetchpriority: img.getAttribute("fetchpriority"),
        })),
      );
      expect(images.length).toBeGreaterThan(0);
      for (const img of images) {
        expect(img.alt, `alt on ${img.src}`).toBeTruthy();
        expect(Number(img.width), `width on ${img.src}`).toBeGreaterThan(0);
        expect(Number(img.height), `height on ${img.src}`).toBeGreaterThan(0);
      }
      const eager = images.filter((img) => img.loading === "eager");
      expect(eager.length).toBeLessThanOrEqual(1);
      for (const img of eager) expect(img.fetchpriority).toBe("high");
      const highPriority = images.filter((img) => img.fetchpriority === "high");
      expect(highPriority).toEqual(eager);
    });

    test("passes axe (WCAG 2.2 AA)", async ({ page }) => {
      await page.goto(route.path);
      await expectNoAxeViolations(page);
    });
  });
}

for (const path of labRoutes) {
  test(`${path} renders and passes axe`, async ({ page }) => {
    const errors = await collectErrors(page);
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    await expectNoAxeViolations(page);
    expect(errors).toEqual([]);
  });
}
