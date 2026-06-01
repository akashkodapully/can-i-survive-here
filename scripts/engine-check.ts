import { simulate } from "@/lib/engine/simulate";
import type { SimulationInput } from "@/lib/types";

const base: SimulationInput = {
  monthlyInHand: 60000,
  bonusAnnual: 0,
  commissionsMonthly: 0,
  freelanceMonthly: 0,
  expectedRaisePct: 8,
  cityId: "bangalore",
  localityId: "hsr",
  housing: "shared_flat",
  flatmates: 1,
  transport: "metro",
  distance: "5to10",
  cooking: "sometimes",
  foodPreference: "non_vegetarian",
  eatingOut: "weekly",
  delivery: "occasionally",
  social: "casual",
  shopping: "average",
  fitness: "budget_gym",
  streaming: ["netflix", "spotify"],
  travel: "quarterly",
  alcohol: "social",
  smoking: "none",
  supportParents: 0,
  sendMoneyHome: 0,
  siblingFees: 0,
  educationLoanEmi: 0,
  personalLoanEmi: 0,
  creditCardOutstanding: 0,
  otherEmis: 0,
  industry: "software",
  goals: ["emergency_fund"],
  age: 25,
};

const scenarios: { name: string; patch: Partial<SimulationInput> }[] = [
  {
    name: "₹25k Mumbai 1BHK daily Swiggy cab",
    patch: { monthlyInHand: 25000, cityId: "mumbai", localityId: "andheri", housing: "1bhk", transport: "cab", distance: "10to20", delivery: "addicted", eatingOut: "daily", alcohol: "heavy", smoking: "regular" },
  },
  { name: "₹40k Bangalore shared flat", patch: { monthlyInHand: 40000, cityId: "bangalore", localityId: "hsr", housing: "shared_flat" } },
  { name: "₹100k Hyderabad shared flat", patch: { monthlyInHand: 100000, cityId: "hyderabad", localityId: "gachibowli", housing: "shared_flat" } },
  {
    name: "₹40k Bangalore shared flat (frugal)",
    patch: { monthlyInHand: 40000, cityId: "bangalore", localityId: "marathahalli", housing: "shared_flat", flatmates: 2, transport: "bus", cooking: "mostly", eatingOut: "rarely", delivery: "occasionally", social: "casual", shopping: "minimal", fitness: "budget_gym", travel: "never", streaming: ["spotify"] },
  },
];

for (const s of scenarios) {
  const r = simulate({ ...base, ...s.patch });
  console.log("\n=== " + s.name + " ===");
  console.log(`  score:        ${r.lifestyle.score} (${r.lifestyle.band.label})`);
  console.log(`  reality:      "${r.realityCheck.headline}"`);
  console.log(`  subtext:      ${r.realityCheck.subtext}`);
  console.log(`  income/exp:   ₹${Math.round(r.grossMonthlyIncome)} / ₹${Math.round(r.totalMonthlyExpenses)}`);
  console.log(`  savings:      ₹${Math.round(r.monthlySavings)} (${r.savingsRatePct.toFixed(1)}%)`);
  console.log(`  housing/debt: ${r.burdens.housingPct.toFixed(0)}% / ${r.burdens.debtPct.toFixed(0)}%`);
  console.log(`  EF months:    ${r.monthsToEmergencyFund ?? "unreachable"}`);
  console.log(`  insights:     ${r.insights.length}, 10y networth: ₹${Math.round(r.projections[r.projections.length - 1]!.netWorth)}`);
}
