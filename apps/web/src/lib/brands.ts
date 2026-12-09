/**
 * Brand registry. The only place that lists brands in code.
 * Visual differences live in styles/brands/*.css; this file holds the slug and font wiring.
 * The display name is content: editors change it on the brand document in Sanity
 * (read it with getBrandName / getBrandNames from lib/content).
 */
import type { Font } from "astro:assets";
import type { ComponentProps } from "astro/types";

/** CSS variables declared in astro.config.mjs `fonts`. Typed, so a typo fails the build. */
export type FontVariable = ComponentProps<typeof Font>["cssVariable"];

export const BRAND_SLUGS = ["northwind", "volt", "fern", "nightjar"] as const;
export type BrandSlug = (typeof BRAND_SLUGS)[number];

export interface Brand {
  slug: BrandSlug;
  /** Short design descriptor for the landing page. */
  personality: string;
  /** CSS variables created by the Astro Fonts API (see astro.config.mjs). */
  fonts: { heading: FontVariable; body: FontVariable };
}

export const brands: Record<BrandSlug, Brand> = {
  northwind: {
    slug: "northwind",
    personality: "Warm, editorial, airy",
    fonts: { heading: "--font-merriweather", body: "--font-inter" },
  },
  volt: {
    slug: "volt",
    personality: "Sharp, technical, dense",
    fonts: { heading: "--font-space-grotesk", body: "--font-inter" },
  },
  fern: {
    slug: "fern",
    personality: "Calm, friendly, balanced",
    fonts: { heading: "--font-montserrat", body: "--font-montserrat" },
  },
  nightjar: {
    slug: "nightjar",
    personality: "Nocturnal, bold, airy",
    fonts: { heading: "--font-bricolage-grotesque", body: "--font-inter" },
  },
};

export const brandList: Brand[] = BRAND_SLUGS.map((slug) => brands[slug]);

/** Brands whose brand document is switched on in the CMS. A missing value counts as on. */
export function keepLive<T extends { slug: BrandSlug }>(
  list: readonly T[],
  live: Partial<Record<BrandSlug, boolean>>,
): T[] {
  return list.filter((brand) => live[brand.slug] !== false);
}

export function isBrandSlug(value: string | undefined): value is BrandSlug {
  return BRAND_SLUGS.includes(value as BrandSlug);
}
