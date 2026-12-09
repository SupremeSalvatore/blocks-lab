export const statsFragment = /* groq */ `
  _type == "stats" => {
    heading,
    stats[]{ _key, value, label }
  }
`;
