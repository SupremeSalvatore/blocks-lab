import { createClient } from "@sanity/client";
import { sanityConfig } from "@/lib/sanity/config";

/**
 * Build-time client. Pages are static, so every request happens during
 * `astro build`, a handful of requests per build.
 *
 * useCdn is off on purpose: builds are triggered right after a publish
 * (webhook → rebuild), and the API CDN can still serve the pre-publish
 * answer for a while, so a rebuild would ship stale content. Found when
 * the first build after seeding still saw an empty dataset for one brand.
 */
export const sanityClient = createClient({
  ...sanityConfig,
  useCdn: false,
  perspective: "published",
  token: import.meta.env.SANITY_API_READ_TOKEN || undefined,
});
