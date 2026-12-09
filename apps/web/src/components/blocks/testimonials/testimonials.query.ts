export const testimonialsFragment = /* groq */ `
  _type == "testimonials" => {
    heading,
    "testimonials": testimonials[]->{ _id, quote, author, role, company }
  }
`;
