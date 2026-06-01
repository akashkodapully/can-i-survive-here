import type {
  AlcoholFrequency,
  CookingFrequency,
  DeliveryFrequency,
  DistanceBand,
  EatingOut,
  Fitness,
  FoodPreference,
  Goal,
  HousingType,
  Industry,
  Shopping,
  SmokingFrequency,
  SocialLife,
  StreamingService,
  TransportMode,
  TravelFrequency,
} from "@/lib/types";

export interface OptionMeta<T extends string> {
  id: T;
  label: string;
  description: string;
  emoji?: string;
}

export const HOUSING_OPTIONS: OptionMeta<HousingType>[] = [
  { id: "with_parents", label: "Living with parents", description: "Zero rent — the ultimate savings cheat code", emoji: "🏡" },
  { id: "shared_pg", label: "Shared PG", description: "Room in a paying-guest, often meals included", emoji: "🛏️" },
  { id: "shared_flat", label: "Shared flat", description: "Split a flat with flatmates", emoji: "👥" },
  { id: "studio", label: "Studio / 1RK", description: "Compact private space of your own", emoji: "🚪" },
  { id: "1bhk", label: "1 BHK", description: "A proper one-bedroom to yourself", emoji: "🛋️" },
  { id: "2bhk", label: "2 BHK", description: "Room to breathe — or to host", emoji: "🏠" },
];

export const TRANSPORT_OPTIONS: OptionMeta<TransportMode>[] = [
  { id: "wfh", label: "Work from home", description: "No commute, just electricity & broadband", emoji: "🏠" },
  { id: "bike", label: "Bike / scooter", description: "Cheap, fast, monsoon-permitting", emoji: "🛵" },
  { id: "metro", label: "Metro", description: "Predictable, affordable, AC bliss", emoji: "🚇" },
  { id: "bus", label: "Bus", description: "The most economical wheels in town", emoji: "🚌" },
  { id: "auto", label: "Auto rickshaw", description: "Door-to-door, meter optional", emoji: "🛺" },
  { id: "cab", label: "Cab (Uber/Ola)", description: "Comfort that quietly drains accounts", emoji: "🚕" },
  { id: "car", label: "Own car", description: "Freedom plus fuel, EMI and parking", emoji: "🚗" },
];

export const DISTANCE_OPTIONS: OptionMeta<DistanceBand>[] = [
  { id: "under5", label: "Under 5 km", description: "Walkable on a good day", emoji: "📍" },
  { id: "5to10", label: "5–10 km", description: "The sweet spot for most cities", emoji: "🧭" },
  { id: "10to20", label: "10–20 km", description: "Plan for traffic", emoji: "🛣️" },
  { id: "over20", label: "20 km+", description: "Your commute is a part-time job", emoji: "🗺️" },
];

export const COOKING_OPTIONS: OptionMeta<CookingFrequency>[] = [
  { id: "never", label: "Never cook", description: "Kitchen is decorative", emoji: "🚫" },
  { id: "sometimes", label: "Sometimes", description: "Weekend experiments", emoji: "🍳" },
  { id: "mostly", label: "Mostly cook", description: "Home food is the default", emoji: "🥘" },
  { id: "always", label: "Always cook", description: "Tiffin-prepped and proud", emoji: "👨‍🍳" },
];

export const FOOD_PREFERENCE_OPTIONS: OptionMeta<FoodPreference>[] = [
  { id: "vegetarian", label: "Vegetarian", description: "Lighter on the grocery bill", emoji: "🥗" },
  { id: "non_vegetarian", label: "Non-vegetarian", description: "Chicken, eggs, the occasional mutton splurge", emoji: "🍗" },
  { id: "premium_foodie", label: "Premium foodie", description: "Artisanal, imported, exquisite — expensive", emoji: "🧀" },
];

export const EATING_OUT_OPTIONS: OptionMeta<EatingOut>[] = [
  { id: "rarely", label: "Rarely", description: "Special occasions only", emoji: "🗓️" },
  { id: "weekly", label: "Weekly", description: "One nice meal out a week", emoji: "🍽️" },
  { id: "multiple_weekly", label: "Multiple times / week", description: "Restaurants are a lifestyle", emoji: "🍷" },
  { id: "daily", label: "Daily", description: "Who has time to cook?", emoji: "🤑" },
];

export const DELIVERY_OPTIONS: OptionMeta<DeliveryFrequency>[] = [
  { id: "never", label: "Never order in", description: "Swiggy who?", emoji: "🚫" },
  { id: "occasionally", label: "Occasionally", description: "A treat now and then", emoji: "📦" },
  { id: "frequently", label: "Frequently", description: "The delivery guy knows your name", emoji: "🛵" },
  { id: "addicted", label: "Addicted", description: "Three apps, zero shame", emoji: "🔥" },
];

export const SOCIAL_OPTIONS: OptionMeta<SocialLife>[] = [
  { id: "introvert", label: "Introvert", description: "Home is the happy place", emoji: "🧘" },
  { id: "casual", label: "Casual", description: "Occasional meetups", emoji: "☕" },
  { id: "active", label: "Active social life", description: "Plans most weekends", emoji: "🎉" },
  { id: "party_animal", label: "Party animal", description: "Bottle service energy", emoji: "🍸" },
];

export const SHOPPING_OPTIONS: OptionMeta<Shopping>[] = [
  { id: "minimal", label: "Minimal", description: "Buy only what you need", emoji: "🛒" },
  { id: "average", label: "Average", description: "Normal sale-season shopping", emoji: "🛍️" },
  { id: "frequent", label: "Frequent", description: "Something arrives most weeks", emoji: "📦" },
  { id: "luxury", label: "Luxury", description: "Brands matter", emoji: "💎" },
];

export const FITNESS_OPTIONS: OptionMeta<Fitness>[] = [
  { id: "none", label: "No gym", description: "Park runs and push-ups", emoji: "🏃" },
  { id: "budget_gym", label: "Budget gym", description: "Neighbourhood iron temple", emoji: "🏋️" },
  { id: "premium_gym", label: "Premium gym", description: "Cult.fit / boutique studios", emoji: "💪" },
];

export const TRAVEL_OPTIONS: OptionMeta<TravelFrequency>[] = [
  { id: "never", label: "Never travel", description: "Staycations forever", emoji: "🛋️" },
  { id: "quarterly", label: "Quarterly", description: "A few trips a year", emoji: "✈️" },
  { id: "monthly", label: "Monthly", description: "Always have a trip booked", emoji: "🌍" },
];

export const ALCOHOL_OPTIONS: OptionMeta<AlcoholFrequency>[] = [
  { id: "none", label: "Don't drink", description: "Teetotaler — and the wallet thanks you", emoji: "🚫" },
  { id: "social", label: "Social", description: "A couple of outings a month", emoji: "🍺" },
  { id: "regular", label: "Regular", description: "A weekly habit", emoji: "🍷" },
  { id: "heavy", label: "Heavy", description: "Several times a week", emoji: "🥃" },
];

export const SMOKING_OPTIONS: OptionMeta<SmokingFrequency>[] = [
  { id: "none", label: "Non-smoker", description: "No spend, no health tax", emoji: "🚭" },
  { id: "occasional", label: "Occasional", description: "Social / weekend smoker", emoji: "🚬" },
  { id: "regular", label: "Regular", description: "About half a pack a day", emoji: "📦" },
  { id: "heavy", label: "Heavy", description: "A pack a day or more", emoji: "🔥" },
];

export const STREAMING_OPTIONS: OptionMeta<StreamingService>[] = [
  { id: "netflix", label: "Netflix", description: "₹499/mo", emoji: "🎬" },
  { id: "prime", label: "Prime Video", description: "₹299/mo equiv.", emoji: "📺" },
  { id: "hotstar", label: "JioHotstar", description: "₹299/mo", emoji: "⭐" },
  { id: "spotify", label: "Spotify", description: "₹119/mo", emoji: "🎵" },
  { id: "youtube_premium", label: "YouTube Premium", description: "₹149/mo", emoji: "▶️" },
  { id: "jiocinema", label: "JioCinema", description: "₹99/mo", emoji: "🍿" },
  { id: "apple_one", label: "Apple One", description: "₹195/mo", emoji: "🍎" },
];

export const INDUSTRY_OPTIONS: OptionMeta<Industry>[] = [
  { id: "software", label: "Software / IT", description: "Fast raises, high ceiling", emoji: "💻" },
  { id: "sales", label: "Sales", description: "Variable pay, big upside", emoji: "📈" },
  { id: "customer_support", label: "Customer support", description: "Steady, modest growth", emoji: "🎧" },
  { id: "finance", label: "Finance", description: "Strong, compounding pay", emoji: "🏦" },
  { id: "marketing", label: "Marketing", description: "Creative, mid growth", emoji: "📣" },
  { id: "operations", label: "Operations", description: "Reliable, structured growth", emoji: "⚙️" },
];

export const GOAL_OPTIONS: OptionMeta<Goal>[] = [
  { id: "emergency_fund", label: "Emergency fund", description: "6 months of expenses, your safety net", emoji: "🛟" },
  { id: "buy_bike", label: "Buy a bike", description: "Two wheels of freedom", emoji: "🏍️" },
  { id: "buy_car", label: "Buy a car", description: "Four wheels, EMIs included", emoji: "🚗" },
  { id: "buy_house", label: "Buy a house", description: "The big one — down payment goals", emoji: "🏠" },
  { id: "mba", label: "MBA / higher studies", description: "Invest in the next salary jump", emoji: "🎓" },
  { id: "international_trip", label: "International trip", description: "Passport stamps await", emoji: "🌏" },
  { id: "financial_independence", label: "Financial independence", description: "Work because you want to", emoji: "🔥" },
];
