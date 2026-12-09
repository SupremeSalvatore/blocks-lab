import { imageFragment, linkFragment } from "../../../lib/sanity/fragments";

export const heroFragment = /* groq */ `
  _type == "hero" => {
    heading,
    subheading,
    layout,
    image{ ${imageFragment} },
    primaryCta{ ${linkFragment} },
    secondaryCta{ ${linkFragment} }
  }
`;
