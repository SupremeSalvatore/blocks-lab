import { TagIcon } from "@sanity/icons/Tag";
import { defineField, defineType } from "sanity";

/**
 * A brand is identity only. Its look (colors, fonts, density) lives in code as
 * tokens (apps/web/src/styles/brands/<slug>.css), so editors cannot break the design.
 */
export const brand = defineType({
  name: "brand",
  title: "Brand",
  type: "document",
  icon: TagIcon,
  fields: [
    defineField({ name: "name", type: "string", validation: (rule) => rule.required().max(60) }),
    defineField({
      name: "slug",
      type: "slug",
      description: "Must match a theme file in the web app (northwind, volt, fern).",
      options: { source: "name", maxLength: 32 },
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "logo", type: "imageWithAlt" }),
    defineField({ name: "seo", title: "Default SEO", type: "seo" }),
  ],
  preview: { select: { title: "name", subtitle: "slug.current", media: "logo" } },
});
