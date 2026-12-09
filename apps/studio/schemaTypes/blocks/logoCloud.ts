import { ComponentIcon } from "@sanity/icons/Component";
import { defineArrayMember, defineField, defineType } from "sanity";
import { LIMITS } from "@block-lab/content-model";
import { blockGroups, blockSettingsField } from "../objects/blockSettings";

export const logoCloud = defineType({
  name: "logoCloud",
  title: "Logo cloud",
  type: "object",
  icon: ComponentIcon,
  groups: blockGroups,
  fields: [
    defineField({
      name: "heading",
      type: "string",
      group: "content",
      validation: (rule) => rule.max(LIMITS.heading),
    }),
    defineField({
      name: "marquee",
      title: "Scroll logos (marquee)",
      description: "CSS-only animation. It stops for visitors who prefer reduced motion.",
      type: "boolean",
      group: "content",
      initialValue: false,
    }),
    defineField({
      name: "logos",
      type: "array",
      group: "content",
      validation: (rule) => rule.required().min(3).max(12),
      of: [
        defineArrayMember({
          name: "logo",
          type: "object",
          fields: [
            defineField({ name: "name", type: "string", validation: (rule) => rule.required() }),
            defineField({
              name: "image",
              type: "imageWithAlt",
              validation: (rule) => rule.required(),
            }),
          ],
          preview: { select: { title: "name", media: "image" } },
        }),
      ],
    }),
    blockSettingsField,
  ],
  preview: {
    select: { title: "heading", logos: "logos", hidden: "settings.hidden" },
    prepare: ({ title, logos, hidden }) => ({
      title: title ?? "Logo cloud",
      subtitle: `${hidden ? "Hidden · " : ""}Logo cloud · ${Array.isArray(logos) ? logos.length : 0} logos`,
    }),
  },
});
