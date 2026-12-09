/**
 * Converts the web app's fixtures into an NDJSON file for `sanity dataset import`,
 * so the Sanity dataset starts with exactly the content the offline demo shows.
 *
 *   pnpm --filter @block-lab/studio seed:build [--brand <slug>]...   → writes seed/seed.ndjson (no network)
 *   pnpm --filter @block-lab/studio seed:import --brand <slug>       → imports it (see scripts/import-seed.ts)
 *
 * Notes:
 * - Document IDs with a dot are private in Sanity, so `northwind.page.home` becomes `northwind-page-home`.
 * - Local images are uploaded during import via `_sanityAsset: "image@file://..."`.
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const webRoot = resolve(here, "../../web");
const fixturesDir = join(webRoot, "fixtures");
const outFile = resolve(here, "../seed/seed.ndjson");

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
type Obj = { [key: string]: Json };

const isObj = (v: Json | undefined): v is Obj =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const toId = (id: string) => id.replaceAll(".", "-");
const readJson = (path: string) => JSON.parse(readFileSync(path, "utf8")) as Json;

/** Array fields and the schema type of their items. */
const ARRAY_ITEM_TYPES: Record<string, string> = {
  features: "feature",
  logos: "logo",
  stats: "stat",
  children: "link",
  footerLinks: "link",
  social: "link",
};

function convert(value: Json, field: string, docType: string): Json {
  if (Array.isArray(value)) {
    const itemType =
      field === "items"
        ? docType === "navigation"
          ? "navItem"
          : "faqItem"
        : ARRAY_ITEM_TYPES[field];
    return value.map((item, i) => {
      const converted = convert(item, field, docType);
      if (!isObj(converted)) return converted;
      return {
        ...(itemType && !converted._type ? { _type: itemType } : {}),
        ...converted,
        _key: typeof converted._key === "string" ? converted._key : `${field}-${i + 1}`,
      };
    });
  }
  if (!isObj(value)) return value;

  // Reference
  if (Object.keys(value).length === 1 && typeof value._ref === "string") {
    return { _type: "reference", _ref: toId(value._ref) };
  }
  // Image (fixtures store src/width/height; Sanity stores the asset and derives the rest)
  if (typeof value.src === "string" && typeof value.alt === "string" && "width" in value) {
    return {
      _type: "imageWithAlt",
      alt: value.alt,
      _sanityAsset: `image@file://${join(webRoot, "public", value.src)}`,
    };
  }
  // Link
  if (typeof value.label === "string" && ("internal" in value || "external" in value)) {
    const { internal, external, ...rest } = value;
    const out: Obj = { _type: "link", ...convertFields(rest, docType) };
    if (isObj(internal)) {
      out.linkType = "internal";
      out.internal = convert(internal, "internal", docType);
    } else {
      out.linkType = "external";
      out.external = external ?? null;
    }
    if (docType === "navigation" && field === "items") out._type = "navItem";
    return out;
  }
  // Slug
  if (field === "slug" && typeof value.current === "string")
    return { _type: "slug", current: value.current };

  return convertFields(value, docType);
}

function convertFields(obj: Obj, docType: string): Obj {
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, convert(v, k, docType)]));
}

function convertDoc(doc: Obj): Obj {
  const type = String(doc._type);
  return { ...convertFields(doc, type), _id: toId(String(doc._id)), _type: type };
}

/** `--brand a --brand b` limits the seed to those brands; no flag means every brand. */
const args = process.argv.slice(2);
const wanted = args.filter((_, i) => args[i - 1] === "--brand");
const available = readdirSync(fixturesDir, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name);
const unknown = wanted.filter((b) => !available.includes(b));
if (unknown.length) {
  console.error(
    `Unknown brand(s): ${unknown.join(", ")}. Fixtures exist for: ${available.join(", ")}.`,
  );
  process.exit(1);
}

const docs: Obj[] = [];
for (const brand of available
  .filter((name) => wanted.length === 0 || wanted.includes(name))
  .map((name) => ({ name }))) {
  const dir = join(fixturesDir, brand.name);
  const brandDoc = readJson(join(dir, "brand.json")) as Obj;
  docs.push(convertDoc(brandDoc));
  const brandRef = { _type: "reference", _ref: toId(String(brandDoc._id)) };

  for (const t of readJson(join(dir, "testimonials.json")) as Obj[]) {
    docs.push({ ...convertDoc(t), brand: brandRef });
  }
  for (const file of readdirSync(join(dir, "pages"))
    .filter((f) => f.endsWith(".json"))
    .sort()) {
    docs.push(convertDoc(readJson(join(dir, "pages", file)) as Obj));
  }
  docs.push(convertDoc(readJson(join(dir, "navigation.json")) as Obj));
  docs.push(convertDoc(readJson(join(dir, "site-settings.json")) as Obj));
}

mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, docs.map((d) => JSON.stringify(d)).join("\n") + "\n");
const counts = docs.reduce<Record<string, number>>((acc, d) => {
  acc[String(d._type)] = (acc[String(d._type)] ?? 0) + 1;
  return acc;
}, {});
console.log(`Wrote ${docs.length} documents to ${outFile}`, counts);
