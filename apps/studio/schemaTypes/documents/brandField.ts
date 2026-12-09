import { defineField, type CustomValidator } from "sanity";

/** Every brand-scoped document references its brand. Set automatically when created inside a brand. */
export const brandField = defineField({
  name: "brand",
  type: "reference",
  to: [{ type: "brand" }],
  readOnly: ({ value }) => Boolean(value),
  validation: (rule) => rule.required(),
});

/** One document of this type per brand (navigation, site settings). */
export const onePerBrand =
  (type: string): CustomValidator<unknown> =>
  async (_value, { document, getClient }) => {
    const brandId = (document as { brand?: { _ref?: string } } | undefined)?.brand?._ref;
    const id = document?._id.replace(/^drafts\./, "");
    if (!brandId || !id) return true;
    const count = await getClient({ apiVersion: "2026-01-01" }).fetch<number>(
      `count(*[_type == $type && brand._ref == $brandId && !(_id in [$id, "drafts." + $id])])`,
      { type, brandId, id },
    );
    return count === 0 ? true : "This brand already has one. Edit that document instead.";
  };
