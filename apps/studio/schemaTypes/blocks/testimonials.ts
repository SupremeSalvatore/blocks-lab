import { CommentIcon } from "@sanity/icons/Comment";
import { defineArrayMember, defineField, defineType } from "sanity";
import { LIMITS } from "@block-lab/content-model";
import { sameBrand } from "../helpers";
import { blockGroups, blockSettingsField } from "../objects/blockSettings";

/** References, not inline quotes, so one testimonial can appear on many pages. */
export const testimonials = defineType({
  name: "testimonials",
  title: "Testimonials",
  type: "object",
  icon: CommentIcon,
  groups: blockGroups,
  fields: [
    defineField({
      name: "heading",
      type: "string",
      group: "content",
      validation: (rule) => rule.required().max(LIMITS.heading),
    }),
    defineField({
      name: "testimonials",
      type: "array",
      group: "content",
      validation: (rule) => rule.required().min(1).max(6).unique(),
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "testimonial" }],
          options: { filter: sameBrand, disableNew: true },
        }),
      ],
    }),
    blockSettingsField,
  ],
  preview: {
    select: { title: "heading", items: "testimonials", hidden: "settings.hidden" },
    prepare: ({ title, items, hidden }) => ({
      title: title ?? "Testimonials",
      subtitle: `${hidden ? "Hidden · " : ""}Testimonials · ${Array.isArray(items) ? items.length : 0} quotes`,
    }),
  },
});
