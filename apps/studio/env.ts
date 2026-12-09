/**
 * Project ID and dataset are public identifiers (they appear in every API
 * request the website makes), so they have committed defaults. Override them
 * with SANITY_STUDIO_PROJECT_ID / SANITY_STUDIO_DATASET, e.g. for a staging dataset.
 */
export const projectId = process.env.SANITY_STUDIO_PROJECT_ID || "f24dw9q3";
export const dataset = process.env.SANITY_STUDIO_DATASET || "production";
