import { HOME_SLUG } from "@block-lab/content-model";
import type { BrandSlug } from "@/lib/brands";

/**
 * URL of a page. Used by both content sources; the GROQ link projection in
 * `lib/sanity/fragments.ts` builds the same shape on the Sanity side.
 */
export function pagePath(brand: BrandSlug, slug: string): string {
  return slug === HOME_SLUG ? `/${brand}/` : `/${brand}/${slug}/`;
}
