import type { City, Locality } from "@/lib/data/cities";
import { ALCOHOL_BASE, HOUSING_RENT_MULTIPLIER, SMOKING_BASE } from "@/lib/data/costs";
import type { Insight, SimulationInput } from "@/lib/types";
import { type CurrencyCode, formatMoney } from "@/lib/currency";

export interface InsightContext {
  input: SimulationInput;
  city: City;
  locality: Locality;
  currency: CurrencyCode;
  gross: number;
  totalExpenses: number;
  monthlySavings: number;
  savingsRatePct: number;
  burdens: {
    housingPct: number;
    transportPct: number;
    foodPct: number;
    lifestylePct: number;
    familyPct: number;
    debtPct: number;
  };
  categoryTotals: Record<string, number>;
  monthsToEmergencyFund: number | null;
  rent: number;
  score: number;
}

type Rule = (c: InsightContext) => Insight | null;

// Display currency for the current run — set synchronously in generateInsights
// so the rule library can stay terse (`f(amount)`).
let CURRENT_CURRENCY: CurrencyCode = "INR";
const f = (n: number) => formatMoney(n, CURRENT_CURRENCY, { compact: true });

/* ------------------------------------------------------------------ */
/*  Rule library — each returns an Insight when its condition fires.   */
/* ------------------------------------------------------------------ */
const RULES: Rule[] = [
  /* ---------------------------- Housing ---------------------------- */
  (c) =>
    c.burdens.housingPct >= 50
      ? {
          id: "housing-extreme",
          severity: "critical",
          category: "housing",
          title: `Rent is ${Math.round(c.burdens.housingPct)}% of your income`,
          body: `The textbook ceiling is 30%. At this level, housing is structurally crowding out savings and everything else. Sharing or shifting one locality out could free up ${f(
            c.rent * 0.35,
          )}+ a month.`,
        }
      : null,
  (c) =>
    c.burdens.housingPct >= 35 && c.burdens.housingPct < 50
      ? {
          id: "housing-high",
          severity: "warning",
          category: "housing",
          title: `You spend ${Math.round(c.burdens.housingPct)}% on rent`,
          body: `That's above the recommended 30%. It's livable, but it quietly caps how much you can save. Worth revisiting at your next lease renewal.`,
        }
      : null,
  (c) =>
    c.burdens.housingPct > 0 && c.burdens.housingPct <= 22
      ? {
          id: "housing-great",
          severity: "positive",
          category: "housing",
          title: "Your housing costs are well under control",
          body: `At ${Math.round(
            c.burdens.housingPct,
          )}% of income, rent leaves plenty of room for saving and living. This is the single best lever most people get wrong — you've got it right.`,
        }
      : null,
  (c) => {
    if (c.input.housing !== "1bhk") return null;
    const sharedRent = Math.round(c.city.rent1bhkBase * c.locality.rentMultiplier * (1.55 / 2));
    const saving = (c.rent - sharedRent) * 12;
    return saving > 12000
      ? {
          id: "housing-share-1bhk",
          severity: "info",
          category: "housing",
          title: "A shared flat could boost annual savings",
          body: `Moving from a private 1BHK to a shared flat in ${c.locality.name} could save roughly ${f(
            saving,
          )} per year — without leaving the area you like.`,
        }
      : null;
  },
  (c) =>
    c.input.housing === "with_parents"
      ? {
          id: "housing-parents",
          severity: "positive",
          category: "housing",
          title: "Living with family is a financial superpower",
          body: `Zero rent is the fastest path to a strong savings rate. If you can, treat the rent you're not paying as a forced SIP — your future self will thank you.`,
        }
      : null,
  (c) => {
    if (c.input.housing !== "2bhk" || c.savingsRatePct >= 15) return null;
    const oneBhk = Math.round(c.city.rent1bhkBase * c.locality.rentMultiplier * HOUSING_RENT_MULTIPLIER["1bhk"]);
    const saving = (c.rent - oneBhk) * 12;
    return {
      id: "housing-2bhk-downsize",
      severity: "warning",
      category: "housing",
      title: "A 2BHK may be more space than your budget wants",
      body: `Downsizing to a 1BHK could recover about ${f(saving)} a year. Worth it unless the extra room is genuinely earning its keep.`,
    };
  },
  (c) =>
    c.city.tier === 1 && c.city.id === "mumbai" && c.burdens.housingPct >= 40
      ? {
          id: "housing-mumbai",
          severity: "info",
          category: "housing",
          title: "Mumbai rent is a category of its own",
          body: `Even locals battle this. Thane or Navi Mumbai trade a longer commute for dramatically lower rent — often the difference between saving and not.`,
        }
      : null,

  /* --------------------------- Transport --------------------------- */
  (c) =>
    c.input.transport === "cab" && c.burdens.transportPct >= 12
      ? {
          id: "transport-cab",
          severity: "warning",
          category: "transport",
          title: "Daily cabs are draining your budget",
          body: `Cabs are eating ${Math.round(
            c.burdens.transportPct,
          )}% of income. ${c.city.hasMetro ? `${c.city.name} has a metro — even partial use could cut this by 60–70%.` : "Splitting rides or a two-wheeler could roughly halve this."}`,
        }
      : null,
  (c) =>
    c.input.transport === "car" && c.input.creditCardOutstanding === 0 && c.savingsRatePct < 15
      ? {
          id: "transport-car",
          severity: "info",
          category: "transport",
          title: "Car running costs add up quietly",
          body: `Fuel, parking and maintenance are a steady drag. If your commute is metro-friendly, parking the car a few days a week is found money.`,
        }
      : null,
  (c) =>
    (c.input.transport === "metro" || c.input.transport === "bus") && c.burdens.transportPct <= 5 && c.burdens.transportPct > 0
      ? {
          id: "transport-efficient",
          severity: "positive",
          category: "transport",
          title: "Your commute is wonderfully cheap",
          body: `Public transport keeps this under ${Math.round(
            c.burdens.transportPct,
          )}% of income. Boring, reliable, and exactly right for the savings line.`,
        }
      : null,
  (c) =>
    c.input.distance === "over20" && c.input.transport !== "wfh"
      ? {
          id: "transport-distance",
          severity: "info",
          category: "transport",
          title: "Your commute is a part-time job",
          body: `A 20km+ each-way commute costs you hours, not just rupees — often 40+ hours a month. Living closer (even at higher rent) can be a net win on time and sanity.`,
        }
      : null,
  (c) =>
    c.input.transport === "wfh"
      ? {
          id: "transport-wfh",
          severity: "positive",
          category: "transport",
          title: "Work-from-home is saving you a fortune",
          body: `No commute means no fuel, no cab bills, and reclaimed hours. It also means you could live somewhere cheaper without a commute penalty.`,
        }
      : null,

  /* ----------------------------- Food ------------------------------ */
  (c) =>
    c.input.delivery === "addicted"
      ? {
          id: "food-delivery-addict",
          severity: "warning",
          category: "food",
          title: "Food delivery is a stealth expense",
          body: `At this frequency, Swiggy/Zomato is likely ${f(
            c.categoryTotals.food ? c.categoryTotals.food * 0.4 : 4000,
          )}+ a month. Cooking even twice a week could redirect that into savings without much pain.`,
        }
      : null,
  (c) =>
    c.input.eatingOut === "daily"
      ? {
          id: "food-eatout-daily",
          severity: "warning",
          category: "food",
          title: "Eating out daily is premium living",
          body: `It's convenient, but it's one of the most expensive habits in any city. Three home-cooked dinners a week is the easiest savings win available to you.`,
        }
      : null,
  (c) =>
    c.input.cooking === "always" && c.input.delivery !== "addicted"
      ? {
          id: "food-cooks",
          severity: "positive",
          category: "food",
          title: "Cooking at home is paying off",
          body: `Home cooking is keeping your food bill lean and predictable — one of the highest-leverage habits for saving in an Indian metro.`,
        }
      : null,
  (c) =>
    c.input.foodPreference === "premium_foodie" && c.savingsRatePct < 20
      ? {
          id: "food-premium",
          severity: "info",
          category: "food",
          title: "Your palate is expensive",
          body: `Premium and imported groceries plus fine dining add up fast. Worth keeping if it's your joy — just make sure savings come first, not last.`,
        }
      : null,
  (c) =>
    c.burdens.foodPct >= 30
      ? {
          id: "food-burden-high",
          severity: "warning",
          category: "food",
          title: `Food is ${Math.round(c.burdens.foodPct)}% of your income`,
          body: `That's high. The mix of eating out, delivery and groceries is the usual culprit. Shifting the ratio toward home cooking is the simplest fix.`,
        }
      : null,

  /* --------------------------- Lifestyle --------------------------- */
  (c) =>
    c.input.social === "party_animal" && c.savingsRatePct < 15
      ? {
          id: "life-party",
          severity: "warning",
          category: "lifestyle",
          title: "Your social life is outrunning your savings",
          body: `Nightlife in metros is brutal on budgets. You don't have to stop — just set a monthly 'fun fund' and let the rest auto-save.`,
        }
      : null,
  (c) =>
    c.input.shopping === "luxury" && c.savingsRatePct < 20
      ? {
          id: "life-luxury",
          severity: "info",
          category: "lifestyle",
          title: "Luxury shopping is a savings headwind",
          body: `Brands are fine when the fundamentals are covered. With savings still building, consider a 48-hour rule on big purchases.`,
        }
      : null,
  (c) =>
    (c.input.streaming?.length ?? 0) >= 4
      ? {
          id: "life-streaming",
          severity: "info",
          category: "lifestyle",
          title: `${c.input.streaming.length} streaming subscriptions`,
          body: `Subscriptions are small individually but sticky collectively. Audit which ones you actually watched this month — most people can drop one or two.`,
        }
      : null,
  (c) =>
    c.input.travel === "monthly" && c.savingsRatePct < 25
      ? {
          id: "life-travel",
          severity: "info",
          category: "lifestyle",
          title: "Monthly travel is a luxury habit",
          body: `Travelling this often is wonderful and expensive. A dedicated travel fund keeps the wanderlust from raiding your long-term savings.`,
        }
      : null,
  (c) =>
    c.input.fitness === "none"
      ? {
          id: "life-fitness-none",
          severity: "info",
          category: "lifestyle",
          title: "No gym spend — health is the real ROI",
          body: `Skipping the gym saves money now, but a basic fitness habit is the cheapest health insurance you'll ever buy. Even budget options pay off long-term.`,
        }
      : null,
  (c) => {
    const alcohol = (ALCOHOL_BASE[c.input.alcohol ?? "none"] ?? 0) * (c.city.costIndex / 100);
    const smoking = (SMOKING_BASE[c.input.smoking ?? "none"] ?? 0) * (0.92 + (c.city.costIndex / 100) * 0.08);
    const vices = Math.round(alcohol + smoking);
    if (vices < 3000) return null;
    return {
      id: "life-vices",
      severity: c.input.smoking === "heavy" || c.input.alcohol === "heavy" ? "warning" : "info",
      category: "lifestyle",
      title: "Smoking & drinking are costing you more than you think",
      body: `These habits run about ${f(vices)} a month — roughly ${f(
        vices * 12,
      )} a year. Invested instead at ~11%, that same money compounds to about ${f(
        vices * 2830,
      )} over 30 years — before you even count the health bill.`,
    };
  },
  (c) =>
    c.burdens.lifestylePct >= 25
      ? {
          id: "life-burden",
          severity: "warning",
          category: "lifestyle",
          title: `Lifestyle is ${Math.round(c.burdens.lifestylePct)}% of income`,
          body: `Discretionary spending this high usually means lifestyle inflation. Trimming it 20% is painless and shows up immediately in savings.`,
        }
      : null,

  /* ----------------------------- Debt ------------------------------ */
  (c) =>
    c.input.creditCardOutstanding > 0
      ? {
          id: "debt-credit-card",
          severity: "critical",
          category: "debt",
          title: "Credit card debt is your most urgent priority",
          body: `At ~36–42% annual interest, ${f(
            c.input.creditCardOutstanding,
          )} outstanding compounds faster than any investment can grow. Clear this before saving or investing anything beyond an emergency buffer.`,
        }
      : null,
  (c) =>
    c.burdens.debtPct >= 30
      ? {
          id: "debt-heavy",
          severity: "critical",
          category: "debt",
          title: `${Math.round(c.burdens.debtPct)}% of income goes to debt`,
          body: `That's a heavy load. Avoid new EMIs entirely and consider consolidating high-interest loans. The day this clears, your savings rate transforms.`,
        }
      : null,
  (c) =>
    c.burdens.debtPct > 0 && c.burdens.debtPct < 15 && c.input.creditCardOutstanding === 0
      ? {
          id: "debt-manageable",
          severity: "positive",
          category: "debt",
          title: "Your debt is comfortably manageable",
          body: `Servicing is under 15% of income with no revolving credit-card balance. Keep clearing on schedule and avoid taking on new high-interest debt.`,
        }
      : null,
  (c) =>
    c.input.educationLoanEmi > 0 && c.burdens.debtPct < 20
      ? {
          id: "debt-edu",
          severity: "info",
          category: "debt",
          title: "Education loan: keep it, don't rush it",
          body: `Education loans are relatively cheap and tax-advantaged (Section 80E). Don't prepay aggressively at the cost of building your emergency fund first.`,
        }
      : null,

  /* ---------------------------- Family ----------------------------- */
  (c) =>
    c.burdens.familyPct >= 20
      ? {
          id: "family-heavy",
          severity: "info",
          category: "family",
          title: "You carry meaningful family responsibilities",
          body: `Supporting family is admirable and ${Math.round(
            c.burdens.familyPct,
          )}% of income is significant. Make sure your own emergency fund isn't sacrificed — you can't support others if you're not stable.`,
        }
      : null,
  (c) =>
    c.burdens.familyPct > 0 && c.burdens.familyPct < 20 && c.savingsRatePct >= 15
      ? {
          id: "family-balanced",
          severity: "positive",
          category: "family",
          title: "You support family and still save",
          body: `Balancing contributions home with a healthy savings rate is genuinely hard. You're doing both — that's a strong position.`,
        }
      : null,

  /* ---------------------------- Savings ---------------------------- */
  (c) =>
    c.monthlySavings < 0
      ? {
          id: "savings-negative",
          severity: "critical",
          category: "savings",
          title: "You're spending more than you earn",
          body: `The monthly shortfall is about ${f(
            Math.abs(c.monthlySavings),
          )}. This is unsustainable — start with the biggest expense (usually rent or debt) and close the gap before anything else.`,
        }
      : null,
  (c) =>
    c.savingsRatePct >= 0 && c.savingsRatePct < 10
      ? {
          id: "savings-thin",
          severity: "warning",
          category: "savings",
          title: "Your savings rate is dangerously thin",
          body: `Saving under 10% leaves no margin for emergencies. One medical bill or job gap could wipe out months of progress. Aim for 20% as the first milestone.`,
        }
      : null,
  (c) =>
    c.savingsRatePct >= 20 && c.savingsRatePct < 35
      ? {
          id: "savings-healthy",
          severity: "positive",
          category: "savings",
          title: "You're saving at a healthy rate",
          body: `A ${Math.round(
            c.savingsRatePct,
          )}% savings rate puts you ahead of most. The next step is making it productive — index funds and SIPs rather than an idle savings account.`,
        }
      : null,
  (c) =>
    c.savingsRatePct >= 35
      ? {
          id: "savings-elite",
          severity: "positive",
          category: "savings",
          title: "Exceptional savings rate",
          body: `Saving ${Math.round(
            c.savingsRatePct,
          )}% is rare air. At this rate, financial independence isn't a fantasy — it's a timeline. Make sure it's invested, not just saved.`,
        }
      : null,
  (c) => {
    if (c.monthlySavings <= 0) return null;
    const oneShock = c.monthlySavings;
    return c.savingsRatePct < 15
      ? {
          id: "savings-fragile",
          severity: "warning",
          category: "savings",
          title: "One surprise could wipe out a month of savings",
          body: `Your buffer is thin enough that a single unexpected expense — a phone repair, a medical visit — erases ${f(
            oneShock,
          )} of progress. An emergency fund is your first goal.`,
        }
      : null;
  },

  /* ------------------------- Emergency fund ------------------------ */
  (c) =>
    c.monthsToEmergencyFund == null
      ? {
          id: "ef-unreachable",
          severity: "critical",
          category: "savings",
          title: "An emergency fund is out of reach right now",
          body: `With current savings, a 6-month safety net isn't accumulating. This is the clearest signal to cut a major expense — without a buffer, every month is a gamble.`,
        }
      : c.monthsToEmergencyFund > 24
        ? {
            id: "ef-slow",
            severity: "warning",
            category: "savings",
            title: `Emergency fund: ~${Math.round(c.monthsToEmergencyFund)} months away`,
            body: `Building six months of expenses will take a while at this rate. Speeding it up by trimming one big category is worth it — this fund is what lets you take risks later.`,
          }
        : c.monthsToEmergencyFund <= 12
          ? {
              id: "ef-fast",
              severity: "positive",
              category: "savings",
              title: `Emergency fund within reach (~${Math.round(c.monthsToEmergencyFund)} months)`,
              body: `You're on track to a solid safety net within a year. Once it's funded, redirect that exact amount into investments and keep the momentum.`,
            }
          : null,

  /* ----------------------------- Goals ----------------------------- */
  (c) =>
    c.input.goals.includes("buy_house") && c.savingsRatePct < 15
      ? {
          id: "goal-house-gap",
          severity: "info",
          category: "goals",
          title: "A house is a long game at this savings rate",
          body: `A down payment in ${c.city.name} is substantial. At your current rate it's distant — but raising savings even 10 points dramatically shortens the timeline.`,
        }
      : null,
  (c) =>
    c.input.goals.includes("financial_independence") && c.savingsRatePct >= 30
      ? {
          id: "goal-fire",
          severity: "positive",
          category: "goals",
          title: "Financial independence is genuinely on the table",
          body: `Your savings rate is in FIRE territory. Keep expenses flat as income grows, invest the difference, and the math starts working hard in your favour.`,
        }
      : null,
  (c) =>
    c.input.goals.length === 0
      ? {
          id: "goal-none",
          severity: "info",
          category: "goals",
          title: "No goals selected — set one anchor",
          body: `Even a single concrete goal (a 6-month fund, a trip, a bike) makes saving stick. Money with a name attached gets spent on purpose.`,
        }
      : null,

  /* ---------------------------- General ---------------------------- */
  (c) =>
    c.city.tier === 2 && c.savingsRatePct >= 25
      ? {
          id: "general-tier2-advantage",
          severity: "positive",
          category: "general",
          title: `${c.city.name}'s lower costs are working for you`,
          body: `Tier-2 cities let the same salary stretch much further. You're capturing that advantage — a comparable lifestyle in Mumbai or Bangalore would save far less.`,
        }
      : null,
  (c) =>
    c.gross < 30000 && c.city.id === "mumbai"
      ? {
          id: "general-mumbai-lowincome",
          severity: "warning",
          category: "general",
          title: "This income is tough for Mumbai",
          body: `Mumbai's costs assume higher salaries. At this income, sharing accommodation and using locals/metro isn't optional — it's the only way the numbers work.`,
        }
      : null,
  (c) =>
    c.score >= 81
      ? {
          id: "general-thriving",
          severity: "positive",
          category: "general",
          title: "You're in the thriving zone",
          body: `Your overall setup is excellent. The focus now shifts from surviving to optimising — taxes, investment allocation, and bigger goals.`,
        }
      : null,
  (c) =>
    c.input.expectedRaisePct >= 12 && c.input.industry === "software"
      ? {
          id: "general-raise-software",
          severity: "info",
          category: "general",
          title: "Your raise assumptions look optimistic-but-fair",
          body: `Software pay has historically grown fast, so a 12%+ raise isn't unrealistic — but don't pre-spend it. Lock in today's savings rate and let raises accelerate it.`,
        }
      : null,
];

export function generateInsights(c: InsightContext): Insight[] {
  CURRENT_CURRENCY = c.currency;
  const all = RULES.map((r) => r(c)).filter((x): x is Insight => x !== null);

  const severityRank: Record<Insight["severity"], number> = {
    critical: 0,
    warning: 1,
    positive: 2,
    info: 3,
  };

  // De-duplicate by id and sort by urgency, keeping a balanced mix.
  const seen = new Set<string>();
  const deduped = all.filter((i) => (seen.has(i.id) ? false : (seen.add(i.id), true)));
  deduped.sort((a, b) => severityRank[a.severity] - severityRank[b.severity]);
  return deduped;
}
