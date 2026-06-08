import { getCity, type City } from "@/lib/data/cities";
import {
  ALCOHOL_BASE,
  COMMUTE_MINUTES,
  COOKING_FACTOR,
  DELIVERY_ORDERS,
  DISTANCE_KM,
  EATING_OUT_MEALS,
  ESSENTIALS_MISC_BASE,
  FITNESS_FACTOR,
  FOOD_PREFERENCE_MULT,
  HOUSING_FOOD_INCLUDED,
  PREF_OUT_MULT,
  PUBLIC_TRANSPORT_DIST_MULT,
  SHOPPING_BASE,
  SMOKING_PACKS,
  SOCIAL_FACTOR,
  STREAMING_PRICE,
  TRAVEL_ANNUAL_BASE,
  WORK_DAYS_PER_MONTH,
} from "@/lib/data/costs";
import type { ExpenseLine, SimulationInput } from "@/lib/types";

export interface ExpenseBreakdown {
  city: City;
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

export function computeExpenses(input: SimulationInput): ExpenseBreakdown {
  const city = getCity(input.cityId);
  if (!city) {
    throw new Error(`Unknown city: ${input.cityId}`);
  }

  const c = city.costs;
  const cityScale = city.costIndex / 100;
  const lines: ExpenseLine[] = [];

  /* ------------------------------ Housing ------------------------------ */
  const livingWithParents = input.housing === "with_parents";
  const isShared = input.housing === "shared_pg" || input.housing === "shared_flat";
  // The user tells us what they actually pay; we don't estimate it.
  const rent = livingWithParents ? 0 : Math.max(0, Math.round(input.rent ?? 0));

  if (rent > 0) {
    lines.push({
      key: "rent",
      label: "Rent",
      amount: rent,
      category: "housing",
      note: input.housing.replace(/_/g, " "),
    });
  }

  /* ----------------------------- Transport ----------------------------- */
  const oneWayKm = DISTANCE_KM[input.distance];
  const monthlyKm = oneWayKm * 2 * WORK_DAYS_PER_MONTH;
  let commuteCost = 0;
  switch (input.transport) {
    case "wfh":
      commuteCost = 0;
      break;
    case "metro":
    case "bus":
      commuteCost = Math.round(c.publicTransportMonthly * PUBLIC_TRANSPORT_DIST_MULT[input.distance]);
      break;
    case "bike":
      commuteCost = Math.round((monthlyKm / c.bikeMileage) * c.fuelPerLitre + c.bikeMaintenanceMonthly);
      break;
    case "car":
      commuteCost = Math.round(
        (monthlyKm / c.carMileage) * c.fuelPerLitre + c.carMaintenanceMonthly + c.parkingMonthly,
      );
      break;
    case "auto":
      commuteCost = Math.round(monthlyKm * c.autoPerKm);
      break;
    case "cab":
      commuteCost = Math.round(monthlyKm * c.cabPerKm);
      break;
  }
  const oneWayMin = COMMUTE_MINUTES[input.transport][input.distance];
  const roundTripMinutes = oneWayMin * 2;
  const monthlyHours = Math.round((roundTripMinutes * WORK_DAYS_PER_MONTH) / 60);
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
  const grocery = Math.round(
    c.groceriesSolo * COOKING_FACTOR[input.cooking] * FOOD_PREFERENCE_MULT[input.foodPreference] *
      (foodIncluded ? 0.25 : 1),
  );
  if (grocery > 0) {
    lines.push({
      key: "groceries",
      label: foodIncluded ? "Groceries (some meals included)" : "Groceries",
      amount: grocery,
      category: "food",
    });
  }

  const prefOut = PREF_OUT_MULT[input.foodPreference];
  const eatingOut = Math.round(EATING_OUT_MEALS[input.eatingOut] * c.mealOut * prefOut);
  if (eatingOut > 0) lines.push({ key: "eating_out", label: "Eating out", amount: eatingOut, category: "food" });

  const delivery = Math.round(DELIVERY_ORDERS[input.delivery] * c.deliveryOrder * prefOut);
  if (delivery > 0) lines.push({ key: "delivery", label: "Food delivery", amount: delivery, category: "food" });

  /* ----------------------------- Lifestyle ----------------------------- */
  const social = Math.round(c.entertainment * SOCIAL_FACTOR[input.social]);
  if (social > 0) lines.push({ key: "social", label: "Going out & fun", amount: social, category: "lifestyle" });

  const shopping = Math.round(SHOPPING_BASE[input.shopping] * cityScale);
  if (shopping > 0) lines.push({ key: "shopping", label: "Shopping", amount: shopping, category: "lifestyle" });

  const fitness = Math.round(c.gym * FITNESS_FACTOR[input.fitness]);
  if (fitness > 0) lines.push({ key: "fitness", label: "Fitness", amount: fitness, category: "lifestyle" });

  const travel = Math.round(TRAVEL_ANNUAL_BASE[input.travel] / 12);
  if (travel > 0)
    lines.push({ key: "travel", label: "Travel & trips", amount: travel, category: "lifestyle", note: "amortised monthly" });

  const streaming = (input.streaming ?? []).reduce((sum, s) => sum + STREAMING_PRICE[s], 0);
  if (streaming > 0)
    lines.push({
      key: "streaming",
      label: "Subscriptions",
      amount: streaming,
      category: "lifestyle",
      note: `${input.streaming.length} service${input.streaming.length > 1 ? "s" : ""}`,
    });

  const alcohol = Math.round(ALCOHOL_BASE[input.alcohol ?? "none"] * cityScale);
  if (alcohol > 0) lines.push({ key: "alcohol", label: "Alcohol", amount: alcohol, category: "lifestyle" });

  const smoking = Math.round(SMOKING_PACKS[input.smoking ?? "none"] * c.smokingPerPack);
  if (smoking > 0) lines.push({ key: "smoking", label: "Smoking", amount: smoking, category: "lifestyle" });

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
  const householdFactor = livingWithParents ? 0.4 : isShared ? 0.72 : 1;
  const utilities = Math.round(c.utilities * householdFactor);
  lines.push({ key: "utilities", label: "Utilities, phone & internet", amount: utilities, category: "essentials" });

  const healthcare = Math.round(c.healthcareMonthly);
  lines.push({ key: "healthcare", label: "Healthcare & insurance", amount: healthcare, category: "essentials" });

  const misc = Math.round(ESSENTIALS_MISC_BASE * cityScale * householdFactor);
  lines.push({ key: "misc", label: "Household & essentials", amount: misc, category: "essentials" });

  const total = lines.reduce((sum, l) => sum + l.amount, 0);

  return {
    city,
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

/** Keys considered non-discretionary, for the "necessities %" metric. */
export const NECESSITY_KEYS = new Set([
  "rent",
  "commute",
  "groceries",
  "utilities",
  "healthcare",
  "misc",
  "support_parents",
  "send_home",
  "sibling_fees",
  "edu_loan",
  "personal_loan",
  "other_emi",
  "credit_card",
]);
