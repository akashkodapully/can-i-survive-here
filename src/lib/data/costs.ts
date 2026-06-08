import type {
  AlcoholFrequency,
  CookingFrequency,
  DeliveryFrequency,
  DistanceBand,
  EatingOut,
  Fitness,
  FoodPreference,
  Industry,
  Shopping,
  SmokingFrequency,
  SocialLife,
  StreamingService,
  TransportMode,
  TravelFrequency,
} from "@/lib/types";

/**
 * Option → factor coefficients. These describe how a user's *choices* scale the
 * city's actual costs (which live in src/data/cities.json). Keeping the two
 * separate means city prices can be updated without touching this logic.
 */

export const WORK_DAYS_PER_MONTH = 22;

/* ------------------------------- Food ------------------------------------ */
// Multiplies the city's "groceriesSolo" baseline (which assumes you mostly cook).
export const COOKING_FACTOR: Record<CookingFrequency, number> = {
  never: 0.35,
  sometimes: 0.7,
  mostly: 1.0,
  always: 1.15,
};

export const FOOD_PREFERENCE_MULT: Record<FoodPreference, number> = {
  vegetarian: 1.0,
  non_vegetarian: 1.18,
  premium_foodie: 1.6,
};

// Restaurant meals eaten out per month.
export const EATING_OUT_MEALS: Record<EatingOut, number> = {
  rarely: 2,
  weekly: 5,
  multiple_weekly: 12,
  daily: 26,
};

// Food-delivery orders per month.
export const DELIVERY_ORDERS: Record<DeliveryFrequency, number> = {
  never: 0,
  occasionally: 4,
  frequently: 12,
  addicted: 24,
};

export const PREF_OUT_MULT: Record<FoodPreference, number> = {
  vegetarian: 1.0,
  non_vegetarian: 1.1,
  premium_foodie: 1.4,
};

/* ----------------------------- Lifestyle --------------------------------- */
// Multiplies the city's average "entertainment" spend (going out / fun).
export const SOCIAL_FACTOR: Record<SocialLife, number> = {
  introvert: 0.3,
  casual: 0.7,
  active: 1.3,
  party_animal: 2.4,
};

// Monthly shopping at cost-index 100; scaled by the city's cost index.
export const SHOPPING_BASE: Record<Shopping, number> = {
  minimal: 1000,
  average: 3000,
  frequent: 6500,
  luxury: 15000,
};

// Multiplies the city's average gym membership price.
export const FITNESS_FACTOR: Record<Fitness, number> = {
  none: 0,
  budget_gym: 0.6,
  premium_gym: 2.0,
};

// Annual travel spend at cost-index 100 (not strongly city-specific).
export const TRAVEL_ANNUAL_BASE: Record<TravelFrequency, number> = {
  never: 0,
  quarterly: 60000,
  monthly: 180000,
};

export const STREAMING_PRICE: Record<StreamingService, number> = {
  netflix: 499,
  prime: 150,
  hotstar: 280,
  spotify: 119,
  youtube_premium: 149,
  jiocinema: 99,
  apple_one: 195,
};

// Monthly alcohol spend at cost-index 100; scaled by the city's cost index.
export const ALCOHOL_BASE: Record<AlcoholFrequency, number> = {
  none: 0,
  social: 1500,
  regular: 4500,
  heavy: 9500,
};

// Cigarette packs per month.
export const SMOKING_PACKS: Record<SmokingFrequency, number> = {
  none: 0,
  occasional: 3,
  regular: 15,
  heavy: 30,
};

/* ----------------------------- Housing ----------------------------------- */
// PG and living-with-parents bundle most meals.
export const HOUSING_FOOD_INCLUDED: Record<string, boolean> = {
  with_parents: true,
  shared_pg: true,
  shared_flat: false,
  studio: false,
  "1bhk": false,
  "2bhk": false,
};

/* ----------------------------- Commute ----------------------------------- */
// One-way commute distance in km, by band.
export const DISTANCE_KM: Record<DistanceBand, number> = {
  under5: 4,
  "5to10": 8,
  "10to20": 15,
  over20: 26,
};

// Public-transport pass cost multiplier by distance.
export const PUBLIC_TRANSPORT_DIST_MULT: Record<DistanceBand, number> = {
  under5: 0.7,
  "5to10": 1.0,
  "10to20": 1.25,
  over20: 1.5,
};

// One-way commute time (minutes) by mode and band, for the "hours/month" note.
export const COMMUTE_MINUTES: Record<TransportMode, Record<DistanceBand, number>> = {
  wfh: { under5: 0, "5to10": 0, "10to20": 0, over20: 0 },
  bike: { under5: 12, "5to10": 25, "10to20": 45, over20: 70 },
  metro: { under5: 18, "5to10": 32, "10to20": 48, over20: 68 },
  bus: { under5: 22, "5to10": 40, "10to20": 62, over20: 85 },
  auto: { under5: 14, "5to10": 28, "10to20": 50, over20: 78 },
  cab: { under5: 16, "5to10": 30, "10to20": 52, over20: 80 },
  car: { under5: 15, "5to10": 28, "10to20": 50, over20: 76 },
};

/* ----------------------------- Essentials -------------------------------- */
// Toiletries, household items and small recurring odds and ends at index 100.
export const ESSENTIALS_MISC_BASE = 1400;

/* ----------------------- Career raise profiles --------------------------- */
export const INDUSTRY_RAISE_BIAS: Record<Industry, number> = {
  software: 1.0,
  sales: 0.9,
  customer_support: 0.6,
  finance: 0.95,
  marketing: 0.8,
  operations: 0.75,
};

/* -------------------------- Goal target amounts -------------------------- */
export const GOAL_BASE_TARGET = {
  buy_bike: 130000,
  buy_car: 900000,
  buy_house_downpayment: 2000000,
  mba: 2500000,
  international_trip: 200000,
} as const;
