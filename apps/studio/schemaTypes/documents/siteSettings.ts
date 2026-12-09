import { CogIcon } from "@sanity/icons/Cog";
import { defineArrayMember, defineField, defineType } from "sanity";
import { LIMITS } from "@block-lab/content-model";
import { brandField, onePerBrand } from "./brandField";

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  icon: CogIcon,
  fields: [
    defineField({
      ...brandField,
      validation: (rule) => rule.required().custom(onePerBrand("siteSettings")),
    }),
    defineField({
      name: "announcement",
      title: "Announcement bar",
      type: "object",
      options: { collapsible: true },
      fields: [
        defineField({
          name: "text",
          type: "string",
          validation: (rule) => rule.max(LIMITS.announcement),
        }),
        defineField({ name: "link", type: "link" }),
      ],
    }),
    defineField({
      name: "tagline",
      type: "text",
      rows: 2,
      validation: (rule) => rule.required().max(LIMITS.tagline),
    }),
    defineField({
      name: "footerLinks",
      type: "array",
      of: [defineArrayMember({ type: "link" })],
      validation: (rule) => rule.max(12),
    }),
    defineField({
      name: "social",
      title: "Social links",
      type: "array",
      of: [defineArrayMember({ type: "link" })],
      validation: (rule) => rule.max(6),
    }),
  ],
  preview: {
    select: { brand: "brand.name" },
    prepare: ({ brand }: Record<string, string | undefined>) => ({
      title: `Site settings · ${brand ?? "No brand"}`,
    }),
  },
});
