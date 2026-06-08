import type { Verdict } from "@/lib/types";
import { clamp } from "@/lib/utils";

/** Piecewise-linear interpolation across (x, y) control points. */
function interp(x: number, pts: [number, number][]): number {
  if (x <= pts[0]![0]) return pts[0]![1];
  const last = pts[pts.length - 1]!;
  if (x >= last[0]) return last[1];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i]!;
    const [x1, y1] = pts[i + 1]!;
    if (x >= x0 && x <= x1) {
      const t = (x - x0) / (x1 - x0);
      return y0 + t * (y1 - y0);
    }
  }
  return last[1];
}

export interface MetricsContext {
  savingsRatePct: number;
  necessitiesPct: number;
  debtPct: number;
  monthsToEmergencyFund: number | null;
  totalExpenses: number;
  necessities: number;
  cityName: string;
}

/**
 * Financial-stress score, 0 (no stress) to 100 (severe). Driven by how much of
 * income goes to non-negotiables, how thin savings are, debt load, and how far
 * an emergency fund is.
 */
export function financialStressScore(ctx: MetricsContext): number {
  const savings =
    ctx.savingsRatePct < 0
      ? 92
      : interp(ctx.savingsRatePct, [
          [0, 72],
          [10, 46],
          [20, 26],
          [35, 10],
          [50, 3],
        ]);
  const necessities = interp(ctx.necessitiesPct, [
    [30, 5],
    [50, 25],
    [65, 50],
    [80, 76],
    [100, 95],
  ]);
  const debt = interp(ctx.debtPct, [
    [0, 0],
    [15, 22],
    [30, 52],
    [45, 82],
  ]);
  const ef =
    ctx.monthsToEmergencyFund == null
      ? 82
      : interp(ctx.monthsToEmergencyFund, [
          [6, 6],
          [12, 22],
          [24, 46],
          [48, 70],
          [96, 90],
        ]);
  return clamp(Math.round(0.35 * savings + 0.3 * necessities + 0.2 * debt + 0.15 * ef), 0, 100);
}

/**
 * The gross monthly income at which this exact lifestyle becomes "comfortable"
 * — at least a 20% savings rate and necessities under half of income. Expenses
 * are treated as fixed (they don't scale with pay in this model).
 */
export function recommendedMinSalary(ctx: MetricsContext): number {
  const forSavings = ctx.totalExpenses / 0.8; // 20% savings rate
  const forNecessities = ctx.necessities / 0.5; // necessities ≤ 50%
  return Math.ceil(Math.max(forSavings, forNecessities) / 500) * 500;
}

export function computeVerdict(ctx: MetricsContext): Verdict {
  const { savingsRatePct: s, necessitiesPct: n, cityName } = ctx;

  if (s < 0 || n > 85) {
    return {
      label: "Not recommended",
      tone: "danger",
      summary: `On these numbers you'd spend more than you earn in ${cityName}. This setup isn't sustainable without a higher income or major cuts.`,
    };
  }
  if (s < 8 || n > 68) {
    return {
      label: "Financially risky",
      tone: "warning",
      summary: `You'd get by in ${cityName}, but with almost nothing to spare. One unexpected expense could put you in the red.`,
    };
  }
  if (s < 22 || n > 52) {
    return {
      label: "Tight but manageable",
      tone: "ok",
      summary: `${cityName} works at this income, but saving meaningfully will take discipline. There isn't a lot of slack.`,
    };
  }
  return {
    label: "Comfortable",
    tone: "good",
    summary: `You can live well in ${cityName} on this income and still save a healthy amount each month.`,
  };
}
