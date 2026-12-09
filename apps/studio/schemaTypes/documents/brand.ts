import { TagIcon } from "@sanity/icons/Tag";
import { defineField, defineType } from "sanity";
import { LIMITS } from "@block-lab/content-model";

/**
 * A brand is identity only: its name is shown in the site header, footer and
 * brand switcher. Its look (colors, fonts, density) lives in code as tokens
 * (apps/web/src/styles/brands/<slug>.css), so editors cannot break the design.
 * `live` switches the whole brand on or off on the website; a missing value counts as on.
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
    defineField({
      name: "live",
      title: "Live",
      type: "boolean",
      initialValue: true,
      description:
        "Off hides the whole brand from the website on the next publish: no pages, not in the brand switcher or on the landing page. Its content stays as it is, so switching it back on restores the brand.",
    }),
  ],
  preview: {
    select: { title: "name", slug: "slug.current", live: "live" },
    prepare: ({ title, slug, live }) => ({
      title,
      subtitle: live === false ? `${slug} · Off` : slug,
    }),
  },
});
