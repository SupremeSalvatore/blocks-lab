/**
 * Sanity content source. One request per brand at build time.
 * GROQ returns `null` for empty fields; the content schema uses optional
 * fields instead, so nulls are dropped before validation.
 */
import type { BrandSlug } from "@/lib/brands";
import { sanityClient } from "@/lib/sanity/client";
import { brandContentQuery } from "@/lib/sanity/queries";

export function dropNulls(value: unknown): unknown {
  if (Array.isArray(value)) return value.filter((item) => item !== null).map(dropNulls);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([, v]) => v !== null)
        .map(([k, v]) => [k, dropNulls(v)]),
    );
  }
  return value;
}

export async function fetchBrandContent(brand: BrandSlug) {
  const result = await sanityClient.fetch(brandContentQuery, { brand });
  const clean = dropNulls(result) as {
    brand?: unknown;
    pages?: unknown[];
    navigation?: unknown;
    siteSettings?: unknown;
  };
  if (!clean.pages?.length && !clean.siteSettings) {
    const { projectId, dataset } = sanityClient.config();
    throw new Error(
      `No content for brand "${brand}" in Sanity (${projectId}/${dataset}). ` +
        `Create it in the Studio, or import it with \`pnpm --filter @block-lab/studio seed:import --brand ${brand}\`, ` +
        `or build from fixtures with USE_FIXTURES=true.`,
    );
  }
  return {
    brand: clean.brand,
    pages: clean.pages ?? [],
    navigation: clean.navigation ?? { items: [] },
    siteSettings: clean.siteSettings,
  };
}
