/**
 * A light identity layer per city: an accent hue (kept within the cool
 * blue–teal–cyan family so the palette stays cohesive) and a one-line character
 * line. Used to give each city its own feel in the showcase without stereotypes.
 */
export interface CityIdentity {
  accent: string;
  tagline: string;
}

export const CITY_IDENTITY: Record<string, CityIdentity> = {
  mumbai: { accent: "#46D6E6", tagline: "Coastal and relentless — India's financial pulse." },
  delhi: { accent: "#6FA8FF", tagline: "Power, history, and the country's best metro." },
  bengaluru: { accent: "#52E5FF", tagline: "The tech capital — software, startups, and traffic." },
  hyderabad: { accent: "#5FC4FF", tagline: "Glass IT towers beside old-city heritage." },
  chennai: { accent: "#3FCFC6", tagline: "Coastal, classical, and grounded." },
  kolkata: { accent: "#7BCBFF", tagline: "Culture, trams, and an unhurried charm." },
  pune: { accent: "#56D9EA", tagline: "Younger and calmer — students and software." },
  ahmedabad: { accent: "#54B9E6", tagline: "Business-minded and genuinely good value." },
  surat: { accent: "#4FD2DD", tagline: "Diamonds, textiles, and fast growth." },
  jaipur: { accent: "#82B7FF", tagline: "Pink-city heritage with a rising economy." },
  kochi: { accent: "#41D6C4", tagline: "Backwaters and ports, high quality of life." },
};

export function cityIdentity(id: string): CityIdentity {
  return CITY_IDENTITY[id] ?? { accent: "#52E5FF", tagline: "" };
}
