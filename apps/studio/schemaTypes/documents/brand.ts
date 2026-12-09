import { TagIcon } from "@sanity/icons/Tag";
import { defineField, defineType } from "sanity";
import { LIMITS } from "@block-lab/content-model";

/**
 * A brand is identity only: its name is shown in the site header, footer and
 * brand switcher. Its look (colors, fonts, density) lives in code as tokens
 * (apps/web/src/styles/brands/<slug>.css), so editors cannot break the design.
 */
export const brand = defineType({
  name: "brand",
  title: "Brand",
  type: "document",
  icon: TagIcon,
  fields: [
    defineField({
      name: "name",
      type: "string",
      description: "Shown in the site header, footer and brand switcher.",
      validation: (rule) => rule.required().max(LIMITS.brandName),
    }),
    defineField({
      name: "slug",
      type: "slug",
      description: "Must match a theme file in the web app (northwind, volt, fern, nightjar).",
      options: { source: "name", maxLength: 32 },
      validation: (rule) => rule.required(),
    }),
  ],
  preview: { select: { title: "name", subtitle: "slug.current" } },
});
