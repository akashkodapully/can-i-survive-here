import type { SimulationInput, SimulationResult } from "@/lib/types";
import { getCity } from "@/lib/data/cities";
import { localToInr } from "@/lib/currency";
import { computeExpenses, grossMonthlyIncome, sumByCategory } from "./expenses";
import { computeLifestyleScore } from "./lifestyleScore";
import { computeRealityCheck } from "./realityCheck";
import { generateInsights } from "./insights";
import { computeProjections } from "./projections";
import { computeGoalProgress } from "./goals";

const EMERGENCY_FUND_MONTHS = 6;

export function simulate(rawInput: SimulationInput): SimulationResult {
  const city = getCity(rawInput.cityId);
  if (!city) throw new Error(`Unknown city: ${rawInput.cityId}`);
  const currency = city.currency;

  // The engine works entirely in the INR base unit. User-entered amounts are in
  // the city's local currency, so convert them up-front; results convert back
  // to local at the display edge via formatMoney().
  const toInr = (v: number) => localToInr(v, currency);
  const input: SimulationInput = {
    ...rawInput,
    monthlyInHand: toInr(rawInput.monthlyInHand),
    bonusAnnual: toInr(rawInput.bonusAnnual),
    commissionsMonthly: toInr(rawInput.commissionsMonthly),
    freelanceMonthly: toInr(rawInput.freelanceMonthly),
    supportParents: toInr(rawInput.supportParents),
    sendMoneyHome: toInr(rawInput.sendMoneyHome),
    siblingFees: toInr(rawInput.siblingFees),
    educationLoanEmi: toInr(rawInput.educationLoanEmi),
    personalLoanEmi: toInr(rawInput.personalLoanEmi),
    creditCardOutstanding: toInr(rawInput.creditCardOutstanding),
    otherEmis: toInr(rawInput.otherEmis),
  };

  const gross = grossMonthlyIncome(input);
  const breakdown = computeExpenses(input);
  const { lines, total: totalExpenses, locality } = breakdown;

  const monthlySavings = gross - totalExpenses;
  const savingsRatePct = gross > 0 ? (monthlySavings / gross) * 100 : 0;

  const categoryTotals = sumByCategory(lines);
  const lineAmount = (key: string) => lines.find((l) => l.key === key)?.amount ?? 0;

  const burdens = {
    housingPct: gross > 0 ? ((categoryTotals.housing ?? 0) / gross) * 100 : 0,
    transportPct: gross > 0 ? ((categoryTotals.transport ?? 0) / gross) * 100 : 0,
    foodPct: gross > 0 ? ((categoryTotals.food ?? 0) / gross) * 100 : 0,
    lifestylePct: gross > 0 ? ((categoryTotals.lifestyle ?? 0) / gross) * 100 : 0,
    familyPct: gross > 0 ? ((categoryTotals.family ?? 0) / gross) * 100 : 0,
    debtPct: gross > 0 ? ((categoryTotals.debt ?? 0) / gross) * 100 : 0,
  };

  const emergencyTarget = totalExpenses * EMERGENCY_FUND_MONTHS;
  const monthsToEmergencyFund = monthlySavings > 0 ? Math.ceil(emergencyTarget / monthlySavings) : null;

  // Discretionary = lifestyle + dining out (not groceries) — the "joy" spend.
  const dining = lineAmount("eating_out") + lineAmount("delivery");
  const discretionaryPct =
    gross > 0 ? (((categoryTotals.lifestyle ?? 0) + dining) / gross) * 100 : 0;

  const lifestyle = computeLifestyleScore({
    savingsRatePct,
    housingPct: burdens.housingPct,
    debtPct: burdens.debtPct,
    discretionaryPct,
    monthsToEmergencyFund,
  });

  const realityCheck = computeRealityCheck({
    input,
    cityName: city.name,
    score: lifestyle.score,
    savingsRatePct,
    housingPct: burdens.housingPct,
    debtPct: burdens.debtPct,
    monthlySavings,
  });

  const insights = generateInsights({
    input,
    city,
    locality,
    currency,
    gross,
    totalExpenses,
    monthlySavings,
    savingsRatePct,
    burdens,
    categoryTotals,
    monthsToEmergencyFund,
    rent: lineAmount("rent"),
    score: lifestyle.score,
  });

  const projections = computeProjections({
    input,
    grossMonthly: gross,
    monthlyExpenses: totalExpenses,
    emergencyTargetMonths: EMERGENCY_FUND_MONTHS,
  });

  const goals = computeGoalProgress(input, city, totalExpenses, projections);

  const essentials = categoryTotals.essentials ?? 0;
  const disposableAfterEssentials =
    gross - essentials - (categoryTotals.housing ?? 0) - (categoryTotals.debt ?? 0);

  return {
    input,
    currency,
    grossMonthlyIncome: gross,
    totalMonthlyExpenses: totalExpenses,
    monthlySavings,
    savingsRatePct,
    expenses: lines,
    burdens,
    emergencyFundTargetMonths: EMERGENCY_FUND_MONTHS,
    monthsToEmergencyFund,
    lifestyle,
    realityCheck,
    insights,
    projections,
    goals,
    disposableAfterEssentials,
  };
}

export { computeExpenses, grossMonthlyIncome };
