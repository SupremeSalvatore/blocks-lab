/**
 * Runs the real GROQ query (lib/sanity/queries.ts) against the seed documents
 * (built from fixtures by apps/studio/scripts/build-seed.ts) with groq-js, the
 * same GROQ engine Sanity uses, then validates the result with the content
 * schema the components render. Proves query + schema + seed agree, offline.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { evaluate, parse } from "groq-js";
import { beforeAll, describe, expect, it } from "vitest";
import { BRAND_SLUGS } from "@/lib/brands";
import { brandContentQuery } from "@/lib/sanity/queries";
import {
  brandInfoSchema,
  navigationSchema,
  pageSchema,
  siteSettingsSchema,
} from "@/lib/content/schema";
import { resolveReferences, loadRawBrandContent } from "@/lib/content/fixtures";
import { dropNulls } from "@/lib/content/sanity";

const studioDir = resolve(import.meta.dirname, "../../../../studio");
let dataset: Record<string, unknown>[] = [];

/** Replaces `_sanityAsset` (resolved by `sanity dataset import`) with asset documents, as Sanity would. */
function withAssets(docs: Record<string, unknown>[]) {
  const assets = new Map<string, Record<string, unknown>>();
  const walk = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(walk);
    if (value && typeof value === "object") {
      const obj = value as Record<string, unknown>;
      if (typeof obj._sanityAsset === "string") {
        const file = obj._sanityAsset.replace("image@file://", "");
        const svg = readFileSync(file, "utf8");
        const [, w, h] = svg.match(/viewBox="0 0 (\d+) (\d+)"/) ?? [];
        const id = `image-${file.split("/").slice(-2).join("-").replace(/\W/g, "-")}`;
        assets.set(id, {
          _id: id,
          _type: "sanity.imageAsset",
          url: `https://cdn.sanity.io/images/test/production/${id}.svg`,
          metadata: { dimensions: { width: Number(w), height: Number(h) } },
        });
        const { _sanityAsset: _, ...rest } = obj;
        return { ...rest, asset: { _type: "reference", _ref: id } };
      }
      return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, walk(v)]));
    }
    return value;
  };
  const converted = docs.map((doc) => walk(doc) as Record<string, unknown>);
  return [...converted, ...assets.values()];
}

beforeAll(() => {
  execFileSync("node", ["scripts/build-seed.ts"], { cwd: studioDir, stdio: "ignore" });
  const ndjson = readFileSync(resolve(studioDir, "seed/seed.ndjson"), "utf8");
  dataset = withAssets(
    ndjson
      .trim()
      .split("\n")
      .map((line) => JSON.parse(line)),
  );
});

describe("brandContentQuery against the seed dataset", () => {
  for (const brand of BRAND_SLUGS) {
    it(`returns valid content for ${brand} that matches the fixtures`, async () => {
      const raw = await (
        await evaluate(parse(brandContentQuery), { dataset, params: { brand } })
      ).get();
      const result = dropNulls(raw) as {
        brand: unknown;
        pages: unknown[];
        navigation: unknown;
        siteSettings: unknown;
      };

      const brandInfo = brandInfoSchema.parse(result.brand);
      const pages = result.pages.map((page) => pageSchema.parse(page));
      const navigation = navigationSchema.parse(result.navigation);
      const siteSettings = siteSettingsSchema.parse(result.siteSettings);

      // Same content as the fixture source, except image URLs (CDN vs /public).
      const fixtures = resolveReferences(brand, loadRawBrandContent(brand));
      const stripImages = (value: unknown) =>
        JSON.parse(JSON.stringify(value), (key, v) => (key === "src" ? "<image>" : v));
      const fixturePages = fixtures.pages.map((p) => pageSchema.parse(p));

      expect(stripImages(pages)).toEqual(
        stripImages([...fixturePages].sort((a, b) => a.slug.localeCompare(b.slug))),
      );
      expect(brandInfo).toEqual(brandInfoSchema.parse(fixtures.brand));
      expect(navigation).toEqual(navigationSchema.parse(fixtures.navigation));
      expect(siteSettings).toEqual(siteSettingsSchema.parse(fixtures.siteSettings));
    });
  }
});

describe("brand Live switch", () => {
  const liveFor = async (live: boolean | undefined) => {
    const withLive = dataset.map((doc) => {
      if (doc._id !== "brand-nightjar") return doc;
      const { live: _, ...rest } = doc;
      return live === undefined ? rest : { ...rest, live };
    });
    const result = await (
      await evaluate(parse(brandContentQuery), {
        dataset: withLive,
        params: { brand: "nightjar" },
      })
    ).get();
    return brandInfoSchema.parse(dropNulls(result.brand)).live;
  };

  it("is on when the field is missing (existing documents)", async () => {
    expect(await liveFor(undefined)).toBe(true);
  });
  it("follows the field when it is set", async () => {
    expect(await liveFor(true)).toBe(true);
    expect(await liveFor(false)).toBe(false);
  });
});
