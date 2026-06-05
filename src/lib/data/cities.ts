import { CurrencyCode, localToInr } from "@/lib/currency";

export interface Locality {
  id: string;
  name: string;
  rentMultiplier: number;
  vibe: string;
}

/** The 8 cost indexes the product tracks, normalised to Bangalore = 100. */
export interface CostIndexes {
  rentIndex: number;
  utilitiesIndex: number;
  groceryIndex: number;
  restaurantIndex: number;
  transportIndex: number;
  childcareIndex: number;
  healthcareIndex: number;
  entertainmentIndex: number;
}

export interface City extends CostIndexes {
  id: string;
  name: string;
  country: string;
  flag: string;
  region: string;
  currency: CurrencyCode;
  tier: 1 | 2;
  /** Overall blended cost index (Bangalore = 100). */
  costIndex: number;
  /** Reference monthly rent for a mid-area unshared 1BHK, in LOCAL currency. */
  rent1bhkBase: number;
  /** Typical net monthly salary for a young professional, in LOCAL currency. */
  avgNetSalaryMonthly: number;
  population: number;
  lifestyleRating: number; // 0–100 quality-of-life
  hasMetro: boolean;
  commuteFactor: number;
  blurb: string;
  emoji: string;
  localities: Locality[];
}

const GENERIC_LOCALITIES: Locality[] = [
  { id: "centre", name: "City Centre", rentMultiplier: 1.3, vibe: "Central, walkable, premium" },
  { id: "inner", name: "Inner Suburbs", rentMultiplier: 1.0, vibe: "Residential, well-connected" },
  { id: "outer", name: "Outer Suburbs", rentMultiplier: 0.75, vibe: "Quieter, spacious, cheaper" },
];

interface RawCity {
  id: string;
  name: string;
  country: string;
  flag: string;
  region: string;
  currency: CurrencyCode;
  tier: 1 | 2;
  emoji: string;
  blurb: string;
  rent1bhkBase: number; // local currency
  avgNetSalaryMonthly: number; // local currency
  population: number;
  lifestyleRating: number;
  priceLevel: number; // overall non-rent price level, Bangalore = 100
  hasMetro?: boolean;
  commuteFactor?: number;
  localities?: Locality[];
}

const BANGALORE_RENT_REF_INR = 24000; // the rentIndex denominator

function buildCity(r: RawCity): City {
  const isUS = r.country === "USA";
  const pl = r.priceLevel;
  const indexes: CostIndexes = {
    rentIndex: Math.round((localToInr(r.rent1bhkBase, r.currency) / BANGALORE_RENT_REF_INR) * 100),
    utilitiesIndex: Math.round(pl * 0.85),
    groceryIndex: Math.round(pl * 0.9),
    restaurantIndex: Math.round(pl),
    transportIndex: Math.round(Math.max(55, pl * 0.8)),
    childcareIndex: Math.round(pl * 1.2),
    healthcareIndex: Math.round(pl * (isUS ? 2.2 : 0.9)),
    entertainmentIndex: Math.round(pl),
  };
  const costIndex = Math.round(
    indexes.rentIndex * 0.4 + indexes.groceryIndex * 0.2 + indexes.restaurantIndex * 0.2 + indexes.entertainmentIndex * 0.2,
  );
  return {
    ...indexes,
    id: r.id,
    name: r.name,
    country: r.country,
    flag: r.flag,
    region: r.region,
    currency: r.currency,
    tier: r.tier,
    costIndex,
    rent1bhkBase: r.rent1bhkBase,
    avgNetSalaryMonthly: r.avgNetSalaryMonthly,
    population: r.population,
    lifestyleRating: r.lifestyleRating,
    hasMetro: r.hasMetro ?? true,
    commuteFactor: r.commuteFactor ?? 1,
    blurb: r.blurb,
    emoji: r.emoji,
    localities: r.localities ?? GENERIC_LOCALITIES,
  };
}

/* ---- India (rich localities preserved) ---- */
const INDIA: RawCity[] = [
  {
    id: "bangalore", name: "Bangalore", country: "India", flag: "🇮🇳", region: "Karnataka", currency: "INR", tier: 1,
    emoji: "🌆", blurb: "India's tech capital — great salaries, brutal traffic, eternal startup energy.",
    rent1bhkBase: 24000, avgNetSalaryMonthly: 60000, population: 13000000, lifestyleRating: 72, priceLevel: 100,
    hasMetro: true, commuteFactor: 1.15,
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
    id: "mumbai", name: "Mumbai", country: "India", flag: "🇮🇳", region: "Maharashtra", currency: "INR", tier: 1,
    emoji: "🌊", blurb: "The city of dreams — and of rent that eats dreams for breakfast.",
    rent1bhkBase: 38000, avgNetSalaryMonthly: 65000, population: 21000000, lifestyleRating: 70, priceLevel: 135,
    hasMetro: true, commuteFactor: 1.05,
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
    id: "chennai", name: "Chennai", country: "India", flag: "🇮🇳", region: "Tamil Nadu", currency: "INR", tier: 1,
    emoji: "🏖️", blurb: "Filter coffee, beaches and surprisingly grounded living costs.",
    rent1bhkBase: 18000, avgNetSalaryMonthly: 52000, population: 11000000, lifestyleRating: 73, priceLevel: 90,
    hasMetro: true, commuteFactor: 1.05,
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
    id: "delhi-ncr", name: "Delhi NCR", country: "India", flag: "🇮🇳", region: "Delhi / UP / HR", currency: "INR", tier: 1,
    emoji: "🏛️", blurb: "Power, history and the country's best metro — pick your micro-city wisely.",
    rent1bhkBase: 24000, avgNetSalaryMonthly: 60000, population: 30000000, lifestyleRating: 71, priceLevel: 115,
    hasMetro: true, commuteFactor: 1.0,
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
    id: "kolkata", name: "Kolkata", country: "India", flag: "🇮🇳", region: "West Bengal", currency: "INR", tier: 1,
    emoji: "🎭", blurb: "Culture, adda and India's most affordable metropolitan living.",
    rent1bhkBase: 14000, avgNetSalaryMonthly: 45000, population: 15000000, lifestyleRating: 70, priceLevel: 85,
    hasMetro: true, commuteFactor: 0.95,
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
    id: "hyderabad", name: "Hyderabad", country: "India", flag: "🇮🇳", region: "Telangana", currency: "INR", tier: 1,
    emoji: "🕌", blurb: "Biryani, bandwidth and the best rent-to-salary ratio among the metros.",
    rent1bhkBase: 19000, avgNetSalaryMonthly: 58000, population: 10000000, lifestyleRating: 74, priceLevel: 90,
    hasMetro: true, commuteFactor: 1.05,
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
    id: "pune", name: "Pune", country: "India", flag: "🇮🇳", region: "Maharashtra", currency: "INR", tier: 1,
    emoji: "🎓", blurb: "Mumbai's cooler, calmer cousin — students, IT and pleasant weather.",
    rent1bhkBase: 19000, avgNetSalaryMonthly: 55000, population: 7000000, lifestyleRating: 76, priceLevel: 95,
    hasMetro: true, commuteFactor: 1.1,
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
    id: "ahmedabad", name: "Ahmedabad", country: "India", flag: "🇮🇳", region: "Gujarat", currency: "INR", tier: 2,
    emoji: "🪁", blurb: "Business-minded, clean and easy on the wallet — value living done right.",
    rent1bhkBase: 13000, avgNetSalaryMonthly: 45000, population: 8000000, lifestyleRating: 71, priceLevel: 80,
    hasMetro: true, commuteFactor: 1.0,
    localities: [
      { id: "sg-highway", name: "SG Highway", rentMultiplier: 1.25, vibe: "Corporate spine, modern" },
      { id: "satellite", name: "Satellite", rentMultiplier: 1.2, vibe: "Upscale, central-west" },
      { id: "bodakdev", name: "Bodakdev", rentMultiplier: 1.15, vibe: "Premium, cafes" },
      { id: "prahlad-nagar", name: "Prahlad Nagar", rentMultiplier: 1.1, vibe: "Young, planned" },
      { id: "maninagar", name: "Maninagar", rentMultiplier: 0.7, vibe: "East, traditional, value" },
      { id: "naranpura", name: "Naranpura", rentMultiplier: 0.8, vibe: "Residential, metro" },
    ],
  },
];

/* ---- Rest of the world (generic localities) ---- */
const WORLD: RawCity[] = [
  // USA
  { id: "new-york", name: "New York", country: "USA", flag: "🇺🇸", region: "New York", currency: "USD", tier: 1, emoji: "🗽", blurb: "The city that never sleeps — or saves. Limitless upside, ruthless rent.", rent1bhkBase: 4000, avgNetSalaryMonthly: 6500, population: 18800000, lifestyleRating: 80, priceLevel: 320 },
  { id: "san-francisco", name: "San Francisco", country: "USA", flag: "🇺🇸", region: "California", currency: "USD", tier: 1, emoji: "🌉", blurb: "Tech money meets the world's most expensive studios.", rent1bhkBase: 3400, avgNetSalaryMonthly: 8000, population: 4700000, lifestyleRating: 78, priceLevel: 330 },
  { id: "seattle", name: "Seattle", country: "USA", flag: "🇺🇸", region: "Washington", currency: "USD", tier: 1, emoji: "🌲", blurb: "Coffee, clouds and big tech paychecks with no state income tax.", rent1bhkBase: 2300, avgNetSalaryMonthly: 7000, population: 4000000, lifestyleRating: 82, priceLevel: 270 },
  { id: "austin", name: "Austin", country: "USA", flag: "🇺🇸", region: "Texas", currency: "USD", tier: 1, emoji: "🎸", blurb: "Live music, tacos and a tech boom — still (relatively) affordable.", rent1bhkBase: 1700, avgNetSalaryMonthly: 6000, population: 2300000, lifestyleRating: 83, priceLevel: 230 },
  { id: "chicago", name: "Chicago", country: "USA", flag: "🇺🇸", region: "Illinois", currency: "USD", tier: 1, emoji: "🌬️", blurb: "Big-city living without the coastal price tag.", rent1bhkBase: 2000, avgNetSalaryMonthly: 5800, population: 9500000, lifestyleRating: 79, priceLevel: 250 },
  { id: "boston", name: "Boston", country: "USA", flag: "🇺🇸", region: "Massachusetts", currency: "USD", tier: 1, emoji: "🎓", blurb: "Universities, biotech and historic-but-pricey neighbourhoods.", rent1bhkBase: 3000, avgNetSalaryMonthly: 6500, population: 4900000, lifestyleRating: 80, priceLevel: 300 },
  { id: "los-angeles", name: "Los Angeles", country: "USA", flag: "🇺🇸", region: "California", currency: "USD", tier: 1, emoji: "🌴", blurb: "Sunshine, sprawl and a car you can't live without.", rent1bhkBase: 2600, avgNetSalaryMonthly: 6000, population: 13000000, lifestyleRating: 78, priceLevel: 290, hasMetro: false, commuteFactor: 1.2 },
  { id: "dallas", name: "Dallas", country: "USA", flag: "🇺🇸", region: "Texas", currency: "USD", tier: 1, emoji: "🤠", blurb: "Space, low taxes and a strong job market.", rent1bhkBase: 1600, avgNetSalaryMonthly: 5800, population: 7600000, lifestyleRating: 79, priceLevel: 220, hasMetro: false, commuteFactor: 1.15 },
  { id: "san-diego", name: "San Diego", country: "USA", flag: "🇺🇸", region: "California", currency: "USD", tier: 1, emoji: "🏄", blurb: "Perfect weather, beaches and a premium to match.", rent1bhkBase: 2500, avgNetSalaryMonthly: 6000, population: 3300000, lifestyleRating: 84, priceLevel: 280 },
  { id: "denver", name: "Denver", country: "USA", flag: "🇺🇸", region: "Colorado", currency: "USD", tier: 1, emoji: "🏔️", blurb: "Mountains, outdoorsy living and a booming economy.", rent1bhkBase: 1900, avgNetSalaryMonthly: 6000, population: 2900000, lifestyleRating: 83, priceLevel: 250 },
  { id: "atlanta", name: "Atlanta", country: "USA", flag: "🇺🇸", region: "Georgia", currency: "USD", tier: 1, emoji: "🍑", blurb: "The capital of the South — value living, growing fast.", rent1bhkBase: 1800, avgNetSalaryMonthly: 5800, population: 6100000, lifestyleRating: 78, priceLevel: 230, hasMetro: false, commuteFactor: 1.2 },
  { id: "miami", name: "Miami", country: "USA", flag: "🇺🇸", region: "Florida", currency: "USD", tier: 1, emoji: "🌞", blurb: "Beaches and nightlife, no state income tax, rising rents.", rent1bhkBase: 2600, avgNetSalaryMonthly: 5200, population: 6200000, lifestyleRating: 79, priceLevel: 270 },
  // Canada
  { id: "toronto", name: "Toronto", country: "Canada", flag: "🇨🇦", region: "Ontario", currency: "CAD", tier: 1, emoji: "🍁", blurb: "Canada's finance & tech hub — diverse, vibrant, pricey.", rent1bhkBase: 2400, avgNetSalaryMonthly: 5000, population: 6400000, lifestyleRating: 84, priceLevel: 250 },
  { id: "vancouver", name: "Vancouver", country: "Canada", flag: "🇨🇦", region: "BC", currency: "CAD", tier: 1, emoji: "🏔️", blurb: "Mountains meet ocean — stunning, and among North America's priciest.", rent1bhkBase: 2600, avgNetSalaryMonthly: 5000, population: 2700000, lifestyleRating: 86, priceLevel: 260 },
  { id: "montreal", name: "Montreal", country: "Canada", flag: "🇨🇦", region: "Quebec", currency: "CAD", tier: 1, emoji: "⚜️", blurb: "European charm in North America — culture-rich and cheaper.", rent1bhkBase: 1600, avgNetSalaryMonthly: 4200, population: 4300000, lifestyleRating: 83, priceLevel: 210 },
  // UK
  { id: "london", name: "London", country: "UK", flag: "🇬🇧", region: "England", currency: "GBP", tier: 1, emoji: "🎡", blurb: "A global capital of finance and culture — and astonishing rent.", rent1bhkBase: 2100, avgNetSalaryMonthly: 3800, population: 9500000, lifestyleRating: 82, priceLevel: 300 },
  { id: "manchester", name: "Manchester", country: "UK", flag: "🇬🇧", region: "England", currency: "GBP", tier: 1, emoji: "⚽", blurb: "The North's powerhouse — younger, cheaper, on the up.", rent1bhkBase: 1100, avgNetSalaryMonthly: 2800, population: 2800000, lifestyleRating: 79, priceLevel: 210 },
  { id: "birmingham", name: "Birmingham", country: "UK", flag: "🇬🇧", region: "England", currency: "GBP", tier: 2, emoji: "🏭", blurb: "The UK's affordable second city, fast regenerating.", rent1bhkBase: 950, avgNetSalaryMonthly: 2600, population: 2600000, lifestyleRating: 76, priceLevel: 200 },
  // Germany
  { id: "berlin", name: "Berlin", country: "Germany", flag: "🇩🇪", region: "Berlin", currency: "EUR", tier: 1, emoji: "🐻", blurb: "Creative, edgy and (still) cheaper than most Western capitals.", rent1bhkBase: 1300, avgNetSalaryMonthly: 3200, population: 3700000, lifestyleRating: 84, priceLevel: 230 },
  { id: "munich", name: "Munich", country: "Germany", flag: "🇩🇪", region: "Bavaria", currency: "EUR", tier: 1, emoji: "🍺", blurb: "Wealthy, orderly and Germany's most expensive city.", rent1bhkBase: 1500, avgNetSalaryMonthly: 3800, population: 1500000, lifestyleRating: 89, priceLevel: 260 },
  { id: "frankfurt", name: "Frankfurt", country: "Germany", flag: "🇩🇪", region: "Hesse", currency: "EUR", tier: 1, emoji: "🏦", blurb: "Europe's banking capital — skyscrapers and solid salaries.", rent1bhkBase: 1250, avgNetSalaryMonthly: 3600, population: 2300000, lifestyleRating: 83, priceLevel: 240 },
  // Netherlands
  { id: "amsterdam", name: "Amsterdam", country: "Netherlands", flag: "🇳🇱", region: "North Holland", currency: "EUR", tier: 1, emoji: "🚲", blurb: "Canals, bikes and a brutal housing shortage.", rent1bhkBase: 1800, avgNetSalaryMonthly: 3500, population: 1200000, lifestyleRating: 90, priceLevel: 270 },
  { id: "rotterdam", name: "Rotterdam", country: "Netherlands", flag: "🇳🇱", region: "South Holland", currency: "EUR", tier: 1, emoji: "🚢", blurb: "Modern, architectural and more affordable than Amsterdam.", rent1bhkBase: 1300, avgNetSalaryMonthly: 3200, population: 1000000, lifestyleRating: 85, priceLevel: 230 },
  // Australia
  { id: "sydney", name: "Sydney", country: "Australia", flag: "🇦🇺", region: "NSW", currency: "AUD", tier: 1, emoji: "🏖️", blurb: "Harbour views and one of the world's most expensive housing markets.", rent1bhkBase: 2800, avgNetSalaryMonthly: 6500, population: 5300000, lifestyleRating: 86, priceLevel: 290 },
  { id: "melbourne", name: "Melbourne", country: "Australia", flag: "🇦🇺", region: "Victoria", currency: "AUD", tier: 1, emoji: "☕", blurb: "Coffee culture and liveability — consistently world-ranked.", rent1bhkBase: 2200, avgNetSalaryMonthly: 6000, population: 5100000, lifestyleRating: 88, priceLevel: 270 },
  { id: "brisbane", name: "Brisbane", country: "Australia", flag: "🇦🇺", region: "Queensland", currency: "AUD", tier: 1, emoji: "🌅", blurb: "Sunny, relaxed and cheaper than the southern capitals.", rent1bhkBase: 2000, avgNetSalaryMonthly: 5800, population: 2600000, lifestyleRating: 85, priceLevel: 250 },
  // Singapore
  { id: "singapore", name: "Singapore", country: "Singapore", flag: "🇸🇬", region: "Singapore", currency: "SGD", tier: 1, emoji: "🦁", blurb: "Spotless, safe and a global hub — at a global hub's price.", rent1bhkBase: 3000, avgNetSalaryMonthly: 5500, population: 5900000, lifestyleRating: 88, priceLevel: 300 },
  // UAE
  { id: "dubai", name: "Dubai", country: "UAE", flag: "🇦🇪", region: "Dubai", currency: "AED", tier: 1, emoji: "🏜️", blurb: "Tax-free salaries, glittering towers and a car-first lifestyle.", rent1bhkBase: 6500, avgNetSalaryMonthly: 18000, population: 3600000, lifestyleRating: 82, priceLevel: 230, hasMetro: true, commuteFactor: 1.1 },
  { id: "abu-dhabi", name: "Abu Dhabi", country: "UAE", flag: "🇦🇪", region: "Abu Dhabi", currency: "AED", tier: 1, emoji: "🕌", blurb: "The capital — calmer than Dubai, still tax-free.", rent1bhkBase: 5500, avgNetSalaryMonthly: 17000, population: 1500000, lifestyleRating: 81, priceLevel: 220, hasMetro: false, commuteFactor: 1.15 },
  // Japan
  { id: "tokyo", name: "Tokyo", country: "Japan", flag: "🇯🇵", region: "Kanto", currency: "JPY", tier: 1, emoji: "🗼", blurb: "Hyper-efficient, endlessly fascinating — surprisingly liveable on the money.", rent1bhkBase: 130000, avgNetSalaryMonthly: 380000, population: 37000000, lifestyleRating: 87, priceLevel: 250 },
  { id: "osaka", name: "Osaka", country: "Japan", flag: "🇯🇵", region: "Kansai", currency: "JPY", tier: 1, emoji: "🍜", blurb: "Japan's kitchen — friendlier prices than Tokyo, great food.", rent1bhkBase: 80000, avgNetSalaryMonthly: 330000, population: 19000000, lifestyleRating: 85, priceLevel: 210 },
  // South Korea
  { id: "seoul", name: "Seoul", country: "South Korea", flag: "🇰🇷", region: "Seoul", currency: "KRW", tier: 1, emoji: "🏯", blurb: "Ultra-connected, K-everything — and famous key-money deposits.", rent1bhkBase: 1100000, avgNetSalaryMonthly: 3500000, population: 25000000, lifestyleRating: 84, priceLevel: 240 },
  // France
  { id: "paris", name: "Paris", country: "France", flag: "🇫🇷", region: "Île-de-France", currency: "EUR", tier: 1, emoji: "🗼", blurb: "Romance, culture and tiny apartments at grand prices.", rent1bhkBase: 1400, avgNetSalaryMonthly: 3000, population: 11000000, lifestyleRating: 83, priceLevel: 270 },
  // Switzerland
  { id: "zurich", name: "Zurich", country: "Switzerland", flag: "🇨🇭", region: "Zurich", currency: "CHF", tier: 1, emoji: "🏔️", blurb: "The world's highest salaries — and highest prices to match.", rent1bhkBase: 2200, avgNetSalaryMonthly: 7500, population: 1400000, lifestyleRating: 92, priceLevel: 400 },
  // Ireland
  { id: "dublin", name: "Dublin", country: "Ireland", flag: "🇮🇪", region: "Leinster", currency: "EUR", tier: 1, emoji: "🍀", blurb: "Europe's tech HQ — big salaries, painful housing crunch.", rent1bhkBase: 2000, avgNetSalaryMonthly: 3800, population: 1400000, lifestyleRating: 81, priceLevel: 270 },
  // Sweden
  { id: "stockholm", name: "Stockholm", country: "Sweden", flag: "🇸🇪", region: "Stockholm", currency: "SEK", tier: 1, emoji: "❄️", blurb: "Design, nature and a strong startup scene.", rent1bhkBase: 14000, avgNetSalaryMonthly: 38000, population: 2400000, lifestyleRating: 88, priceLevel: 250 },
  // Denmark
  { id: "copenhagen", name: "Copenhagen", country: "Denmark", flag: "🇩🇰", region: "Capital Region", currency: "DKK", tier: 1, emoji: "🚲", blurb: "Hygge, bikes and consistently top-ranked happiness.", rent1bhkBase: 11000, avgNetSalaryMonthly: 32000, population: 2100000, lifestyleRating: 90, priceLevel: 270 },
  // New Zealand
  { id: "auckland", name: "Auckland", country: "New Zealand", flag: "🇳🇿", region: "Auckland", currency: "NZD", tier: 1, emoji: "⛵", blurb: "Island life, big-sky living — and a serious housing squeeze.", rent1bhkBase: 2400, avgNetSalaryMonthly: 5500, population: 1700000, lifestyleRating: 85, priceLevel: 250 },
  // Spain
  { id: "madrid", name: "Madrid", country: "Spain", flag: "🇪🇸", region: "Madrid", currency: "EUR", tier: 1, emoji: "🐻", blurb: "Sunny, social and a fraction of Northern Europe's costs.", rent1bhkBase: 1200, avgNetSalaryMonthly: 2400, population: 6700000, lifestyleRating: 85, priceLevel: 200 },
  { id: "barcelona", name: "Barcelona", country: "Spain", flag: "🇪🇸", region: "Catalonia", currency: "EUR", tier: 1, emoji: "🏖️", blurb: "Beaches, Gaudí and a magnet for remote workers.", rent1bhkBase: 1250, avgNetSalaryMonthly: 2400, population: 5600000, lifestyleRating: 86, priceLevel: 210 },
  // Italy
  { id: "milan", name: "Milan", country: "Italy", flag: "🇮🇹", region: "Lombardy", currency: "EUR", tier: 1, emoji: "👗", blurb: "Italy's finance & fashion capital — pricier than the rest of the country.", rent1bhkBase: 1300, avgNetSalaryMonthly: 2600, population: 3200000, lifestyleRating: 82, priceLevel: 230 },
  { id: "rome", name: "Rome", country: "Italy", flag: "🇮🇹", region: "Lazio", currency: "EUR", tier: 1, emoji: "🏛️", blurb: "Living among millennia of history at a (relatively) gentle price.", rent1bhkBase: 1150, avgNetSalaryMonthly: 2300, population: 4300000, lifestyleRating: 81, priceLevel: 210 },
  // Portugal
  { id: "lisbon", name: "Lisbon", country: "Portugal", flag: "🇵🇹", region: "Lisbon", currency: "EUR", tier: 1, emoji: "🚋", blurb: "Sun, trams and Europe's darling for expats — costs are rising fast.", rent1bhkBase: 1200, avgNetSalaryMonthly: 1700, population: 2900000, lifestyleRating: 84, priceLevel: 200 },
  // Thailand
  { id: "bangkok", name: "Bangkok", country: "Thailand", flag: "🇹🇭", region: "Bangkok", currency: "THB", tier: 1, emoji: "🛺", blurb: "Street food, skytrains and a digital-nomad magnet — gentle on the wallet.", rent1bhkBase: 18000, avgNetSalaryMonthly: 45000, population: 11000000, lifestyleRating: 80, priceLevel: 95 },
  // Hong Kong
  { id: "hong-kong", name: "Hong Kong", country: "Hong Kong", flag: "🇭🇰", region: "Hong Kong", currency: "HKD", tier: 1, emoji: "🏙️", blurb: "A vertical global finance hub with the planet's most punishing rents.", rent1bhkBase: 17000, avgNetSalaryMonthly: 28000, population: 7500000, lifestyleRating: 80, priceLevel: 320 },
  // Mexico
  { id: "mexico-city", name: "Mexico City", country: "Mexico", flag: "🇲🇽", region: "CDMX", currency: "MXN", tier: 1, emoji: "🌮", blurb: "Vast, vibrant and a remote-work favourite — rents climbing fast.", rent1bhkBase: 16000, avgNetSalaryMonthly: 28000, population: 22000000, lifestyleRating: 78, priceLevel: 150 },
  // Austria
  { id: "vienna", name: "Vienna", country: "Austria", flag: "🇦🇹", region: "Vienna", currency: "EUR", tier: 1, emoji: "🎻", blurb: "Imperial elegance and perennial #1 quality-of-life rankings.", rent1bhkBase: 1100, avgNetSalaryMonthly: 2600, population: 2000000, lifestyleRating: 92, priceLevel: 230 },
  // Poland
  { id: "warsaw", name: "Warsaw", country: "Poland", flag: "🇵🇱", region: "Masovia", currency: "PLN", tier: 1, emoji: "🏯", blurb: "Central Europe's rising tech hub — strong value, fast growth.", rent1bhkBase: 3400, avgNetSalaryMonthly: 7000, population: 1800000, lifestyleRating: 83, priceLevel: 180 },
];

export const CITIES: City[] = [...INDIA, ...WORLD]
  .map(buildCity)
  .sort((a, b) => a.name.localeCompare(b.name));

export const CITY_MAP: Record<string, City> = Object.fromEntries(CITIES.map((c) => [c.id, c]));

export function getCity(id: string): City | undefined {
  return CITY_MAP[id];
}

export function getLocality(cityId: string, localityId: string): Locality | undefined {
  return getCity(cityId)?.localities.find((l) => l.id === localityId);
}

/** Distinct countries with their cities, for explorer grouping/filtering. */
export const COUNTRIES: { country: string; flag: string; cities: City[] }[] = Object.values(
  CITIES.reduce<Record<string, { country: string; flag: string; cities: City[] }>>((acc, c) => {
    (acc[c.country] ??= { country: c.country, flag: c.flag, cities: [] }).cities.push(c);
    return acc;
  }, {}),
).sort((a, b) => a.country.localeCompare(b.country));
