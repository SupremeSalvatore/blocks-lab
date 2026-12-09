import { imageFragment } from "../../../lib/sanity/fragments";

export const logoCloudFragment = /* groq */ `
  _type == "logoCloud" => {
    heading,
    marquee,
    logos[]{ _key, name, image{ ${imageFragment} } }
  }
`;
