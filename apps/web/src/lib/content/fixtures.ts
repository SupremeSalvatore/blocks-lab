/**
 * Fixture content source (USE_FIXTURES=true, and the default while no Sanity
 * project is configured).
 *
 * Fixtures are stored the way Sanity stores documents: pages reference other
 * pages and testimonials by `_ref`. This module resolves those references the
 * way the GROQ query will (`->`), so both sources return the same shape.
 */
import type { BrandSlug } from "@/lib/brands";
import { pagePath } from "@/lib/routes";

type Ref = { _ref: string };
type RawLink = { label: string; internal?: Ref; external?: string };
type RawNavItem = RawLink & { children?: RawNavItem[] };
type RawDoc = Record<string, unknown> & { _id: string; _type: string };

export interface RawBrandContent {
  brand: RawDoc;
  pages: RawDoc[];
  testimonials: RawDoc[];
  navigation: { items: RawNavItem[] };
  siteSettings: Record<string, unknown>;
}

const files = import.meta.glob<unknown>("/fixtures/*/**/*.json", {
  eager: true,
  import: "default",
});

function filesFor(brand: BrandSlug, pattern: RegExp): unknown[] {
  return Object.entries(files)
    .filter(([path]) => path.startsWith(`/fixtures/${brand}/`) && pattern.test(path))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, value]) => value);
}

export function loadRawBrandContent(brand: BrandSlug): RawBrandContent {
  const [navigation] = filesFor(brand, /\/navigation\.json$/);
  const [siteSettings] = filesFor(brand, /\/site-settings\.json$/);
  const [testimonials] = filesFor(brand, /\/testimonials\.json$/);
  const [brandDoc] = filesFor(brand, /\/brand\.json$/);
  if (!navigation || !siteSettings || !testimonials || !brandDoc) {
    throw new Error(
      `Fixtures for "${brand}" need brand.json, navigation.json, site-settings.json and testimonials.json`,
    );
  }
  return {
    brand: brandDoc as RawDoc,
    pages: filesFor(brand, /\/pages\/[^/]+\.json$/) as RawDoc[],
    testimonials: testimonials as RawDoc[],
    navigation: navigation as RawBrandContent["navigation"],
    siteSettings: siteSettings as Record<string, unknown>,
  };
}

/** Recursively replaces references with what GROQ would project. */
export function resolveReferences(brand: BrandSlug, raw: RawBrandContent) {
  const pagesById = new Map(raw.pages.map((p) => [p._id, p]));
  const testimonialsById = new Map(raw.testimonials.map((t) => [t._id, t]));

  const resolveLink = (link: RawLink) => {
    if (link.internal) {
      const target = pagesById.get(link.internal._ref);
      if (!target) throw new Error(`Broken page reference: ${link.internal._ref}`);
      const slug = (target.slug as { current: string }).current;
      return { label: link.label, href: pagePath(brand, slug), external: false };
    }
    if (link.external) {
      // Root-relative paths and anchors stay on-site; only absolute URLs count as external.
      return {
        label: link.label,
        href: link.external,
        external: /^https?:\/\//.test(link.external),
      };
    }
    throw new Error(`Link "${link.label}" has neither internal nor external target`);
  };

  const resolveNav = (item: RawNavItem): unknown => ({
    ...resolveLink(item),
    children: (item.children ?? []).map(resolveNav),
  });

  const isLink = (value: unknown): value is RawLink =>
    typeof value === "object" &&
    value !== null &&
    "label" in value &&
    ("internal" in value || "external" in value);

  const isRef = (value: unknown): value is Ref =>
    typeof value === "object" &&
    value !== null &&
    Object.keys(value).length === 1 &&
    "_ref" in value;

  const walk = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(walk);
    if (isRef(value)) {
      const doc = testimonialsById.get(value._ref);
      if (!doc) throw new Error(`Broken reference: ${value._ref}`);
      return walk(doc);
    }
    if (isLink(value)) return resolveLink(value);
    if (typeof value === "object" && value !== null) {
      return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, walk(v)]));
    }
    return value;
  };

  const pages = raw.pages.map((page) => {
    const slug = (page.slug as { current: string }).current;
    return {
      _id: page._id,
      title: page.title,
      slug,
      path: pagePath(brand, slug),
      seo: page.seo,
      blocks: walk(page.blocks),
    };
  });

  // Document metadata (_id, _type, the brand reference) is not part of the projected shape.
  const { _id, _type, brand: _brand, ...siteSettings } = raw.siteSettings;

  return {
    brand: { name: raw.brand.name, live: raw.brand.live ?? true },
    pages,
    navigation: { items: raw.navigation.items.map(resolveNav) },
    siteSettings: walk(siteSettings),
  };
}
