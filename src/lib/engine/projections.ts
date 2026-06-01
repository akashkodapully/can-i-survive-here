import { INDUSTRY_RAISE_BIAS } from "@/lib/data/costs";
import type { ProjectionPoint, SimulationInput } from "@/lib/types";
import { clamp } from "@/lib/utils";

export interface ProjectionParams {
  input: SimulationInput;
  grossMonthly: number;
  monthlyExpenses: number;
  emergencyTargetMonths: number;
}

const EQUITY_RETURN = 0.11; // long-run nominal, equity-heavy SIP
const LIQUID_RETURN = 0.045; // savings/liquid funds
const EXPENSE_INFLATION = 0.06; // annual lifestyle + cost inflation
const HORIZON = 10;

/**
 * Year-by-year wealth simulation. Savings first fill a liquid emergency fund
 * (which itself grows with expenses), then flow into long-term investments.
 */
export function computeProjections(p: ProjectionParams): ProjectionPoint[] {
  const effectiveRaise =
    clamp(p.input.expectedRaisePct, 0, 100) * (INDUSTRY_RAISE_BIAS[p.input.industry] ?? 1);
  const raiseRate = effectiveRaise / 100;

  let annualIncome = p.grossMonthly * 12;
  let monthlyExpenses = p.monthlyExpenses;
  let liquid = 0;
  let investments = 0;

  const points: ProjectionPoint[] = [];
  let cumulativeContributed = 0;

  for (let year = 0; year <= HORIZON; year++) {
    if (year > 0) {
      annualIncome *= 1 + raiseRate;
      monthlyExpenses *= 1 + EXPENSE_INFLATION;

      const annualSavings = Math.max(0, annualIncome - monthlyExpenses * 12);
      cumulativeContributed += annualSavings;

      // Grow existing balances first.
      liquid *= 1 + LIQUID_RETURN;
      investments *= 1 + EQUITY_RETURN;

      // Allocate this year's savings: top up emergency fund, invest the rest.
      const efTarget = monthlyExpenses * p.emergencyTargetMonths;
      const efGap = Math.max(0, efTarget - liquid);
      const toLiquid = Math.min(annualSavings, efGap);
      const toInvest = annualSavings - toLiquid;
      liquid += toLiquid;
      investments += toInvest;
    }

    const netWorth = liquid + investments;
    points.push({
      year,
      age: p.input.age ? p.input.age + year : undefined,
      income: Math.round(annualIncome),
      savingsContributed: Math.round(cumulativeContributed),
      netWorth: Math.round(netWorth),
      liquidSavings: Math.round(liquid),
      investments: Math.round(investments),
      emergencyFundMonths: monthlyExpenses > 0 ? +(liquid / monthlyExpenses).toFixed(1) : 0,
    });
  }

  return points;
}

export const PROJECTION_MILESTONE_YEARS = [1, 3, 5, 10];
