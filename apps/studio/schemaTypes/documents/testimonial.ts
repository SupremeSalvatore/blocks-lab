import { CommentIcon } from "@sanity/icons/Comment";
import { defineField, defineType } from "sanity";
import { LIMITS } from "@block-lab/content-model";
import { brandField } from "./brandField";

/** A document, not an inline object, so the same quote can appear on many pages. */
export const testimonial = defineType({
  name: "testimonial",
  title: "Testimonial",
  type: "document",
  icon: CommentIcon,
  fields: [
    brandField,
    defineField({
      name: "quote",
      type: "text",
      rows: 4,
      validation: (rule) => rule.required().max(LIMITS.quote),
    }),
    defineField({ name: "author", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "role", type: "string" }),
    defineField({ name: "company", type: "string" }),
  ],
  preview: {
    select: { title: "author", subtitle: "quote" },
  },
});
