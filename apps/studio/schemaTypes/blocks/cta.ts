import { BulbOutlineIcon } from "@sanity/icons/BulbOutline";
import { defineField, defineType } from "sanity";
import { CTA_TONES, LIMITS } from "@block-lab/content-model";
import { options } from "../helpers";
import { blockGroups, blockSettingsField } from "../objects/blockSettings";

/** Tone is a constrained choice the design supports, never a free color picker. */
export const cta = defineType({
  name: "cta",
  title: "Call to action",
  type: "object",
  icon: BulbOutlineIcon,
  groups: blockGroups,
  fields: [
    defineField({
      name: "heading",
      type: "string",
      group: "content",
      validation: (rule) => rule.required().max(LIMITS.heading),
    }),
    defineField({
      name: "text",
      type: "text",
      rows: 2,
      group: "content",
      validation: (rule) => rule.max(LIMITS.intro),
    }),
    defineField({
      name: "cta",
      title: "Button",
      type: "link",
      group: "content",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "tone",
      type: "string",
      group: "content",
      options: {
        list: options(CTA_TONES, { inverted: "Inverted (brand color background)" }),
        layout: "radio",
        direction: "horizontal",
      },
      initialValue: "default",
    }),
    blockSettingsField,
  ],
  preview: {
    select: { title: "heading", tone: "tone", hidden: "settings.hidden" },
    prepare: ({ title, tone, hidden }) => ({
      title: title ?? "Call to action",
      subtitle: `${hidden ? "Hidden · " : ""}CTA · ${tone ?? "default"}`,
    }),
  },
});
