/**
 * Compile-time contract between the GROQ query (via TypeGen) and the content
 * schema the components render (lib/content/schema.ts).
 *
 * If a block's fields drift apart (a field renamed in the Studio but not in
 * the query, or a new schema field never projected), `pnpm typecheck` fails here.
 * Values are still validated at runtime by zod; this catches structural drift early.
 */
import type { BrandContentQueryResult } from "./sanity.types";
import type { BrandInfo, PageBlock } from "../content/schema";

type QueryBlock = NonNullable<BrandContentQueryResult["pages"][number]["blocks"]>[number];
type SameKeys<A, B> = [Exclude<keyof A, keyof B>, Exclude<keyof B, keyof A>] extends [never, never]
  ? true
  : { onlyInQuery: Exclude<keyof A, keyof B>; onlyInSchema: Exclude<keyof B, keyof A> };
type BlockContract = {
  [T in PageBlock["_type"]]: SameKeys<
    Extract<QueryBlock, { _type: T }>,
    Extract<PageBlock, { _type: T }>
  >;
};

// Every block type the web app knows must also come back from the query, and vice versa.
export const blockTypesMatch: [Exclude<QueryBlock["_type"], PageBlock["_type"]>] extends [never]
  ? [Exclude<PageBlock["_type"], QueryBlock["_type"]>] extends [never]
    ? true
    : false
  : false = true;

// The brand document projection matches the brand schema.
export const brandFieldsMatch: SameKeys<
  NonNullable<BrandContentQueryResult["brand"]>,
  BrandInfo
> = true;

export const blockFieldsMatch: BlockContract = {
  hero: true,
  featureGrid: true,
  logoCloud: true,
  testimonials: true,
  stats: true,
  faq: true,
  cta: true,
};
