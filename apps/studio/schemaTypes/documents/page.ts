import { DocumentIcon } from "@sanity/icons/Document";
import { defineArrayMember, defineField, defineType } from "sanity";
import { BLOCK_TYPES } from "@block-lab/content-model";
import { brandField } from "./brandField";

export const page = defineType({
  name: "page",
  title: "Page",
  type: "document",
  icon: DocumentIcon,
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({ ...brandField, group: "content" }),
    defineField({
      name: "title",
      type: "string",
      group: "content",
      validation: (rule) => rule.required().max(80),
    }),
    defineField({
      name: "slug",
      type: "slug",
      group: "content",
      description: "“home” is the brand's front page. Other slugs become /brand/slug/.",
      options: {
        source: "title",
        maxLength: 64,
        // Slugs only need to be unique within a brand.
        isUnique: async (slug, { document, getClient }) => {
          const brandId = (document as { brand?: { _ref?: string } } | undefined)?.brand?._ref;
          const id = document?._id.replace(/^drafts\./, "");
          return (
            (await getClient({ apiVersion: "2026-01-01" }).fetch<number>(
              `count(*[_type == "page" && slug.current == $slug && brand._ref == $brandId && !(_id in [$id, "drafts." + $id])])`,
              { slug, brandId: brandId ?? "", id: id ?? "" },
            )) === 0
          );
        },
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "blocks",
      title: "Page builder",
      type: "array",
      group: "content",
      of: BLOCK_TYPES.map((type) => defineArrayMember({ type })),
      options: {
        insertMenu: {
          views: [
            { name: "grid", previewImageUrl: (type) => `/static/block-previews/${type}.svg` },
            { name: "list" },
          ],
        },
      },
    }),
    defineField({ name: "seo", type: "seo", group: "seo", validation: (rule) => rule.required() }),
  ],
  preview: {
    select: { title: "title", slug: "slug.current", brand: "brand.name" },
    prepare: ({ title, slug, brand }: Record<string, string | undefined>) => ({
      title,
      subtitle: `${brand ?? "No brand"} · /${slug === "home" ? "" : (slug ?? "")}`,
    }),
  },
});
