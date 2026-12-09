import { MenuIcon } from "@sanity/icons/Menu";
import { defineArrayMember, defineField, defineType } from "sanity";
import { brandField, onePerBrand } from "./brandField";

export const navigation = defineType({
  name: "navigation",
  title: "Navigation",
  type: "document",
  icon: MenuIcon,
  fields: [
    defineField({
      ...brandField,
      validation: (rule) => rule.required().custom(onePerBrand("navigation")),
    }),
    defineField({
      name: "items",
      type: "array",
      of: [defineArrayMember({ type: "navItem" })],
      validation: (rule) => rule.max(8),
    }),
  ],
  preview: {
    select: { brand: "brand.name" },
    prepare: ({ brand }: Record<string, string | undefined>) => ({
      title: `Navigation · ${brand ?? "No brand"}`,
    }),
  },
});
