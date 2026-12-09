import { BarChartIcon } from "@sanity/icons/BarChart";
import { defineArrayMember, defineField, defineType } from "sanity";
import { LIMITS } from "@block-lab/content-model";
import { blockGroups, blockSettingsField } from "../objects/blockSettings";

export const stats = defineType({
  name: "stats",
  title: "Stats",
  type: "object",
  icon: BarChartIcon,
  groups: blockGroups,
  fields: [
    defineField({
      name: "heading",
      type: "string",
      group: "content",
      validation: (rule) => rule.max(LIMITS.heading),
    }),
    defineField({
      name: "stats",
      type: "array",
      group: "content",
      validation: (rule) => rule.required().min(2).max(6),
      of: [
        defineArrayMember({
          name: "stat",
          type: "object",
          fields: [
            defineField({
              name: "value",
              type: "string",
              description: "Short and pre-formatted, e.g. “4.9/5” or “200 ms”.",
              validation: (rule) => rule.required().max(LIMITS.statValue),
            }),
            defineField({
              name: "label",
              type: "string",
              validation: (rule) => rule.required().max(LIMITS.statLabel),
            }),
          ],
          preview: { select: { title: "value", subtitle: "label" } },
        }),
      ],
    }),
    blockSettingsField,
  ],
  preview: {
    select: { title: "heading", items: "stats", hidden: "settings.hidden" },
    prepare: ({ title, items, hidden }) => ({
      title: title ?? "Stats",
      subtitle: `${hidden ? "Hidden · " : ""}Stats · ${Array.isArray(items) ? items.length : 0} figures`,
    }),
  },
});
