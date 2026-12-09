import { LinkIcon } from "@sanity/icons/Link";
import { defineField, defineType } from "sanity";
import { LIMITS, LINK_TYPES } from "@block-lab/content-model";
import { options, sameBrand } from "../helpers";

/**
 * Internal links are references, so renaming a page's slug never breaks a link.
 * External links accept absolute URLs or on-site paths/anchors (/volt/#faq).
 */
export const linkFields = [
  defineField({
    name: "label",
    type: "string",
    validation: (rule) => rule.required().max(LIMITS.linkLabel),
  }),
  defineField({
    name: "linkType",
    title: "Link to",
    type: "string",
    options: {
      list: options(LINK_TYPES, { internal: "A page on this site", external: "A URL or path" }),
      layout: "radio",
      direction: "horizontal",
    },
    initialValue: "internal",
    validation: (rule) => rule.required(),
  }),
  defineField({
    name: "internal",
    title: "Page",
    type: "reference",
    to: [{ type: "page" }],
    options: { filter: sameBrand, disableNew: true },
    hidden: ({ parent }) => parent?.linkType !== "internal",
    validation: (rule) =>
      rule.custom((value, { parent }) =>
        (parent as { linkType?: string })?.linkType === "internal" && !value ? "Pick a page" : true,
      ),
  }),
  defineField({
    name: "external",
    title: "URL or path",
    type: "url",
    description: "https://… for other sites, or /brand/#anchor for a section on this site.",
    hidden: ({ parent }) => parent?.linkType !== "external",
    validation: (rule) =>
      rule
        .uri({ allowRelative: true, scheme: ["https", "http", "mailto"] })
        .custom((value, { parent }) =>
          (parent as { linkType?: string })?.linkType === "external" && !value
            ? "Enter a URL or path"
            : true,
        ),
  }),
];

export const linkPreview = {
  select: { title: "label", linkType: "linkType", page: "internal.title", url: "external" },
  prepare: ({ title, linkType, page, url }: Record<string, string | undefined>) => ({
    title,
    subtitle: linkType === "internal" ? `→ ${page ?? "(no page)"}` : url,
  }),
};

export const link = defineType({
  name: "link",
  title: "Link",
  type: "object",
  icon: LinkIcon,
  fields: linkFields,
  preview: linkPreview,
});
