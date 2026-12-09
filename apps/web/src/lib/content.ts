/**
 * The one entry point for content. Components and pages never know whether
 * content came from Sanity or from fixtures: both sources return the same
 * shape, and both are validated against lib/content/schema.ts.
 *
 * Source: fixtures when USE_FIXTURES=true (offline demos, tests), Sanity otherwise.
 */
import type { z } from "astro/zod";
import { BRAND_SLUGS, type BrandSlug } from "@/lib/brands";
import { loadRawBrandContent, resolveReferences } from "@/lib/content/fixtures";
import { fetchBrandContent } from "@/lib/content/sanity";
import {
  brandInfoSchema,
  navigationSchema,
  pageSchema,
  siteSettingsSchema,
  type BlockType,
  type BrandInfo,
  type Navigation,
  type Page,
  type PageBlock,
  type SiteSettings,
} from "@/lib/content/schema";

interface BrandContent {
  brand: BrandInfo;
  pages: Page[];
  navigation: Navigation;
  siteSettings: SiteSettings;
}

export const contentSource: "fixtures" | "sanity" =
  import.meta.env.USE_FIXTURES === "true" ? "fixtures" : "sanity";

const cache = new Map<BrandSlug, Promise<BrandContent>>();

function parse<T>(label: string, schema: z.ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`)
      .join("\n");
    throw new Error(`Invalid content in ${label}:\n${details}`);
  }
  return result.data;
}

async function fetchRaw(brand: BrandSlug) {
  return contentSource === "fixtures"
    ? resolveReferences(brand, loadRawBrandContent(brand))
    : fetchBrandContent(brand);
}

async function parseBrand(brand: BrandSlug): Promise<BrandContent> {
  const raw = await fetchRaw(brand);
  const label = `${brand} (${contentSource})`;
  return {
    brand: parse(`${label} brand`, brandInfoSchema, raw.brand),
    pages: raw.pages.map((page, i) => parse(`${label} page #${i}`, pageSchema, page)),
    navigation: parse(`${label} navigation`, navigationSchema, raw.navigation),
    siteSettings: parse(`${label} site settings`, siteSettingsSchema, raw.siteSettings),
  };
}

/** Loads and validates a brand's content once per build. */
function loadBrand(brand: BrandSlug): Promise<BrandContent> {
  let content = cache.get(brand);
  if (!content) {
    content = parseBrand(brand);
    cache.set(brand, content);
  }
  return content;
}

/** The brand's display name, edited in the CMS (the brand document). */
export async function getBrandName(brand: BrandSlug): Promise<string> {
  return (await loadBrand(brand)).brand.name;
}

/** Display names of every brand, for switchers and overviews. */
export async function getBrandNames(): Promise<Record<BrandSlug, string>> {
  const names = await Promise.all(
    BRAND_SLUGS.map(async (slug) => [slug, await getBrandName(slug)]),
  );
  return Object.fromEntries(names) as Record<BrandSlug, string>;
}

export async function getPages(brand: BrandSlug): Promise<Page[]> {
  return [...(await loadBrand(brand)).pages].sort(
    (a, b) => Number(b.slug === "home") - Number(a.slug === "home") || a.slug.localeCompare(b.slug),
  );
}

export async function getPage(brand: BrandSlug, slug: string): Promise<Page | undefined> {
  return (await getPages(brand)).find((page) => page.slug === slug);
}

export async function getNavigation(brand: BrandSlug): Promise<Navigation> {
  return (await loadBrand(brand)).navigation;
}

export async function getSiteSettings(brand: BrandSlug): Promise<SiteSettings> {
  return (await loadBrand(brand)).siteSettings;
}

/** Every static route: one per page per brand. */
export async function getAllPageRoutes(): Promise<{ brand: BrandSlug; page: Page }[]> {
  const perBrand = await Promise.all(
    BRAND_SLUGS.map(async (brand) => (await getPages(brand)).map((page) => ({ brand, page }))),
  );
  return perBrand.flat();
}

/** First example of every block type for every brand, for /lab/blocks. */
export async function getBlockExamples(): Promise<Map<BlockType, Map<BrandSlug, PageBlock>>> {
  const examples = new Map<BlockType, Map<BrandSlug, PageBlock>>();
  for (const brand of BRAND_SLUGS) {
    for (const page of await getPages(brand)) {
      for (const block of page.blocks) {
        const perBrand = examples.get(block._type) ?? new Map<BrandSlug, PageBlock>();
        if (!perBrand.has(brand)) perBrand.set(brand, block);
        examples.set(block._type, perBrand);
      }
    }
  }
  return examples;
}
