import type { SimulationInput, SimulationResult } from "@/lib/types";
import { computeExpenses, grossMonthlyIncome, sumByCategory } from "./expenses";
import { computeLifestyleScore } from "./lifestyleScore";
import { computeRealityCheck } from "./realityCheck";
import { generateInsights } from "./insights";
import { computeProjections } from "./projections";
import { computeGoalProgress } from "./goals";

const EMERGENCY_FUND_MONTHS = 6;

export function simulate(input: SimulationInput): SimulationResult {
  const gross = grossMonthlyIncome(input);
  const breakdown = computeExpenses(input);
  const { lines, total: totalExpenses, city, locality } = breakdown;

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
