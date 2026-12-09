import { MenuIcon } from "@sanity/icons/Menu";
import { defineArrayMember, defineField, defineType } from "sanity";
import { linkFields, linkPreview } from "./link";

/** Navigation is at most two levels deep: items, and plain links under them. */
export const navItem = defineType({
  name: "navItem",
  title: "Navigation item",
  type: "object",
  icon: MenuIcon,
  fields: [
    ...linkFields,
    defineField({
      name: "children",
      title: "Sub-links",
      type: "array",
      of: [defineArrayMember({ type: "link" })],
      validation: (rule) => rule.max(8),
    }),
  ],
  preview: linkPreview,
});
