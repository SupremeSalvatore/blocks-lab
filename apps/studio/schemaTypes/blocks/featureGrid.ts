import { ThLargeIcon } from "@sanity/icons/ThLarge";
import { defineArrayMember, defineField, defineType } from "sanity";
import { FEATURE_ICONS, LIMITS } from "@block-lab/content-model";
import { options } from "../helpers";
import { blockGroups, blockSettingsField } from "../objects/blockSettings";

/** Column count is a brand token, not an editor option. */
export const featureGrid = defineType({
  name: "featureGrid",
  title: "Feature grid",
  type: "object",
  icon: ThLargeIcon,
  groups: blockGroups,
  fields: [
    defineField({
      name: "heading",
      type: "string",
      group: "content",
      validation: (rule) => rule.required().max(LIMITS.heading),
    }),
    defineField({
      name: "intro",
      type: "text",
      rows: 2,
      group: "content",
      validation: (rule) => rule.max(LIMITS.intro),
    }),
    defineField({
      name: "features",
      type: "array",
      group: "content",
      validation: (rule) => rule.required().min(2).max(12),
      of: [
        defineArrayMember({
          name: "feature",
          type: "object",
          fields: [
            defineField({
              name: "icon",
              type: "string",
              options: { list: options(FEATURE_ICONS) },
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "title",
              type: "string",
              validation: (rule) => rule.required().max(LIMITS.featureTitle),
            }),
            defineField({
              name: "text",
              type: "text",
              rows: 3,
              validation: (rule) => rule.required().max(LIMITS.featureText),
            }),
          ],
          preview: { select: { title: "title", subtitle: "icon" } },
        }),
      ],
    }),
    blockSettingsField,
  ],
  preview: {
    select: { title: "heading", features: "features", hidden: "settings.hidden" },
    prepare: ({ title, features, hidden }) => ({
      title: title ?? "Feature grid",
      subtitle: `${hidden ? "Hidden · " : ""}Feature grid · ${Array.isArray(features) ? features.length : 0} features`,
    }),
  },
});
