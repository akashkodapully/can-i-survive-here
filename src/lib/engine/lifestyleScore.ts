import type { LifestyleScore, ScoreBand } from "@/lib/types";
import { clamp } from "@/lib/utils";

export const SCORE_BANDS: ScoreBand[] = [
  { id: "emergency", label: "Financial Emergency", min: 0, max: 20, color: "#ef4444" },
  { id: "survival", label: "Bare Survival", min: 21, max: 40, color: "#f97316" },
  { id: "manageable", label: "Manageable", min: 41, max: 60, color: "#eab308" },
  { id: "comfortable", label: "Comfortable", min: 61, max: 80, color: "#7BCBFF" },
  { id: "thriving", label: "Thriving", min: 81, max: 100, color: "#52E5FF" },
];

export function bandFor(score: number): ScoreBand {
  return SCORE_BANDS.find((b) => score >= b.min && score <= b.max) ?? SCORE_BANDS[2]!;
}

/** Piecewise-linear interpolation across (x, y) control points. */
function interp(x: number, points: [number, number][]): number {
  const pts = points;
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

export interface ScoreContext {
  savingsRatePct: number;
  housingPct: number;
  debtPct: number;
  discretionaryPct: number; // lifestyle + dining out as % of gross
  monthsToEmergencyFund: number | null;
}

export function computeLifestyleScore(ctx: ScoreContext): LifestyleScore {
  // 1) Savings rate — the single biggest driver.
  const savings = interp(ctx.savingsRatePct, [
    [-30, 0],
    [-5, 8],
    [0, 22],
    [10, 48],
    [20, 68],
    [30, 84],
    [45, 96],
    [60, 100],
  ]);

  // 2) Housing burden — lower is better.
  const housing = interp(ctx.housingPct, [
    [0, 100],
    [20, 95],
    [28, 82],
    [35, 65],
    [45, 42],
    [55, 22],
    [70, 6],
  ]);

  // 3) Debt burden — lower is better.
  const debt = interp(ctx.debtPct, [
    [0, 100],
    [8, 84],
    [15, 64],
    [25, 40],
    [35, 20],
    [50, 5],
  ]);

  // 4) Comfort — being able to actually enjoy life, but only if solvent.
  let comfort = interp(ctx.discretionaryPct, [
    [0, 32],
    [6, 62],
    [12, 86],
    [18, 90],
    [26, 72],
    [38, 48],
    [55, 28],
  ]);
  if (ctx.savingsRatePct < 0) comfort = Math.min(comfort, 28);

  // 5) Resilience — how fast a safety net is reachable.
  const resilience =
    ctx.monthsToEmergencyFund == null
      ? 8
      : interp(ctx.monthsToEmergencyFund, [
          [0, 100],
          [6, 92],
          [12, 76],
          [24, 52],
          [48, 28],
          [96, 10],
        ]);

  const subscores = [
    { label: "Savings power", value: Math.round(savings), weight: 0.35 },
    { label: "Housing balance", value: Math.round(housing), weight: 0.16 },
    { label: "Debt health", value: Math.round(debt), weight: 0.16 },
    { label: "Lifestyle comfort", value: Math.round(comfort), weight: 0.16 },
    { label: "Financial resilience", value: Math.round(resilience), weight: 0.17 },
  ];

  const raw = subscores.reduce((sum, s) => sum + s.value * s.weight, 0);
  let score = clamp(Math.round(raw), 0, 100);

  // Insolvency guardrail: you cannot be "comfortable" while spending more than
  // you earn, no matter how clean the other subscores look (e.g. zero debt).
  if (ctx.savingsRatePct < 0) {
    const cap = ctx.savingsRatePct <= -50 ? 14 : ctx.savingsRatePct <= -15 ? 26 : 38;
    score = Math.min(score, cap);
  }

  return { score, band: bandFor(score), subscores };
}
