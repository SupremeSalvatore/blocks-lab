import { linkFragment } from "../../../lib/sanity/fragments";

export const ctaFragment = /* groq */ `
  _type == "cta" => {
    heading,
    text,
    tone,
    cta{ ${linkFragment} }
  }
`;
