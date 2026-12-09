import type { Template } from "sanity";

const brandScoped = (schemaType: string, title: string): Template => ({
  id: `${schemaType}-by-brand`,
  title,
  schemaType,
  parameters: [{ name: "brandId", type: "string" }],
  value: ({ brandId }: { brandId: string }) => ({
    brand: { _type: "reference", _ref: brandId },
  }),
});

/** New pages, testimonials, navigation and settings start with their brand already set. */
export const brandScopedTemplates: Template[] = [
  brandScoped("page", "Page"),
  brandScoped("testimonial", "Testimonial"),
  brandScoped("navigation", "Navigation"),
  brandScoped("siteSettings", "Site settings"),
];
