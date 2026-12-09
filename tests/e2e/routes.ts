/**
 * Route list derived from the fixtures on disk, so a new page or brand is
 * tested automatically without editing the tests.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const fixturesDir = join(import.meta.dirname, "../../apps/web/fixtures");

export interface BrandRoute {
  brand: string;
  slug: string;
  path: string;
}

/** Brands switched off with `"live": false` in brand.json are not built, so not tested. */
const isLive = (brand: string) =>
  (JSON.parse(readFileSync(join(fixturesDir, brand, "brand.json"), "utf8")) as { live?: boolean })
    .live !== false;

export const brandSlugs = readdirSync(fixturesDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .filter(isLive)
  .sort();

export const brandRoutes: BrandRoute[] = brandSlugs.flatMap((brand) =>
  readdirSync(join(fixturesDir, brand, "pages"))
    .filter((file) => file.endsWith(".json"))
    .map((file) => {
      const page = JSON.parse(readFileSync(join(fixturesDir, brand, "pages", file), "utf8")) as {
        slug: { current: string };
      };
      const slug = page.slug.current;
      return { brand, slug, path: slug === "home" ? `/${brand}/` : `/${brand}/${slug}/` };
    }),
);

export const labRoutes = ["/", "/lab/blocks/", "/lab/tokens/"];
