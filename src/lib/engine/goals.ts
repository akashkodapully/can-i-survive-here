import { GOAL_BASE_TARGET } from "@/lib/data/costs";
import { GOAL_OPTIONS } from "@/lib/data/options";
import type { City } from "@/lib/data/cities";
import type { GoalProgress, ProjectionPoint, SimulationInput } from "@/lib/types";

const GOAL_LABEL = Object.fromEntries(GOAL_OPTIONS.map((g) => [g.id, g.label]));

function targetAmount(goal: string, city: City, monthlyExpenses: number): number {
  const cityScale = city.costIndex / 100;
  switch (goal) {
    case "emergency_fund":
      return monthlyExpenses * 6;
    case "buy_bike":
      return GOAL_BASE_TARGET.buy_bike;
    case "buy_car":
      return Math.round(GOAL_BASE_TARGET.buy_car * (0.9 + cityScale * 0.1));
    case "buy_house":
      return Math.round(GOAL_BASE_TARGET.buy_house_downpayment * cityScale);
    case "mba":
      return GOAL_BASE_TARGET.mba;
    case "international_trip":
      return GOAL_BASE_TARGET.international_trip;
    case "financial_independence":
      // 25x annual expenses (the classic 4% rule).
      return Math.round(monthlyExpenses * 12 * 25);
    default:
      return 0;
  }
}

/**
 * Estimate when each selected goal becomes affordable, using the projection's
 * accumulated net worth (investments + liquid) as the funding source.
 */
export function computeGoalProgress(
  input: SimulationInput,
  city: City,
  monthlyExpenses: number,
  projections: ProjectionPoint[],
): GoalProgress[] {
  return input.goals.map((goal) => {
    const target = targetAmount(goal, city, monthlyExpenses);

    let reachableByYear: number | null = null;
    for (const p of projections) {
      // Emergency fund draws from liquid; others from total net worth.
      const available = goal === "emergency_fund" ? p.liquidSavings : p.netWorth;
      if (available >= target) {
        reachableByYear = p.year;
        break;
      }
    }

    // Interpolate months for a more precise figure within the reachable year.
    let monthsToReach: number | null = null;
    if (reachableByYear !== null) {
      if (reachableByYear === 0) {
        monthsToReach = 0;
      } else {
        const prev = projections[reachableByYear - 1]!;
        const curr = projections[reachableByYear]!;
        const prevAvail = goal === "emergency_fund" ? prev.liquidSavings : prev.netWorth;
        const currAvail = goal === "emergency_fund" ? curr.liquidSavings : curr.netWorth;
        const span = currAvail - prevAvail;
        const frac = span > 0 ? (target - prevAvail) / span : 1;
        monthsToReach = Math.round(((reachableByYear - 1) + Math.min(1, Math.max(0, frac))) * 12);
      }
    }

    return {
      goal,
      label: GOAL_LABEL[goal] ?? goal,
      targetAmount: target,
      monthsToReach,
      reachableByYear,
      feasible: reachableByYear !== null,
    };
  });
}
