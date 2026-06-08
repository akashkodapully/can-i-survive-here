import { simulate } from "@/lib/engine/simulate";
import { estimateRent } from "@/lib/data/cities";
import { formatMoney } from "@/lib/currency";
import type { SimulationInput } from "@/lib/types";

const base: SimulationInput = {
  monthlyInHand: 60000,
  bonusAnnual: 0,
  commissionsMonthly: 0,
  freelanceMonthly: 0,
  expectedRaisePct: 8,
  cityId: "bengaluru",
  rent: 20000,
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
    name: "₹25k Mumbai 1BHK daily delivery cab",
    patch: { monthlyInHand: 25000, cityId: "mumbai", housing: "1bhk", transport: "cab", distance: "10to20", delivery: "addicted", eatingOut: "daily", alcohol: "heavy", smoking: "regular" },
  },
  { name: "₹40k Bengaluru shared flat", patch: { monthlyInHand: 40000, cityId: "bengaluru", housing: "shared_flat" } },
  { name: "₹1L Hyderabad 1BHK", patch: { monthlyInHand: 100000, cityId: "hyderabad", housing: "1bhk", transport: "bike" } },
  {
    name: "₹40k Bengaluru shared flat (frugal)",
    patch: { monthlyInHand: 40000, cityId: "bengaluru", housing: "shared_flat", flatmates: 2, transport: "bus", cooking: "mostly", eatingOut: "rarely", delivery: "occasionally", social: "casual", shopping: "minimal", fitness: "budget_gym", travel: "never", streaming: ["spotify"] },
  },
  {
    name: "₹35k Kochi 1BHK budget area",
    patch: { monthlyInHand: 35000, cityId: "kochi", housing: "1bhk", transport: "bike", distance: "5to10" },
  },
  {
    name: "₹55k Pune premium 1BHK car",
    patch: { monthlyInHand: 55000, cityId: "pune", housing: "1bhk", transport: "car", distance: "10to20", social: "active" },
  },
];

for (const s of scenarios) {
  const merged = { ...base, ...s.patch };
  merged.rent = estimateRent(merged.cityId, merged.housing, merged.flatmates);
  const r = simulate(merged);
  const m = (n: number) => formatMoney(n, r.currency, { compact: true });
  const nw = r.projections[r.projections.length - 1]!.netWorth;
  console.log("\n=== " + s.name + " ===");
  console.log(`  score:        ${r.lifestyle.score} (${r.lifestyle.band.label})`);
  console.log(`  reality:      "${r.realityCheck.headline}"`);
  console.log(`  income/exp:   ${m(r.grossMonthlyIncome)} / ${m(r.totalMonthlyExpenses)} [${r.currency}]`);
  console.log(`  savings:      ${m(r.monthlySavings)} (${r.savingsRatePct.toFixed(1)}%)`);
  console.log(`  housing/debt: ${r.burdens.housingPct.toFixed(0)}% / ${r.burdens.debtPct.toFixed(0)}%`);
  console.log(`  EF months:    ${r.monthsToEmergencyFund ?? "unreachable"}`);
  console.log(`  insights:     ${r.insights.length}, 10y net worth: ${m(nw)}`);
}
