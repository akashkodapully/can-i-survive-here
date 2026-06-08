import { z } from "zod";

/* -------------------------------------------------------------------------- */
/*                              Enumerations                                   */
/* -------------------------------------------------------------------------- */

export const HOUSING_TYPES = [
  "with_parents",
  "shared_pg",
  "shared_flat",
  "studio",
  "1bhk",
  "2bhk",
] as const;
export type HousingType = (typeof HOUSING_TYPES)[number];

export const TRANSPORT_MODES = [
  "wfh",
  "bike",
  "metro",
  "bus",
  "auto",
  "cab",
  "car",
] as const;
export type TransportMode = (typeof TRANSPORT_MODES)[number];

export const DISTANCE_BANDS = ["under5", "5to10", "10to20", "over20"] as const;
export type DistanceBand = (typeof DISTANCE_BANDS)[number];

export const COOKING_FREQUENCY = ["never", "sometimes", "mostly", "always"] as const;
export type CookingFrequency = (typeof COOKING_FREQUENCY)[number];

export const FOOD_PREFERENCE = ["vegetarian", "non_vegetarian", "premium_foodie"] as const;
export type FoodPreference = (typeof FOOD_PREFERENCE)[number];

export const EATING_OUT = ["rarely", "weekly", "multiple_weekly", "daily"] as const;
export type EatingOut = (typeof EATING_OUT)[number];

export const DELIVERY_FREQUENCY = ["never", "occasionally", "frequently", "addicted"] as const;
export type DeliveryFrequency = (typeof DELIVERY_FREQUENCY)[number];

export const SOCIAL_LIFE = ["introvert", "casual", "active", "party_animal"] as const;
export type SocialLife = (typeof SOCIAL_LIFE)[number];

export const SHOPPING = ["minimal", "average", "frequent", "luxury"] as const;
export type Shopping = (typeof SHOPPING)[number];

export const FITNESS = ["none", "budget_gym", "premium_gym"] as const;
export type Fitness = (typeof FITNESS)[number];

export const TRAVEL_FREQUENCY = ["never", "quarterly", "monthly"] as const;
export type TravelFrequency = (typeof TRAVEL_FREQUENCY)[number];

export const ALCOHOL_FREQUENCY = ["none", "social", "regular", "heavy"] as const;
export type AlcoholFrequency = (typeof ALCOHOL_FREQUENCY)[number];

export const SMOKING_FREQUENCY = ["none", "occasional", "regular", "heavy"] as const;
export type SmokingFrequency = (typeof SMOKING_FREQUENCY)[number];

export const STREAMING_SERVICES = [
  "netflix",
  "prime",
  "hotstar",
  "spotify",
  "youtube_premium",
  "jiocinema",
  "apple_one",
] as const;
export type StreamingService = (typeof STREAMING_SERVICES)[number];

export const INDUSTRIES = [
  "software",
  "sales",
  "customer_support",
  "finance",
  "marketing",
  "operations",
] as const;
export type Industry = (typeof INDUSTRIES)[number];

export const GOALS = [
  "emergency_fund",
  "buy_bike",
  "buy_car",
  "buy_house",
  "mba",
  "international_trip",
  "financial_independence",
] as const;
export type Goal = (typeof GOALS)[number];

/* -------------------------------------------------------------------------- */
/*                            Input Zod schema                                 */
/* -------------------------------------------------------------------------- */

export const simulationInputSchema = z.object({
  // Income (monthly rupees unless noted)
  monthlyInHand: z.number().min(0).max(100_00_000),
  ctcAnnual: z.number().min(0).max(100_00_00_000).optional(),
  bonusAnnual: z.number().min(0).max(10_00_00_000).default(0),
  commissionsMonthly: z.number().min(0).max(50_00_000).default(0),
  freelanceMonthly: z.number().min(0).max(50_00_000).default(0),
  expectedRaisePct: z.number().min(0).max(100).default(8),

  // Location
  cityId: z.string().min(1),

  // Housing
  housing: z.enum(HOUSING_TYPES),
  flatmates: z.number().int().min(0).max(6).default(1), // for shared options
  rent: z.number().min(0).max(50_00_000).default(0), // the user's actual monthly rent / share

  // Commute
  transport: z.enum(TRANSPORT_MODES),
  distance: z.enum(DISTANCE_BANDS),

  // Food
  cooking: z.enum(COOKING_FREQUENCY),
  foodPreference: z.enum(FOOD_PREFERENCE),
  eatingOut: z.enum(EATING_OUT),
  delivery: z.enum(DELIVERY_FREQUENCY),

  // Lifestyle
  social: z.enum(SOCIAL_LIFE),
  shopping: z.enum(SHOPPING),
  fitness: z.enum(FITNESS),
  streaming: z.array(z.enum(STREAMING_SERVICES)).default([]),
  travel: z.enum(TRAVEL_FREQUENCY),
  alcohol: z.enum(ALCOHOL_FREQUENCY).default("none"),
  smoking: z.enum(SMOKING_FREQUENCY).default("none"),

  // Family responsibilities (monthly rupees)
  supportParents: z.number().min(0).max(50_00_000).default(0),
  sendMoneyHome: z.number().min(0).max(50_00_000).default(0),
  siblingFees: z.number().min(0).max(50_00_000).default(0),

  // Debt (monthly EMI rupees, except creditCardOutstanding which is a balance)
  educationLoanEmi: z.number().min(0).max(50_00_000).default(0),
  personalLoanEmi: z.number().min(0).max(50_00_000).default(0),
  creditCardOutstanding: z.number().min(0).max(100_00_000).default(0),
  otherEmis: z.number().min(0).max(50_00_000).default(0),

  // Career
  industry: z.enum(INDUSTRIES).default("software"),

  // Goals
  goals: z.array(z.enum(GOALS)).default([]),

  // Optional personal context
  age: z.number().int().min(16).max(75).optional(),
});

export type SimulationInput = z.infer<typeof simulationInputSchema>;

/* -------------------------------------------------------------------------- */
/*                            Result model                                     */
/* -------------------------------------------------------------------------- */

export interface ExpenseLine {
  key: string;
  label: string;
  amount: number; // monthly rupees
  category: ExpenseCategory;
  note?: string;
}

export type ExpenseCategory =
  | "housing"
  | "transport"
  | "food"
  | "lifestyle"
  | "family"
  | "debt"
  | "essentials";

export interface ScoreBand {
  id: string;
  label: string;
  min: number;
  max: number;
  color: string;
}

export interface LifestyleScore {
  score: number; // 0-100
  band: ScoreBand;
  subscores: { label: string; value: number; weight: number }[];
}

export interface Insight {
  id: string;
  severity: "critical" | "warning" | "positive" | "info";
  category: ExpenseCategory | "savings" | "general" | "goals";
  title: string;
  body: string;
}

export interface RealityCheck {
  headline: string;
  subtext: string;
  tone: "brutal" | "stern" | "neutral" | "warm" | "celebratory";
  emoji: string;
}

export interface ProjectionPoint {
  year: number;
  age?: number;
  income: number; // annual in-hand
  savingsContributed: number; // cumulative contributed
  netWorth: number; // cumulative incl. returns, minus debt
  emergencyFundMonths: number;
  liquidSavings: number;
  investments: number;
}

export interface GoalProgress {
  goal: Goal;
  label: string;
  targetAmount: number;
  monthsToReach: number | null; // null = not reachable within horizon
  reachableByYear: number | null;
  feasible: boolean;
}

export interface Verdict {
  label: "Comfortable" | "Tight but manageable" | "Financially risky" | "Not recommended";
  tone: "good" | "ok" | "warning" | "danger";
  summary: string;
}

export interface SimulationResult {
  input: SimulationInput;
  /** Display currency for every monetary value in this result (engine base = INR). */
  currency: import("@/lib/currency").CurrencyCode;
  grossMonthlyIncome: number;
  totalMonthlyExpenses: number;
  monthlySavings: number;
  annualSavings: number;
  savingsRatePct: number;
  necessitiesPct: number;
  affordabilityScore: number;
  financialStressScore: number;
  recommendedMinSalary: number;
  verdict: Verdict;
  expenses: ExpenseLine[];
  burdens: {
    housingPct: number;
    transportPct: number;
    foodPct: number;
    lifestylePct: number;
    familyPct: number;
    debtPct: number;
  };
  emergencyFundTargetMonths: number;
  monthsToEmergencyFund: number | null;
  lifestyle: LifestyleScore;
  realityCheck: RealityCheck;
  insights: Insight[];
  projections: ProjectionPoint[];
  goals: GoalProgress[];
  disposableAfterEssentials: number;
}
