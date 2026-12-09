import { brand } from "./documents/brand";
import { navigation } from "./documents/navigation";
import { page } from "./documents/page";
import { siteSettings } from "./documents/siteSettings";
import { testimonial } from "./documents/testimonial";
import { blockSettings } from "./objects/blockSettings";
import { imageWithAlt } from "./objects/imageWithAlt";
import { link } from "./objects/link";
import { navItem } from "./objects/navItem";
import { seo } from "./objects/seo";
import { cta } from "./blocks/cta";
import { faq } from "./blocks/faq";
import { featureGrid } from "./blocks/featureGrid";
import { hero } from "./blocks/hero";
import { logoCloud } from "./blocks/logoCloud";
import { stats } from "./blocks/stats";
import { testimonials } from "./blocks/testimonials";

export const documentTypes = [brand, page, navigation, siteSettings, testimonial];
export const objectTypes = [link, navItem, imageWithAlt, seo, blockSettings];
/** Page-builder blocks. Names must match BLOCK_TYPES in @block-lab/content-model. */
export const blockTypes = [hero, featureGrid, logoCloud, testimonials, stats, faq, cta];

export const schemaTypes = [...documentTypes, ...objectTypes, ...blockTypes];
