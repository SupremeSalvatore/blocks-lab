import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { dataset, projectId } from "./env";
import { schemaTypes } from "./schemaTypes";
import { structure } from "./structure";
import { brandScopedTemplates } from "./structure/templates";

export default defineConfig({
  name: "default",
  title: "Block Lab",
  projectId,
  dataset,
  plugins: [structureTool({ structure }), visionTool()],
  schema: {
    types: schemaTypes,
    templates: (prev) => [
      // Brand-scoped documents are created from inside a brand, which sets the reference.
      ...prev.filter((t) => !["page", "testimonial", "navigation", "siteSettings"].includes(t.id)),
      ...brandScopedTemplates,
    ],
  },
});
