import { defineField, defineType } from "sanity";
import { LIMITS } from "@block-lab/content-model";

export const seo = defineType({
  name: "seo",
  title: "SEO",
  type: "object",
  options: { collapsible: true, collapsed: false },
  fields: [
    defineField({
      name: "title",
      type: "string",
      validation: (rule) => rule.required().max(LIMITS.seoTitle),
    }),
    defineField({
      name: "description",
      type: "text",
      rows: 3,
      validation: (rule) => rule.required().max(LIMITS.seoDescription),
    }),
  ],
});
