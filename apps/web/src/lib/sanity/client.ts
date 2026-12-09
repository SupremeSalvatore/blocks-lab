import { createClient } from "@sanity/client";
import { sanityConfig } from "@/lib/sanity/config";

/**
 * Build-time client. Pages are static, so every request happens during
 * `astro build`; the CDN is fine and only published content is read.
 */
export const sanityClient = createClient({
  ...sanityConfig,
  useCdn: true,
  perspective: "published",
  token: import.meta.env.SANITY_API_READ_TOKEN || undefined,
});
