/**
 * Content shapes as the web app receives them (the "query result" shape).
 *
 * Phase 1: fixtures are validated against these schemas at build time.
 * Phase 2: the Sanity GROQ fragments project to this same shape, and TypeGen
 * types are checked against it, so components never care where content came from.
 */
import { z } from "astro/zod";
import {
  CTA_TONES,
  FEATURE_ICONS,
  HERO_LAYOUTS,
  LIMITS,
  SPACING_OPTIONS,
} from "@block-lab/content-model";

export { FEATURE_ICONS };

const key = z.string().min(1);

export const linkSchema = z.object({
  label: z.string().min(1).max(LIMITS.linkLabel),
  href: z.string().min(1),
  external: z.boolean(),
});

export const imageSchema = z.object({
  src: z.string().min(1),
  alt: z.string().min(1, "Alt text is required on every image"),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

const spacing = z.enum(SPACING_OPTIONS);

export const blockSettingsSchema = z.object({
  anchor: z
    .string()
    .regex(/^[a-z0-9-]+$/, "Anchor IDs are lowercase kebab-case")
    .optional(),
  spacingTop: spacing.default("default"),
  spacingBottom: spacing.default("default"),
  hidden: z.boolean().default(false),
});

const block = <T extends string, S extends z.ZodRawShape>(type: T, shape: S) =>
  z.object({
    _type: z.literal(type),
    _key: key,
    settings: blockSettingsSchema.default({
      spacingTop: "default",
      spacingBottom: "default",
      hidden: false,
    }),
    ...shape,
  });

export const heroSchema = block("hero", {
  heading: z.string().min(1).max(LIMITS.heading),
  subheading: z.string().max(LIMITS.subheading).optional(),
  image: imageSchema.optional(),
  primaryCta: linkSchema.optional(),
  secondaryCta: linkSchema.optional(),
  layout: z.enum(HERO_LAYOUTS).default("centered"),
});

export const featureGridSchema = block("featureGrid", {
  heading: z.string().min(1).max(LIMITS.heading),
  intro: z.string().max(LIMITS.intro).optional(),
  features: z
    .array(
      z.object({
        _key: key,
        icon: z.enum(FEATURE_ICONS),
        title: z.string().min(1).max(LIMITS.featureTitle),
        text: z.string().min(1).max(LIMITS.featureText),
      }),
    )
    .min(2)
    .max(12),
});

export const logoCloudSchema = block("logoCloud", {
  heading: z.string().max(LIMITS.heading).optional(),
  marquee: z.boolean().default(false),
  logos: z
    .array(z.object({ _key: key, name: z.string().min(1), image: imageSchema }))
    .min(3)
    .max(12),
});

export const testimonialSchema = z.object({
  _id: z.string().min(1),
  quote: z.string().min(1).max(LIMITS.quote),
  author: z.string().min(1),
  role: z.string().optional(),
  company: z.string().optional(),
});

export const testimonialsSchema = block("testimonials", {
  heading: z.string().min(1).max(LIMITS.heading),
  testimonials: z.array(testimonialSchema).min(1).max(6),
});

export const statsSchema = block("stats", {
  heading: z.string().max(LIMITS.heading).optional(),
  stats: z
    .array(
      z.object({
        _key: key,
        value: z.string().min(1).max(LIMITS.statValue),
        label: z.string().min(1).max(LIMITS.statLabel),
      }),
    )
    .min(2)
    .max(6),
});

export const faqSchema = block("faq", {
  heading: z.string().min(1).max(LIMITS.heading),
  items: z
    .array(
      z.object({
        _key: key,
        question: z.string().min(1).max(LIMITS.question),
        answer: z.string().min(1).max(LIMITS.answer),
      }),
    )
    .min(1),
});

export const ctaSchema = block("cta", {
  heading: z.string().min(1).max(LIMITS.heading),
  text: z.string().max(LIMITS.intro).optional(),
  cta: linkSchema,
  tone: z.enum(CTA_TONES).default("default"),
});

export const pageBlockSchema = z.discriminatedUnion("_type", [
  heroSchema,
  featureGridSchema,
  logoCloudSchema,
  testimonialsSchema,
  statsSchema,
  faqSchema,
  ctaSchema,
]);

/** Brand identity from the CMS. The brand's look (tokens, fonts) stays in code. */
export const brandInfoSchema = z.object({
  name: z.string().min(1).max(LIMITS.brandName),
  /** Off hides the brand from the site. Missing counts as on. */
  live: z.boolean().default(true),
});

export const seoSchema = z.object({
  title: z.string().min(1).max(LIMITS.seoTitle),
  description: z.string().min(1).max(LIMITS.seoDescription),
});

export const pageSchema = z.object({
  _id: z.string().min(1),
  title: z.string().min(1),
  slug: z.string().min(1),
  path: z.string().startsWith("/"),
  seo: seoSchema,
  blocks: z.array(pageBlockSchema),
});

export type NavItem = z.infer<typeof linkSchema> & { children: NavItem[] };

export const navItemSchema: z.ZodType<NavItem> = linkSchema.extend({
  children: z.lazy(() => z.array(navItemSchema).max(8)),
});

export const navigationSchema = z.object({
  items: z.array(navItemSchema).max(8),
});

export const siteSettingsSchema = z.object({
  announcement: z
    .object({ text: z.string().min(1).max(LIMITS.announcement), link: linkSchema.optional() })
    .optional(),
  tagline: z.string().min(1).max(LIMITS.tagline),
  footerLinks: z.array(linkSchema).max(12),
  social: z.array(linkSchema).max(6),
});

export type Link = z.infer<typeof linkSchema>;
export type ImageData = z.infer<typeof imageSchema>;
export type BlockSettings = z.infer<typeof blockSettingsSchema>;
export type HeroBlock = z.infer<typeof heroSchema>;
export type FeatureGridBlock = z.infer<typeof featureGridSchema>;
export type LogoCloudBlock = z.infer<typeof logoCloudSchema>;
export type TestimonialsBlock = z.infer<typeof testimonialsSchema>;
export type StatsBlock = z.infer<typeof statsSchema>;
export type FaqBlock = z.infer<typeof faqSchema>;
export type CtaBlock = z.infer<typeof ctaSchema>;
export type PageBlock = z.infer<typeof pageBlockSchema>;
export type BlockType = PageBlock["_type"];
export type BrandInfo = z.infer<typeof brandInfoSchema>;
export type Page = z.infer<typeof pageSchema>;
export type Navigation = z.infer<typeof navigationSchema>;
export type SiteSettings = z.infer<typeof siteSettingsSchema>;
export type FeatureIcon = (typeof FEATURE_ICONS)[number];
