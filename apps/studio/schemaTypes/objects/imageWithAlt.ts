import { ImageIcon } from "@sanity/icons/Image";
import { defineField, defineType } from "sanity";

/** Every image carries alt text. It is required, not optional (README: Accessibility). */
export const imageWithAlt = defineType({
  name: "imageWithAlt",
  title: "Image",
  type: "image",
  icon: ImageIcon,
  options: { hotspot: true },
  fields: [
    defineField({
      name: "alt",
      title: "Alternative text",
      type: "string",
      description: "Describe what the image shows for people who cannot see it.",
      validation: (rule) => rule.required().min(3).max(200),
    }),
  ],
});
