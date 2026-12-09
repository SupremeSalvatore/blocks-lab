import type { ReferenceFilterResolver } from "sanity";

/** Options list from a const tuple, with readable titles. */
export const options = <T extends string>(
  values: readonly T[],
  titles: Partial<Record<T, string>> = {},
) =>
  values.map((value) => ({
    value,
    title: titles[value] ?? value[0]!.toUpperCase() + value.slice(1),
  }));

/**
 * Reference filter that only offers documents of the same brand as the
 * document being edited. Brands never see each other's pages or testimonials.
 */
export const sameBrand: ReferenceFilterResolver = ({ document }) => {
  const brandRef = (document as { brand?: { _ref?: string } }).brand?._ref;
  return brandRef
    ? { filter: "brand._ref == $brandId", params: { brandId: brandRef } }
    : { filter: "false" };
};
