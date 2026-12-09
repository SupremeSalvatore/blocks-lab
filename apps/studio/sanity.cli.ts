import { defineCliConfig } from "sanity/cli";
import { dataset, projectId } from "./env";

export default defineCliConfig({
  api: { projectId, dataset },
  server: { port: 3333 },
  typegen: {
    // GROQ queries live in the web app, next to the blocks that use them.
    path: "../web/src/**/*.{ts,astro}",
    schema: "./schema.json",
    generates: "../web/src/lib/sanity/sanity.types.ts",
    overloadClientMethods: true,
  },
});
