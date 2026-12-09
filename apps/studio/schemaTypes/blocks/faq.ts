import { HelpCircleIcon } from "@sanity/icons/HelpCircle";
import { defineArrayMember, defineField, defineType } from "sanity";
import { LIMITS } from "@block-lab/content-model";
import { blockGroups, blockSettingsField } from "../objects/blockSettings";

export const faq = defineType({
  name: "faq",
  title: "FAQ",
  type: "object",
  icon: HelpCircleIcon,
  groups: blockGroups,
  fields: [
    defineField({
      name: "heading",
      type: "string",
      group: "content",
      validation: (rule) => rule.required().max(LIMITS.heading),
    }),
    defineField({
      name: "items",
      title: "Questions",
      type: "array",
      group: "content",
      validation: (rule) => rule.required().min(1),
      of: [
        defineArrayMember({
          name: "faqItem",
          type: "object",
          fields: [
            defineField({
              name: "question",
              type: "string",
              validation: (rule) => rule.required().max(LIMITS.question),
            }),
            defineField({
              name: "answer",
              type: "text",
              rows: 5,
              description: "Leave an empty line between paragraphs.",
              validation: (rule) => rule.required().max(LIMITS.answer),
            }),
          ],
          preview: { select: { title: "question", subtitle: "answer" } },
        }),
      ],
    }),
    blockSettingsField,
  ],
  preview: {
    select: { title: "heading", items: "items", hidden: "settings.hidden" },
    prepare: ({ title, items, hidden }) => ({
      title: title ?? "FAQ",
      subtitle: `${hidden ? "Hidden · " : ""}FAQ · ${Array.isArray(items) ? items.length : 0} questions`,
    }),
  },
});
