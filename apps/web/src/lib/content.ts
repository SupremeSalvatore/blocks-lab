/**
 * The one entry point for content. Components and pages never know whether
 * content came from Sanity or from fixtures.
 *
 * Phase 1 ships the fixture source only. The Sanity source plugs in here in
 * Phase 2 behind the same functions and return types.
 */
import type { z } from "astro/zod";
import { BRAND_SLUGS, type BrandSlug } from "@/lib/brands";
import { loadRawBrandContent, resolveReferences } from "@/lib/content/fixtures";
import {
  navigationSchema,
  pageSchema,
  siteSettingsSchema,
  type BlockType,
  type Navigation,
  type Page,
  type PageBlock,
  type SiteSettings,
} from "@/lib/content/schema";

interface BrandContent {
  pages: Page[];
  navigation: Navigation;
  siteSettings: SiteSettings;
}

const cache = new Map<BrandSlug, BrandContent>();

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

function loadBrand(brand: BrandSlug): BrandContent {
  const cached = cache.get(brand);
  if (cached) return cached;
  const resolved = resolveReferences(brand, loadRawBrandContent(brand));
  const content: BrandContent = {
    pages: resolved.pages.map((page) => parse(`${brand} page ${page._id}`, pageSchema, page)),
    navigation: parse(`${brand} navigation`, navigationSchema, resolved.navigation),
    siteSettings: parse(`${brand} site settings`, siteSettingsSchema, resolved.siteSettings),
  };
  cache.set(brand, content);
  return content;
}

/** All pages of a brand, home first. */
export function getPages(brand: BrandSlug): Page[] {
  return [...loadBrand(brand).pages].sort(
    (a, b) => Number(b.slug === "home") - Number(a.slug === "home") || a.slug.localeCompare(b.slug),
  );
}

export function getPage(brand: BrandSlug, slug: string): Page | undefined {
  return getPages(brand).find((page) => page.slug === slug);
}

export function getNavigation(brand: BrandSlug): Navigation {
  return loadBrand(brand).navigation;
}

export function getSiteSettings(brand: BrandSlug): SiteSettings {
  return loadBrand(brand).siteSettings;
}

/** Every static route: one per page per brand. */
export function getAllPageRoutes(): { brand: BrandSlug; page: Page }[] {
  return BRAND_SLUGS.flatMap((brand) => getPages(brand).map((page) => ({ brand, page })));
}

/** First example of every block type for every brand, for /lab/blocks. */
export function getBlockExamples(): Map<BlockType, Map<BrandSlug, PageBlock>> {
  const examples = new Map<BlockType, Map<BrandSlug, PageBlock>>();
  for (const brand of BRAND_SLUGS) {
    for (const page of getPages(brand)) {
      for (const block of page.blocks) {
        const perBrand = examples.get(block._type) ?? new Map<BrandSlug, PageBlock>();
        if (!perBrand.has(brand)) perBrand.set(brand, block);
        examples.set(block._type, perBrand);
      }
    }
  }
  return examples;
}
