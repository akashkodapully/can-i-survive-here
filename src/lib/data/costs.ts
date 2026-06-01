import type {
  AlcoholFrequency,
  CookingFrequency,
  DeliveryFrequency,
  DistanceBand,
  EatingOut,
  Fitness,
  FoodPreference,
  HousingType,
  Industry,
  Shopping,
  SmokingFrequency,
  SocialLife,
  StreamingService,
  TransportMode,
  TravelFrequency,
} from "@/lib/types";

/**
 * All monetary "base" values below are calibrated to a city cost-index of 100
 * (≈ Bangalore, 2026). The engine scales them by the chosen city's index and,
 * for rent, by the city's reference 1BHK base and the locality multiplier.
 */

/* ----------------------------- Housing ----------------------------------- */
// Multiplier applied to the city's reference (mid-locality, unshared) 1BHK rent.
export const HOUSING_RENT_MULTIPLIER: Record<HousingType, number> = {
  with_parents: 0,
  shared_pg: 0.5, // a PG room ≈ half a 1BHK; meals often bundled (see foodIncluded)
  shared_flat: 0.62, // your share of a 2BHK split with flatmates
  studio: 0.78,
  "1bhk": 1.0,
  "2bhk": 1.62,
};

// PG rent typically bundles 2 meals/day — reduce food spend when true.
export const HOUSING_FOOD_INCLUDED: Record<HousingType, boolean> = {
  with_parents: true,
  shared_pg: true,
  shared_flat: false,
  studio: false,
  "1bhk": false,
  "2bhk": false,
};

// One-time-ish monthly amortised maintenance/society charges at index 100.
export const HOUSING_UPKEEP: Record<HousingType, number> = {
  with_parents: 0,
  shared_pg: 0,
  shared_flat: 900,
  studio: 1100,
  "1bhk": 1600,
  "2bhk": 2600,
};

/* ----------------------------- Transport --------------------------------- */
export interface TransportProfile {
  baseMonthly: number; // ₹ at 5–10km reference
  distanceMult: Record<DistanceBand, number>;
  timeMinutes: Record<DistanceBand, number>; // one-way
  surgeSensitive: boolean; // scales with city commuteFactor
}

export const TRANSPORT_PROFILE: Record<TransportMode, TransportProfile> = {
  wfh: {
    baseMonthly: 0,
    distanceMult: { under5: 0, "5to10": 0, "10to20": 0, over20: 0 },
    timeMinutes: { under5: 0, "5to10": 0, "10to20": 0, over20: 0 },
    surgeSensitive: false,
  },
  bike: {
    baseMonthly: 1800,
    distanceMult: { under5: 0.6, "5to10": 1, "10to20": 1.7, over20: 2.6 },
    timeMinutes: { under5: 12, "5to10": 25, "10to20": 45, over20: 70 },
    surgeSensitive: false,
  },
  metro: {
    baseMonthly: 1600,
    distanceMult: { under5: 0.7, "5to10": 1, "10to20": 1.4, over20: 1.8 },
    timeMinutes: { under5: 18, "5to10": 32, "10to20": 48, over20: 68 },
    surgeSensitive: false,
  },
  bus: {
    baseMonthly: 900,
    distanceMult: { under5: 0.7, "5to10": 1, "10to20": 1.3, over20: 1.6 },
    timeMinutes: { under5: 22, "5to10": 40, "10to20": 62, over20: 85 },
    surgeSensitive: false,
  },
  auto: {
    baseMonthly: 4500,
    distanceMult: { under5: 0.6, "5to10": 1, "10to20": 1.9, over20: 3.0 },
    timeMinutes: { under5: 14, "5to10": 28, "10to20": 50, over20: 78 },
    surgeSensitive: true,
  },
  cab: {
    baseMonthly: 9000,
    distanceMult: { under5: 0.55, "5to10": 1, "10to20": 1.9, over20: 3.1 },
    timeMinutes: { under5: 16, "5to10": 30, "10to20": 52, over20: 80 },
    surgeSensitive: true,
  },
  car: {
    baseMonthly: 7000, // fuel + maintenance + parking; EMI handled separately
    distanceMult: { under5: 0.7, "5to10": 1, "10to20": 1.6, over20: 2.4 },
    timeMinutes: { under5: 15, "5to10": 28, "10to20": 50, over20: 76 },
    surgeSensitive: true,
  },
};

/* ------------------------------- Food ------------------------------------ */
// Monthly grocery base by how often you cook (at index 100, single person).
export const GROCERY_BASE: Record<CookingFrequency, number> = {
  never: 1200, // condiments, water, snacks only
  sometimes: 3200,
  mostly: 5200,
  always: 6500,
};

export const FOOD_PREFERENCE_MULT: Record<FoodPreference, number> = {
  vegetarian: 1.0,
  non_vegetarian: 1.22,
  premium_foodie: 1.7,
};

// Monthly restaurant dine-out spend at index 100.
export const EATING_OUT_BASE: Record<EatingOut, number> = {
  rarely: 800,
  weekly: 2800,
  multiple_weekly: 6500,
  daily: 13000,
};

// Monthly food-delivery spend at index 100.
export const DELIVERY_BASE: Record<DeliveryFrequency, number> = {
  never: 0,
  occasionally: 1600,
  frequently: 4800,
  addicted: 9500,
};

/* ----------------------------- Lifestyle --------------------------------- */
export const SOCIAL_BASE: Record<SocialLife, number> = {
  introvert: 600,
  casual: 2200,
  active: 5000,
  party_animal: 11000,
};

export const SHOPPING_BASE: Record<Shopping, number> = {
  minimal: 1000,
  average: 3000,
  frequent: 6500,
  luxury: 15000,
};

export const FITNESS_BASE: Record<Fitness, number> = {
  none: 0,
  budget_gym: 1200,
  premium_gym: 3500,
};

// Travel is annual at index 100 — engine divides by 12 for monthly burden.
export const TRAVEL_ANNUAL_BASE: Record<TravelFrequency, number> = {
  never: 0,
  quarterly: 60000,
  monthly: 180000,
};

// Monthly alcohol spend at index 100. Scales with city — metros tax it hard.
export const ALCOHOL_BASE: Record<AlcoholFrequency, number> = {
  none: 0,
  social: 1500, // a couple of outings a month
  regular: 4500, // a weekly habit
  heavy: 9500, // several times a week
};

// Monthly smoking spend (₹). Cigarette MRP is roughly uniform nationally, so
// this is only mildly city-scaled in the engine.
export const SMOKING_BASE: Record<SmokingFrequency, number> = {
  none: 0,
  occasional: 800, // social / weekend smoker
  regular: 4500, // ~half a pack a day
  heavy: 9500, // a pack a day or more
};

// Fixed nationwide subscription prices (₹/month), not index-scaled.
export const STREAMING_PRICE: Record<StreamingService, number> = {
  netflix: 499,
  prime: 150,
  hotstar: 280,
  spotify: 119,
  youtube_premium: 149,
  jiocinema: 99,
  apple_one: 195,
};

/* ----------------------------- Essentials -------------------------------- */
// Baseline unavoidable monthly costs at index 100 (utilities, mobile, internet,
// toiletries, basic healthcare buffer). Scales with city index and household.
export const ESSENTIALS_BASE = {
  utilities: 1800, // electricity + water + gas + maintenance staff share
  mobileInternet: 1100,
  toiletriesMisc: 1500,
  healthBuffer: 1200,
};

/* ----------------------- Career raise profiles --------------------------- */
// Annual real raise range used to soften/strengthen the user's stated raise.
export const INDUSTRY_RAISE_BIAS: Record<Industry, number> = {
  software: 1.0,
  sales: 0.9, // volatile, variable-heavy
  customer_support: 0.6,
  finance: 0.95,
  marketing: 0.8,
  operations: 0.75,
};

/* -------------------------- Goal target amounts -------------------------- */
// Base target ₹ at index 100; house/car scale with city index, others fixed.
export const GOAL_BASE_TARGET = {
  buy_bike: 130000,
  buy_car: 900000,
  buy_house_downpayment: 2000000, // 20% of a modest starter home
  mba: 2500000,
  international_trip: 200000,
} as const;
