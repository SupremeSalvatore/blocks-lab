import { ImageIcon } from "@sanity/icons/Image";
import { defineField, defineType } from "sanity";
import { HERO_LAYOUTS, LIMITS } from "@block-lab/content-model";
import { options } from "../helpers";
import { blockGroups, blockSettingsField } from "../objects/blockSettings";

export const hero = defineType({
  name: "hero",
  title: "Hero",
  type: "object",
  icon: ImageIcon,
  groups: blockGroups,
  fields: [
    defineField({
      name: "heading",
      type: "string",
      group: "content",
      validation: (rule) => rule.required().max(LIMITS.heading),
    }),
    defineField({
      name: "subheading",
      type: "text",
      rows: 3,
      group: "content",
      validation: (rule) => rule.max(LIMITS.subheading),
    }),
    defineField({
      name: "image",
      type: "imageWithAlt",
      group: "content",
      description: "Usually the largest thing on screen, so it is loaded first. Keep it light.",
    }),
    defineField({ name: "primaryCta", title: "Primary button", type: "link", group: "content" }),
    defineField({
      name: "secondaryCta",
      title: "Secondary button",
      type: "link",
      group: "content",
    }),
    defineField({
      name: "layout",
      type: "string",
      group: "content",
      options: {
        list: options(HERO_LAYOUTS, { split: "Split (text beside image)" }),
        layout: "radio",
        direction: "horizontal",
      },
      initialValue: "centered",
    }),
    blockSettingsField,
  ],
  preview: {
    select: { title: "heading", layout: "layout", media: "image", hidden: "settings.hidden" },
    prepare: ({ title, layout, media, hidden }) => ({
      title: title ?? "Hero",
      subtitle: `${hidden ? "Hidden · " : ""}Hero · ${layout ?? "centered"}`,
      media,
    }),
  },
});
