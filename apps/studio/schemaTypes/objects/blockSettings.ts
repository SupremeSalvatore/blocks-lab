import { defineField, defineType } from "sanity";
import { SPACING_OPTIONS } from "@block-lab/content-model";
import { options } from "../helpers";

/** Shared by every block: anchor, spacing from the brand's density tokens, and a draft toggle. */
export const blockSettings = defineType({
  name: "blockSettings",
  title: "Block settings",
  type: "object",
  options: { collapsible: true, collapsed: true },
  fields: [
    defineField({
      name: "anchor",
      title: "Anchor ID",
      type: "string",
      description: "Lets links jump here, e.g. “faq” for /brand/#faq.",
      validation: (rule) =>
        rule
          .regex(/^[a-z0-9-]+$/, { name: "kebab-case" })
          .error("Lowercase letters, numbers and dashes only"),
    }),
    defineField({
      name: "spacingTop",
      type: "string",
      options: { list: options(SPACING_OPTIONS), layout: "radio", direction: "horizontal" },
      initialValue: "default",
    }),
    defineField({
      name: "spacingBottom",
      type: "string",
      options: { list: options(SPACING_OPTIONS), layout: "radio", direction: "horizontal" },
      initialValue: "default",
    }),
    defineField({
      name: "hidden",
      title: "Hide this block",
      description: "Keeps the block in the page but does not render it. Useful while drafting.",
      type: "boolean",
      initialValue: false,
    }),
  ],
});

/** The field every block includes. */
export const blockSettingsField = defineField({
  name: "settings",
  title: "Settings",
  type: "blockSettings",
  group: "settings",
});

export const blockGroups = [
  { name: "content", title: "Content", default: true },
  { name: "settings", title: "Settings" },
];
