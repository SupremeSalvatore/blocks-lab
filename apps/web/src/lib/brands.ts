/**
 * Brand registry. The only place that lists brands in code.
 * Visual differences live in styles/brands/*.css; this file holds identity and font wiring.
 */
import type { Font } from "astro:assets";
import type { ComponentProps } from "astro/types";

/** CSS variables declared in astro.config.mjs `fonts`. Typed, so a typo fails the build. */
export type FontVariable = ComponentProps<typeof Font>["cssVariable"];

export const BRAND_SLUGS = ["northwind", "volt", "fern"] as const;
export type BrandSlug = (typeof BRAND_SLUGS)[number];

export interface Brand {
  slug: BrandSlug;
  name: string;
  personality: string;
  /** CSS variables created by the Astro Fonts API (see astro.config.mjs). */
  fonts: { heading: FontVariable; body: FontVariable };
}

export const brands: Record<BrandSlug, Brand> = {
  northwind: {
    slug: "northwind",
    name: "Northwind Coffee",
    personality: "Warm, editorial, airy",
    fonts: { heading: "--font-merriweather", body: "--font-inter" },
  },
  volt: {
    slug: "volt",
    name: "Volt Fintech",
    personality: "Sharp, technical, dense",
    fonts: { heading: "--font-space-grotesk", body: "--font-inter" },
  },
  fern: {
    slug: "fern",
    name: "Fern Health",
    personality: "Calm, friendly, balanced",
    fonts: { heading: "--font-montserrat", body: "--font-montserrat" },
  },
};

export const brandList: Brand[] = BRAND_SLUGS.map((slug) => brands[slug]);

export function isBrandSlug(value: string | undefined): value is BrandSlug {
  return BRAND_SLUGS.includes(value as BrandSlug);
}
