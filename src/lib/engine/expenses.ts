import { getCity, getLocality, type City, type Locality } from "@/lib/data/cities";
import { localToInr } from "@/lib/currency";
import {
  ALCOHOL_BASE,
  DELIVERY_BASE,
  EATING_OUT_BASE,
  ESSENTIALS_BASE,
  FITNESS_BASE,
  FOOD_PREFERENCE_MULT,
  GROCERY_BASE,
  HOUSING_FOOD_INCLUDED,
  HOUSING_RENT_MULTIPLIER,
  HOUSING_UPKEEP,
  SHOPPING_BASE,
  SMOKING_BASE,
  SOCIAL_BASE,
  STREAMING_PRICE,
  TRANSPORT_PROFILE,
  TRAVEL_ANNUAL_BASE,
} from "@/lib/data/costs";
import type { ExpenseLine, SimulationInput } from "@/lib/types";

export interface ExpenseBreakdown {
  city: City;
  locality: Locality;
  lines: ExpenseLine[];
  total: number;
  commute: { monthlyCost: number; roundTripMinutes: number; monthlyHours: number };
}

export function grossMonthlyIncome(input: SimulationInput): number {
  return (
    input.monthlyInHand +
    (input.commissionsMonthly ?? 0) +
    (input.freelanceMonthly ?? 0) +
    (input.bonusAnnual ?? 0) / 12
  );
}

/** Effective rent multiplier vs. the city reference 1BHK, accounting for sharing. */
function rentMultiplier(input: SimulationInput): number {
  switch (input.housing) {
    case "with_parents":
      return 0;
    case "shared_pg":
      return HOUSING_RENT_MULTIPLIER.shared_pg;
    case "shared_flat": {
      // A shared 2–3BHK (~1.55× a 1BHK) split across all occupants.
      const occupants = Math.max(1, (input.flatmates ?? 1) + 1);
      return 1.55 / occupants;
    }
    default:
      return HOUSING_RENT_MULTIPLIER[input.housing];
  }
}

export function computeExpenses(input: SimulationInput): ExpenseBreakdown {
  const city = getCity(input.cityId);
  const locality = getLocality(input.cityId, input.localityId);
  if (!city || !locality) {
    throw new Error(`Unknown city/locality: ${input.cityId}/${input.localityId}`);
  }

  // Per-category cost scaling (all indexes normalised to Bangalore = 100).
  const groceryScale = city.groceryIndex / 100;
  const restaurantScale = city.restaurantIndex / 100;
  const entScale = city.entertainmentIndex / 100;
  const utilScale = city.utilitiesIndex / 100;
  const transportScale = city.transportIndex / 100;
  const lines: ExpenseLine[] = [];

  /* ------------------------------ Housing ------------------------------ */
  // City rent is stored in local currency — convert to the INR base unit.
  const rentLocal = city.rent1bhkBase * locality.rentMultiplier * rentMultiplier(input);
  const rent = Math.round(localToInr(rentLocal, city.currency));
  const livingWithParents = input.housing === "with_parents";
  const isShared = input.housing === "shared_pg" || input.housing === "shared_flat";

  if (rent > 0) {
    lines.push({
      key: "rent",
      label: "Rent",
      amount: rent,
      category: "housing",
      note: `${locality.name} · ${input.housing.replace("_", " ")}`,
    });
  }
  const upkeep = Math.round(HOUSING_UPKEEP[input.housing] * utilScale);
  if (upkeep > 0) {
    lines.push({ key: "upkeep", label: "Maintenance & society", amount: upkeep, category: "housing" });
  }

  /* ----------------------------- Transport ----------------------------- */
  const profile = TRANSPORT_PROFILE[input.transport];
  const surge = profile.surgeSensitive ? city.commuteFactor : 1;
  const commuteCost = Math.round(
    profile.baseMonthly * profile.distanceMult[input.distance] * surge * transportScale,
  );
  const oneWay = profile.timeMinutes[input.distance];
  const roundTripMinutes = oneWay * 2;
  const monthlyHours = Math.round((roundTripMinutes * 22) / 60);
  if (commuteCost > 0) {
    lines.push({
      key: "commute",
      label: "Commute",
      amount: commuteCost,
      category: "transport",
      note: monthlyHours > 0 ? `~${monthlyHours} hrs/month travelling` : undefined,
    });
  }

  /* -------------------------------- Food ------------------------------- */
  const foodIncluded = HOUSING_FOOD_INCLUDED[input.housing];
  const groceryRaw = GROCERY_BASE[input.cooking] * FOOD_PREFERENCE_MULT[input.foodPreference];
  const grocery = Math.round(groceryRaw * groceryScale * (foodIncluded ? 0.25 : 1));
  if (grocery > 0) {
    lines.push({
      key: "groceries",
      label: foodIncluded ? "Groceries (PG meals included)" : "Groceries",
      amount: grocery,
      category: "food",
    });
  }

  const prefOutMult =
    input.foodPreference === "premium_foodie" ? 1.4 : input.foodPreference === "non_vegetarian" ? 1.1 : 1;
  const eatingOut = Math.round(EATING_OUT_BASE[input.eatingOut] * restaurantScale * prefOutMult);
  if (eatingOut > 0) {
    lines.push({ key: "eating_out", label: "Eating out", amount: eatingOut, category: "food" });
  }
  const delivery = Math.round(DELIVERY_BASE[input.delivery] * restaurantScale * prefOutMult);
  if (delivery > 0) {
    lines.push({ key: "delivery", label: "Food delivery", amount: delivery, category: "food" });
  }

  /* ----------------------------- Lifestyle ----------------------------- */
  const social = Math.round(SOCIAL_BASE[input.social] * entScale);
  if (social > 0) lines.push({ key: "social", label: "Social life", amount: social, category: "lifestyle" });

  const shopping = Math.round(SHOPPING_BASE[input.shopping] * entScale);
  if (shopping > 0) lines.push({ key: "shopping", label: "Shopping", amount: shopping, category: "lifestyle" });

  const fitness = Math.round(FITNESS_BASE[input.fitness] * entScale);
  if (fitness > 0) lines.push({ key: "fitness", label: "Fitness", amount: fitness, category: "lifestyle" });

  const travel = Math.round(TRAVEL_ANNUAL_BASE[input.travel] / 12);
  if (travel > 0)
    lines.push({ key: "travel", label: "Travel & trips", amount: travel, category: "lifestyle", note: "amortised monthly" });

  const streamingRaw = (input.streaming ?? []).reduce((sum, s) => sum + STREAMING_PRICE[s], 0);
  const streaming = Math.round(streamingRaw * entScale);
  if (streaming > 0)
    lines.push({
      key: "streaming",
      label: "Subscriptions",
      amount: streaming,
      category: "lifestyle",
      note: `${input.streaming.length} service${input.streaming.length > 1 ? "s" : ""}`,
    });

  // Vices — scale with local entertainment/price level (taxes vary widely).
  const alcohol = Math.round(ALCOHOL_BASE[input.alcohol ?? "none"] * entScale);
  if (alcohol > 0)
    lines.push({ key: "alcohol", label: "Alcohol", amount: alcohol, category: "lifestyle" });

  const smoking = Math.round(SMOKING_BASE[input.smoking ?? "none"] * (0.92 + entScale * 0.08));
  if (smoking > 0)
    lines.push({ key: "smoking", label: "Smoking", amount: smoking, category: "lifestyle" });

  /* --------------------------- Family support -------------------------- */
  if (input.supportParents > 0)
    lines.push({ key: "support_parents", label: "Supporting parents", amount: input.supportParents, category: "family" });
  if (input.sendMoneyHome > 0)
    lines.push({ key: "send_home", label: "Money sent home", amount: input.sendMoneyHome, category: "family" });
  if (input.siblingFees > 0)
    lines.push({ key: "sibling_fees", label: "Sibling's education", amount: input.siblingFees, category: "family" });

  /* -------------------------------- Debt ------------------------------- */
  if (input.educationLoanEmi > 0)
    lines.push({ key: "edu_loan", label: "Education loan EMI", amount: input.educationLoanEmi, category: "debt" });
  if (input.personalLoanEmi > 0)
    lines.push({ key: "personal_loan", label: "Personal loan EMI", amount: input.personalLoanEmi, category: "debt" });
  if (input.otherEmis > 0)
    lines.push({ key: "other_emi", label: "Other EMIs", amount: input.otherEmis, category: "debt" });
  if (input.creditCardOutstanding > 0) {
    const ccMin = Math.round(input.creditCardOutstanding * 0.05);
    lines.push({
      key: "credit_card",
      label: "Credit card servicing",
      amount: ccMin,
      category: "debt",
      note: "5% min due — interest compounds fast",
    });
  }

  /* ----------------------------- Essentials ---------------------------- */
  const householdFactor = livingWithParents ? 0.4 : isShared ? 0.7 : 1;
  const essentials = Math.round(
    (ESSENTIALS_BASE.utilities +
      ESSENTIALS_BASE.mobileInternet +
      ESSENTIALS_BASE.toiletriesMisc +
      ESSENTIALS_BASE.healthBuffer) *
      utilScale *
      householdFactor,
  );
  lines.push({
    key: "essentials",
    label: "Utilities, phone & essentials",
    amount: essentials,
    category: "essentials",
  });

  const total = lines.reduce((sum, l) => sum + l.amount, 0);

  return {
    city,
    locality,
    lines,
    total,
    commute: { monthlyCost: commuteCost, roundTripMinutes, monthlyHours },
  };
}

export function sumByCategory(lines: ExpenseLine[]): Record<string, number> {
  return lines.reduce<Record<string, number>>((acc, l) => {
    acc[l.category] = (acc[l.category] ?? 0) + l.amount;
    return acc;
  }, {});
}
