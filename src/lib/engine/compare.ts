import type { SimulationResult } from "@/lib/types";
import { getCity } from "@/lib/data/cities";
import { type CurrencyCode, formatMoney } from "@/lib/currency";

export interface ComparisonVerdict {
  winner: "a" | "b" | "tie";
  headline: string;
  reasons: string[];
}

/**
 * Compare two simulated scenarios and produce a recommendation. We weight
 * absolute monthly savings most (real money), then savings rate, then the
 * lifestyle score (quality of life), then commute time as a tiebreaker.
 */
export function compareScenarios(
  a: SimulationResult,
  b: SimulationResult,
  labelA = "Option A",
  labelB = "Option B",
  displayCurrency: CurrencyCode = "INR",
): ComparisonVerdict {
  let scoreA = 0;
  let scoreB = 0;
  const reasons: string[] = [];
  const fmt = (n: number) => formatMoney(n, displayCurrency, { compact: true });

  const savingsDelta = a.monthlySavings - b.monthlySavings;
  if (Math.abs(savingsDelta) > 1000) {
    const winner = savingsDelta > 0 ? labelA : labelB;
    if (savingsDelta > 0) scoreA += 3;
    else scoreB += 3;
    reasons.push(
      `${winner} leaves about ${fmt(Math.abs(savingsDelta))} more in your pocket every month.`,
    );
  }

  const rateDelta = a.savingsRatePct - b.savingsRatePct;
  if (Math.abs(rateDelta) > 3) {
    if (rateDelta > 0) scoreA += 2;
    else scoreB += 2;
    reasons.push(
      `${rateDelta > 0 ? labelA : labelB} has a healthier savings rate (${Math.round(
        Math.max(a.savingsRatePct, b.savingsRatePct),
      )}% vs ${Math.round(Math.min(a.savingsRatePct, b.savingsRatePct))}%).`,
    );
  }

  const scoreDelta = a.lifestyle.score - b.lifestyle.score;
  if (Math.abs(scoreDelta) >= 5) {
    if (scoreDelta > 0) scoreA += 2;
    else scoreB += 2;
    reasons.push(
      `${scoreDelta > 0 ? labelA : labelB} scores higher on overall lifestyle (${Math.max(
        a.lifestyle.score,
        b.lifestyle.score,
      )} vs ${Math.min(a.lifestyle.score, b.lifestyle.score)}).`,
    );
  }

  // 10-year net worth tiebreaker
  const nwA = a.projections[a.projections.length - 1]?.netWorth ?? 0;
  const nwB = b.projections[b.projections.length - 1]?.netWorth ?? 0;
  if (Math.abs(nwA - nwB) > 100000) {
    if (nwA > nwB) scoreA += 1;
    else scoreB += 1;
    reasons.push(
      `Over 10 years, ${nwA > nwB ? labelA : labelB} projects to roughly ${fmt(
        Math.abs(nwA - nwB),
      )} more net worth.`,
    );
  }

  const cityA = getCity(a.input.cityId)?.name;
  const cityB = getCity(b.input.cityId)?.name;

  let winner: ComparisonVerdict["winner"] = "tie";
  let headline = "It's genuinely close — pick the one that excites you more.";
  if (scoreA > scoreB) {
    winner = "a";
    headline = `${labelA}${cityA ? ` (${cityA})` : ""} is the stronger financial choice.`;
  } else if (scoreB > scoreA) {
    winner = "b";
    headline = `${labelB}${cityB ? ` (${cityB})` : ""} is the stronger financial choice.`;
  }

  if (reasons.length === 0) {
    reasons.push("The two scenarios are remarkably similar on the numbers that matter.");
  }

  return { winner, headline, reasons };
}
