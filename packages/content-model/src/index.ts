/**
 * The constrained choices editors get. The Studio builds its options from these,
 * and the web app validates content against them. Change them here, once.
 */

export const BLOCK_TYPES = [
  "hero",
  "featureGrid",
  "logoCloud",
  "testimonials",
  "stats",
  "faq",
  "cta",
] as const;
export type BlockTypeName = (typeof BLOCK_TYPES)[number];

export const FEATURE_ICONS = [
  "coffee",
  "leaf",
  "zap",
  "shield",
  "chart-line",
  "heart",
  "clock",
  "sparkles",
  "globe",
  "users",
  "lock",
] as const;
export type FeatureIconName = (typeof FEATURE_ICONS)[number];

export const SPACING_OPTIONS = ["none", "default", "large"] as const;
export const HERO_LAYOUTS = ["centered", "split"] as const;
export const CTA_TONES = ["default", "inverted"] as const;
export const LINK_TYPES = ["internal", "external"] as const;

/** Max lengths: validation is documentation (README, modeling principle 5). */
export const LIMITS = {
  brandName: 60,
  heading: 80,
  subheading: 220,
  intro: 240,
  featureTitle: 60,
  featureText: 240,
  linkLabel: 40,
  seoTitle: 70,
  seoDescription: 160,
  quote: 400,
  question: 160,
  answer: 1200,
  statValue: 12,
  statLabel: 60,
  announcement: 120,
  tagline: 160,
} as const;

/** The home page's slug. Its URL is /<brand>/ rather than /<brand>/home/. */
export const HOME_SLUG = "home";
