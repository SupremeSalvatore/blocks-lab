/**
 * Project ID and dataset are public identifiers (visible in every API request),
 * so they have committed defaults. Override via PUBLIC_SANITY_PROJECT_ID /
 * PUBLIC_SANITY_DATASET. A read token is only needed if the dataset is private.
 */
export const sanityConfig = {
  projectId: import.meta.env.PUBLIC_SANITY_PROJECT_ID || "f24dw9q3",
  dataset: import.meta.env.PUBLIC_SANITY_DATASET || "production",
  apiVersion: "2026-01-01",
} as const;
