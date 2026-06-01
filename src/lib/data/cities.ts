export interface Locality {
  id: string;
  name: string;
  /** Rent multiplier relative to the city's reference 1BHK base. */
  rentMultiplier: number;
  vibe: string;
}

export interface City {
  id: string;
  name: string;
  state: string;
  tier: 1 | 2;
  /** Overall cost-of-living index, Bangalore ≈ 100. Drives food + lifestyle scaling. */
  costIndex: number;
  /** Reference monthly rent for a mid-locality unshared 1BHK (₹, 2026 estimate). */
  rent1bhkBase: number;
  hasMetro: boolean;
  /** Typical one-way auto/cab surge factor; metro-rich cities are cheaper to move in. */
  commuteFactor: number;
  blurb: string;
  emoji: string;
  localities: Locality[];
}

export const CITIES: City[] = [
  {
    id: "bangalore",
    name: "Bangalore",
    state: "Karnataka",
    tier: 1,
    costIndex: 100,
    rent1bhkBase: 24000,
    hasMetro: true,
    commuteFactor: 1.15,
    blurb: "India's tech capital — great salaries, brutal traffic, eternal startup energy.",
    emoji: "🌆",
    localities: [
      { id: "koramangala", name: "Koramangala", rentMultiplier: 1.35, vibe: "Startup HQ, cafes, premium" },
      { id: "indiranagar", name: "Indiranagar", rentMultiplier: 1.4, vibe: "Nightlife, pubs, upscale" },
      { id: "hsr", name: "HSR Layout", rentMultiplier: 1.15, vibe: "Young professionals, balanced" },
      { id: "whitefield", name: "Whitefield", rentMultiplier: 0.9, vibe: "IT parks, far east, spacious" },
      { id: "marathahalli", name: "Marathahalli", rentMultiplier: 0.85, vibe: "Affordable, near ORR offices" },
      { id: "electronic-city", name: "Electronic City", rentMultiplier: 0.7, vibe: "IT hub south, budget-friendly" },
    ],
  },
  {
    id: "mumbai",
    name: "Mumbai",
    state: "Maharashtra",
    tier: 1,
    costIndex: 118,
    rent1bhkBase: 38000,
    hasMetro: true,
    commuteFactor: 1.05,
    blurb: "The city of dreams — and of rent that eats dreams for breakfast.",
    emoji: "🌊",
    localities: [
      { id: "bandra", name: "Bandra", rentMultiplier: 1.6, vibe: "Iconic, celebrity, eye-watering rent" },
      { id: "powai", name: "Powai", rentMultiplier: 1.25, vibe: "Lakeside, IT + finance, premium" },
      { id: "andheri", name: "Andheri", rentMultiplier: 1.15, vibe: "Central, well-connected, busy" },
      { id: "thane", name: "Thane", rentMultiplier: 0.75, vibe: "Greener, family-friendly, value" },
      { id: "navi-mumbai", name: "Navi Mumbai", rentMultiplier: 0.65, vibe: "Planned, spacious, long commute" },
      { id: "borivali", name: "Borivali", rentMultiplier: 0.7, vibe: "Suburban north, affordable" },
    ],
  },
  {
    id: "hyderabad",
    name: "Hyderabad",
    state: "Telangana",
    tier: 1,
    costIndex: 90,
    rent1bhkBase: 19000,
    hasMetro: true,
    commuteFactor: 1.05,
    blurb: "Biryani, bandwidth and the best rent-to-salary ratio among the metros.",
    emoji: "🕌",
    localities: [
      { id: "gachibowli", name: "Gachibowli", rentMultiplier: 1.3, vibe: "Financial district, new, premium" },
      { id: "hitech-city", name: "HITEC City", rentMultiplier: 1.25, vibe: "IT core, towers, convenient" },
      { id: "madhapur", name: "Madhapur", rentMultiplier: 1.15, vibe: "Buzzing, central tech" },
      { id: "kondapur", name: "Kondapur", rentMultiplier: 1.0, vibe: "Residential, balanced" },
      { id: "kukatpally", name: "Kukatpally", rentMultiplier: 0.8, vibe: "Dense, affordable, metro" },
      { id: "lb-nagar", name: "LB Nagar", rentMultiplier: 0.65, vibe: "East, budget, metro terminus" },
    ],
  },
  {
    id: "pune",
    name: "Pune",
    state: "Maharashtra",
    tier: 1,
    costIndex: 92,
    rent1bhkBase: 19000,
    hasMetro: true,
    commuteFactor: 1.1,
    blurb: "Mumbai's cooler, calmer cousin — students, IT and pleasant weather.",
    emoji: "🎓",
    localities: [
      { id: "koregaon-park", name: "Koregaon Park", rentMultiplier: 1.45, vibe: "Posh, leafy, nightlife" },
      { id: "viman-nagar", name: "Viman Nagar", rentMultiplier: 1.2, vibe: "Airport-side, upscale" },
      { id: "kharadi", name: "Kharadi", rentMultiplier: 1.1, vibe: "IT park EON, new builds" },
      { id: "baner", name: "Baner", rentMultiplier: 1.15, vibe: "Young, cafes, IT west" },
      { id: "hinjewadi", name: "Hinjewadi", rentMultiplier: 0.9, vibe: "Rajiv Gandhi IT Park, value" },
      { id: "wakad", name: "Wakad", rentMultiplier: 0.85, vibe: "Residential, near Hinjewadi" },
    ],
  },
  {
    id: "chennai",
    name: "Chennai",
    state: "Tamil Nadu",
    tier: 1,
    costIndex: 90,
    rent1bhkBase: 18000,
    hasMetro: true,
    commuteFactor: 1.05,
    blurb: "Filter coffee, beaches and surprisingly grounded living costs.",
    emoji: "🏖️",
    localities: [
      { id: "adyar", name: "Adyar", rentMultiplier: 1.3, vibe: "Leafy, established, premium" },
      { id: "velachery", name: "Velachery", rentMultiplier: 1.05, vibe: "Central, IT-adjacent" },
      { id: "omr", name: "OMR (Thoraipakkam)", rentMultiplier: 1.0, vibe: "IT corridor, new" },
      { id: "anna-nagar", name: "Anna Nagar", rentMultiplier: 1.2, vibe: "Posh, well-planned" },
      { id: "tambaram", name: "Tambaram", rentMultiplier: 0.7, vibe: "South suburb, value, rail" },
      { id: "porur", name: "Porur", rentMultiplier: 0.85, vibe: "West IT, affordable" },
    ],
  },
  {
    id: "delhi-ncr",
    name: "Delhi NCR",
    state: "Delhi / UP / HR",
    tier: 1,
    costIndex: 102,
    rent1bhkBase: 24000,
    hasMetro: true,
    commuteFactor: 1.0,
    blurb: "Power, history and the country's best metro — pick your micro-city wisely.",
    emoji: "🏛️",
    localities: [
      { id: "gurgaon-cyber", name: "Gurgaon (Cyber City)", rentMultiplier: 1.35, vibe: "Corporate glass towers" },
      { id: "saket", name: "Saket", rentMultiplier: 1.25, vibe: "South Delhi, malls, posh" },
      { id: "noida-62", name: "Noida Sector 62", rentMultiplier: 0.85, vibe: "IT, value, metro" },
      { id: "indirapuram", name: "Indirapuram", rentMultiplier: 0.7, vibe: "Ghaziabad, family, affordable" },
      { id: "dwarka", name: "Dwarka", rentMultiplier: 0.9, vibe: "Planned, spacious, metro" },
      { id: "laxmi-nagar", name: "Laxmi Nagar", rentMultiplier: 0.6, vibe: "East Delhi, budget, dense" },
    ],
  },
  {
    id: "kolkata",
    name: "Kolkata",
    state: "West Bengal",
    tier: 1,
    costIndex: 82,
    rent1bhkBase: 14000,
    hasMetro: true,
    commuteFactor: 0.95,
    blurb: "Culture, adda and India's most affordable metropolitan living.",
    emoji: "🎭",
    localities: [
      { id: "salt-lake", name: "Salt Lake", rentMultiplier: 1.2, vibe: "Planned, IT-adjacent, calm" },
      { id: "new-town", name: "New Town", rentMultiplier: 1.15, vibe: "New IT hub, modern" },
      { id: "ballygunge", name: "Ballygunge", rentMultiplier: 1.3, vibe: "South, posh, heritage" },
      { id: "behala", name: "Behala", rentMultiplier: 0.75, vibe: "Residential, value" },
      { id: "garia", name: "Garia", rentMultiplier: 0.7, vibe: "South terminus, budget, metro" },
      { id: "howrah", name: "Howrah", rentMultiplier: 0.65, vibe: "Across the river, affordable" },
    ],
  },
  {
    id: "ahmedabad",
    name: "Ahmedabad",
    state: "Gujarat",
    tier: 2,
    costIndex: 80,
    rent1bhkBase: 13000,
    hasMetro: true,
    commuteFactor: 1.0,
    blurb: "Business-minded, clean and easy on the wallet — value living done right.",
    emoji: "🪁",
    localities: [
      { id: "sg-highway", name: "SG Highway", rentMultiplier: 1.25, vibe: "Corporate spine, modern" },
      { id: "satellite", name: "Satellite", rentMultiplier: 1.2, vibe: "Upscale, central-west" },
      { id: "bodakdev", name: "Bodakdev", rentMultiplier: 1.15, vibe: "Premium, cafes" },
      { id: "prahlad-nagar", name: "Prahlad Nagar", rentMultiplier: 1.1, vibe: "Young, planned" },
      { id: "maninagar", name: "Maninagar", rentMultiplier: 0.7, vibe: "East, traditional, value" },
      { id: "naranpura", name: "Naranpura", rentMultiplier: 0.8, vibe: "Residential, metro" },
    ],
  },
  {
    id: "vadodara",
    name: "Vadodara",
    state: "Gujarat",
    tier: 2,
    costIndex: 74,
    rent1bhkBase: 11000,
    hasMetro: false,
    commuteFactor: 1.05,
    blurb: "The cultural capital of Gujarat — relaxed pace, genuinely low costs.",
    emoji: "🏰",
    localities: [
      { id: "alkapuri", name: "Alkapuri", rentMultiplier: 1.3, vibe: "Central, posh, commercial" },
      { id: "gotri", name: "Gotri", rentMultiplier: 1.05, vibe: "Growing west, new builds" },
      { id: "fatehgunj", name: "Fatehgunj", rentMultiplier: 1.0, vibe: "Central, college crowd" },
      { id: "manjalpur", name: "Manjalpur", rentMultiplier: 0.85, vibe: "South, residential, value" },
      { id: "waghodia-road", name: "Waghodia Road", rentMultiplier: 0.7, vibe: "East, budget, industrial" },
      { id: "akota", name: "Akota", rentMultiplier: 1.1, vibe: "Riverside, upscale" },
    ],
  },
  {
    id: "jaipur",
    name: "Jaipur",
    state: "Rajasthan",
    tier: 2,
    costIndex: 78,
    rent1bhkBase: 12000,
    hasMetro: true,
    commuteFactor: 1.0,
    blurb: "The Pink City — heritage charm meeting a fast-growing job market.",
    emoji: "🐘",
    localities: [
      { id: "c-scheme", name: "C-Scheme", rentMultiplier: 1.35, vibe: "Posh, central, leafy" },
      { id: "malviya-nagar", name: "Malviya Nagar", rentMultiplier: 1.15, vibe: "Upmarket, IT-adjacent" },
      { id: "vaishali-nagar", name: "Vaishali Nagar", rentMultiplier: 1.05, vibe: "Popular, balanced" },
      { id: "mansarovar", name: "Mansarovar", rentMultiplier: 0.9, vibe: "Largest colony, value, metro" },
      { id: "jagatpura", name: "Jagatpura", rentMultiplier: 0.85, vibe: "Growing, students, IT" },
      { id: "vidhyadhar-nagar", name: "Vidhyadhar Nagar", rentMultiplier: 0.8, vibe: "North, residential, value" },
    ],
  },
];

export const CITY_MAP: Record<string, City> = Object.fromEntries(
  CITIES.map((c) => [c.id, c]),
);

export function getCity(id: string): City | undefined {
  return CITY_MAP[id];
}

export function getLocality(cityId: string, localityId: string): Locality | undefined {
  return getCity(cityId)?.localities.find((l) => l.id === localityId);
}
