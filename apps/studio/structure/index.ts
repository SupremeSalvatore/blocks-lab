import { CogIcon } from "@sanity/icons/Cog";
import { CommentIcon } from "@sanity/icons/Comment";
import { DocumentsIcon } from "@sanity/icons/Documents";
import { MenuIcon } from "@sanity/icons/Menu";
import { TagIcon } from "@sanity/icons/Tag";
import type { StructureBuilder, StructureResolver } from "sanity/structure";

const API_VERSION = "2026-01-01";

/** Documents of one type that belong to one brand, with "create" pre-filling the brand. */
const brandList = (S: StructureBuilder, brandId: string, type: string, title: string) =>
  S.documentList()
    .apiVersion(API_VERSION)
    .title(title)
    .schemaType(type)
    .filter("_type == $type && brand._ref == $brandId")
    .params({ type, brandId })
    .initialValueTemplates([S.initialValueTemplateItem(`${type}-by-brand`, { brandId })]);

/**
 * Content is grouped by brand: an editor opens a brand and sees only its pages,
 * testimonials, navigation and settings. Brands themselves are listed separately.
 */
export const structure: StructureResolver = (S) =>
  S.list()
    .title("Content")
    .items([
      S.listItem()
        .title("Content by brand")
        .icon(TagIcon)
        .child(
          S.documentTypeList("brand")
            .title("Brands")
            .child((brandId) =>
              S.list()
                .title("Brand")
                .items([
                  S.listItem()
                    .title("Pages")
                    .icon(DocumentsIcon)
                    .child(brandList(S, brandId, "page", "Pages")),
                  S.listItem()
                    .title("Testimonials")
                    .icon(CommentIcon)
                    .child(brandList(S, brandId, "testimonial", "Testimonials")),
                  S.listItem()
                    .title("Navigation")
                    .icon(MenuIcon)
                    .child(brandList(S, brandId, "navigation", "Navigation")),
                  S.listItem()
                    .title("Site settings")
                    .icon(CogIcon)
                    .child(brandList(S, brandId, "siteSettings", "Site settings")),
                ]),
            ),
        ),
      S.divider(),
      S.documentTypeListItem("brand").title("Brands"),
      S.documentTypeListItem("page").title("All pages"),
      S.documentTypeListItem("testimonial").title("All testimonials"),
    ]);
