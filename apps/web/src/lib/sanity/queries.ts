/**
 * The one query the site needs: everything for one brand, fetched once per
 * brand at build time. Composed from the per-block fragments that live next
 * to each block component. TypeGen reads this file (`pnpm typegen`).
 */
import { defineQuery } from "groq";
import { ctaFragment } from "../../components/blocks/cta/cta.query";
import { faqFragment } from "../../components/blocks/faq/faq.query";
import { featureGridFragment } from "../../components/blocks/feature-grid/feature-grid.query";
import { heroFragment } from "../../components/blocks/hero/hero.query";
import { logoCloudFragment } from "../../components/blocks/logo-cloud/logo-cloud.query";
import { statsFragment } from "../../components/blocks/stats/stats.query";
import { testimonialsFragment } from "../../components/blocks/testimonials/testimonials.query";
import { linkFragment } from "./fragments";

export const brandContentQuery = defineQuery(`{
  "brand": *[_type == "brand" && slug.current == $brand][0]{ name, "live": coalesce(live, true) },
  "pages": *[_type == "page" && brand->slug.current == $brand && defined(slug.current)] | order(slug.current asc) {
    _id,
    title,
    "slug": slug.current,
    "path": select(
      slug.current == "home" => "/" + $brand + "/",
      "/" + $brand + "/" + slug.current + "/"
    ),
    seo{ title, description },
    blocks[]{
      _type,
      _key,
      settings{ anchor, spacingTop, spacingBottom, hidden },
      ${heroFragment},
      ${featureGridFragment},
      ${logoCloudFragment},
      ${testimonialsFragment},
      ${statsFragment},
      ${faqFragment},
      ${ctaFragment}
    }
  },
  "navigation": *[_type == "navigation" && brand->slug.current == $brand][0]{
    items[]{ ${linkFragment}, "children": coalesce(children[]{ ${linkFragment}, "children": [] }, []) }
  },
  "siteSettings": *[_type == "siteSettings" && brand->slug.current == $brand][0]{
    announcement{ text, link{ ${linkFragment} } },
    tagline,
    "footerLinks": coalesce(footerLinks[]{ ${linkFragment} }, []),
    "social": coalesce(social[]{ ${linkFragment} }, [])
  }
}`);
