import type { RealityCheck, SimulationInput } from "@/lib/types";
import { hashString, seededPick } from "@/lib/utils";

export interface RealityContext {
  input: SimulationInput;
  cityName: string;
  score: number;
  savingsRatePct: number;
  housingPct: number;
  debtPct: number;
  monthlySavings: number;
}

/* Headline pools keyed by band. Each line is a punchy verdict. */
const HEADLINES: Record<string, string[]> = {
  emergency: [
    "Ambitious setup. The numbers disagree.",
    "This isn't a budget, it's a countdown.",
    "Mathematically, this is a slow-motion emergency.",
    "The vibe is aspirational. The bank balance is not.",
    "You're not living beyond your means — you've lapped them.",
    "Every month ends before your money does.",
    "This lifestyle is renting space it can't afford.",
    "Bold choices. Brutal arithmetic.",
    "On paper, this is financial freefall.",
    "The dream is premium. The runway is gone.",
    "This setup survives on hope and overdrafts.",
    "Red alert: your outgoings ate your income.",
  ],
  survival: [
    "You'll survive. Thriving is a different conversation.",
    "Functional, but one bad month from trouble.",
    "Treading water — and the pool keeps refilling.",
    "Just about works. Savings are a rumour.",
    "Paycheck-to-paycheck, but the cheque clears.",
    "Survivable. Sustainable is the harder word.",
    "You're holding on. Loosen one grip and it slips.",
    "Bare-bones balance. No room for surprises.",
    "It adds up — barely, and only on good months.",
    "Living, yes. Building, not yet.",
    "The floor is solid. There's just no cushion.",
  ],
  manageable: [
    "Functional. Savings will require discipline.",
    "Workable — your discipline is the deciding variable.",
    "Stable footing, modest momentum.",
    "This works. Now make it work harder.",
    "Comfortable enough to coast, risky to relax.",
    "Solid baseline. The upside is yours to claim.",
    "Balanced, with quiet room to grow.",
    "Steady. A few tweaks unlock real savings.",
    "Reasonable life, reachable goals — with intent.",
    "The numbers cooperate. Keep them honest.",
    "Manageable today, optimisable tomorrow.",
  ],
  comfortable: [
    "Strong financial flexibility.",
    "Comfortable, with genuine breathing room.",
    "This is what 'doing well' looks like.",
    "Money works for you, not just on you.",
    "Healthy margins, real optionality.",
    "You can absorb a shock and barely flinch.",
    "Comfortable now, compounding for later.",
    "Well-built. Goals are a matter of when, not if.",
    "Solid savings, sustainable lifestyle. Nice.",
    "You've got slack — use it intentionally.",
    "Few worries here. Mostly good decisions.",
  ],
  thriving: [
    "Thriving. This is the cheat code.",
    "Elite setup — wealth is basically automatic.",
    "You're not surviving, you're optimising.",
    "Financial freedom is on the visible horizon.",
    "This is what generational momentum looks like.",
    "Exceptional balance. Compounding does the rest.",
    "You've engineered comfort and growth at once.",
    "Few people get here. You're one of them.",
    "Savings on autopilot, lifestyle uncompromised.",
    "The numbers don't just agree — they applaud.",
    "Set, sorted, and quietly building wealth.",
  ],
};

/* Condition-driven subtext fragments. The first matching, highest-priority
   condition supplies the subtext; otherwise a band-generic fallback is used. */
interface SubRule {
  when: (c: RealityContext) => boolean;
  lines: string[] | ((c: RealityContext) => string[]);
}

const SUBTEXT_RULES: SubRule[] = [
  {
    when: (c) => c.monthlySavings < 0,
    lines: [
      "You're spending more than you earn — the gap compounds every month.",
      "This burns capital monthly. Something has to give, fast.",
      "Negative savings means debt is doing the financing here.",
      "Each month quietly digs the hole a little deeper.",
    ],
  },
  {
    when: (c) => c.housingPct >= 45,
    lines: (c) => [
      `Rent alone is ${Math.round(c.housingPct)}% of income — landlords love you, your future doesn't.`,
      `At ${Math.round(c.housingPct)}% on housing, the roof is eating the savings.`,
      "Housing this heavy leaves almost nothing for everything else.",
    ],
  },
  {
    when: (c) => c.debtPct >= 25,
    lines: (c) => [
      `${Math.round(c.debtPct)}% of your income services debt before you spend a rupee on yourself.`,
      "Debt is the silent co-tenant taking a quarter of your salary.",
      "Clear this debt and the whole picture transforms.",
    ],
  },
  {
    when: (c) => c.input.delivery === "addicted" && c.savingsRatePct < 15,
    lines: [
      "Swiggy is a lifestyle here, and it shows in the savings line.",
      "Those delivery orders add up to a small SIP every month.",
      "The food apps are quietly out-earning your savings account.",
    ],
  },
  {
    when: (c) => c.input.transport === "cab" && c.savingsRatePct < 20,
    lines: [
      "Daily cabs are comfortable and quietly expensive — the metro would change this.",
      "Your commute rides in comfort; your savings ride coach.",
    ],
  },
  {
    when: (c) => c.input.housing === "with_parents" && c.savingsRatePct >= 25,
    lines: [
      "Living with family is your unfair advantage — bank it while you can.",
      "Zero rent plus discipline equals a serious head start. Use it.",
    ],
  },
  {
    when: (c) => c.savingsRatePct >= 35,
    lines: [
      "You save more than most people earn-to-spend. Put it to work in investments.",
      "This savings rate builds real wealth — automate it and forget it.",
      "At this rate, your money will soon out-earn your effort.",
    ],
  },
  {
    when: (c) => c.savingsRatePct >= 20,
    lines: [
      "A solid savings rate — channel it into index funds and watch it compound.",
      "You're building a cushion most people only talk about.",
    ],
  },
  {
    when: (c) => c.input.housing === "shared_flat" || c.input.housing === "shared_pg",
    lines: [
      "Sharing keeps housing sane — the single biggest lever you're pulling right.",
      "Flatmates aren't glamorous, but they're funding your future.",
    ],
  },
];

const BAND_FALLBACK: Record<string, string[]> = {
  emergency: [
    "The fastest fix is rent: share, move out a zone, or both.",
    "Start with the biggest line item — housing — before anything else.",
    "This needs structural change, not just skipping a few coffees.",
  ],
  survival: [
    "Small, boring optimisations here add up to real breathing room.",
    "Trim one or two lifestyle lines and savings appear.",
    "You're close to stable — a 10% expense cut tips the balance.",
  ],
  manageable: [
    "Automate a fixed transfer on payday before lifestyle creeps in.",
    "You have room to grow savings without feeling deprived.",
    "Lock in a savings rate now, before lifestyle inflation arrives.",
  ],
  comfortable: [
    "Direct the surplus into investments — don't let it idle.",
    "Now's the time to chase goals: a fund, a trip, a down payment.",
    "Consider tax-efficient investing to make the surplus work harder.",
  ],
  thriving: [
    "Diversify beyond savings — equity, real assets, maybe a side bet.",
    "You can afford bigger goals and still sleep soundly.",
    "Optimise for taxes and let compounding do the heavy lifting.",
  ],
};

function bandIdFor(score: number): keyof typeof HEADLINES {
  if (score <= 20) return "emergency";
  if (score <= 40) return "survival";
  if (score <= 60) return "manageable";
  if (score <= 80) return "comfortable";
  return "thriving";
}

const TONE_BY_BAND: Record<string, RealityCheck["tone"]> = {
  emergency: "brutal",
  survival: "stern",
  manageable: "neutral",
  comfortable: "warm",
  thriving: "celebratory",
};

const EMOJI_BY_BAND: Record<string, string> = {
  emergency: "🚨",
  survival: "😬",
  manageable: "⚖️",
  comfortable: "😌",
  thriving: "🚀",
};

export function computeRealityCheck(ctx: RealityContext): RealityCheck {
  const bandId = bandIdFor(ctx.score);
  const seed = hashString(
    `${ctx.input.cityId}|${ctx.input.localityId}|${ctx.input.housing}|${Math.round(
      ctx.input.monthlyInHand,
    )}|${Math.round(ctx.savingsRatePct)}|${ctx.input.transport}|${ctx.input.delivery}`,
  );

  const headline = seededPick(HEADLINES[bandId]!, seed);

  const matched = SUBTEXT_RULES.find((r) => r.when(ctx));
  const matchedLines = matched
    ? typeof matched.lines === "function"
      ? matched.lines(ctx)
      : matched.lines
    : BAND_FALLBACK[bandId]!;
  const subtext = seededPick(matchedLines, seed >> 3);

  return {
    headline,
    subtext,
    tone: TONE_BY_BAND[bandId]!,
    emoji: EMOJI_BY_BAND[bandId]!,
  };
}
