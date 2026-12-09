export const featureGridFragment = /* groq */ `
  _type == "featureGrid" => {
    heading,
    intro,
    features[]{ _key, icon, title, text }
  }
`;
