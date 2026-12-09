/**
 * Shared GROQ projections. Every query projects to the shape in
 * lib/content/schema.ts, so the web app never sees raw Sanity documents.
 */

/** Page path for a page reference: /<brand>/ for home, /<brand>/<slug>/ otherwise. */
const pagePath = /* groq */ `select(
  internal->slug.current == "home" => "/" + internal->brand->slug.current + "/",
  "/" + internal->brand->slug.current + "/" + internal->slug.current + "/"
)`;

export const linkFragment = /* groq */ `
  label,
  "href": select(linkType == "internal" => ${pagePath}, external),
  "external": linkType == "external" && string::startsWith(external, "http")
`;

export const imageFragment = /* groq */ `
  "src": asset->url,
  alt,
  "width": asset->metadata.dimensions.width,
  "height": asset->metadata.dimensions.height
`;
