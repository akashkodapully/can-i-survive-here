"use client";

import { Minus, Plus } from "lucide-react";
import { useSimStore } from "@/lib/store";
import { CITIES, getCity } from "@/lib/data/cities";
import {
  ALCOHOL_OPTIONS,
  COOKING_OPTIONS,
  DELIVERY_OPTIONS,
  DISTANCE_OPTIONS,
  EATING_OUT_OPTIONS,
  FITNESS_OPTIONS,
  FOOD_PREFERENCE_OPTIONS,
  GOAL_OPTIONS,
  HOUSING_OPTIONS,
  INDUSTRY_OPTIONS,
  SHOPPING_OPTIONS,
  SMOKING_OPTIONS,
  SOCIAL_OPTIONS,
  STREAMING_OPTIONS,
  TRANSPORT_OPTIONS,
  TRAVEL_OPTIONS,
} from "@/lib/data/options";
import { CurrencyInput } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Select, Field } from "@/components/ui/select";
import { OptionGrid, MultiOptionGrid, SubHeading } from "./option-grid";
import { formatINR } from "@/lib/utils";

/* ------------------------------ Step 1: Income --------------------------- */
export function StepIncome() {
  const { input, setField } = useSimStore();
  return (
    <div className="space-y-6">
      <Field label="Monthly in-hand salary" hint="Take-home, after deductions" htmlFor="inhand">
        <CurrencyInput id="inhand" value={input.monthlyInHand} onChange={(v) => setField("monthlyInHand", v)} placeholder="60,000" max={10000000} />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Annual CTC" hint="Optional">
          <CurrencyInput value={input.ctcAnnual ?? 0} onChange={(v) => setField("ctcAnnual", v || undefined)} placeholder="12,00,000" />
        </Field>
        <Field label="Annual bonus" hint="Optional">
          <CurrencyInput value={input.bonusAnnual} onChange={(v) => setField("bonusAnnual", v)} placeholder="1,00,000" />
        </Field>
        <Field label="Monthly commissions" hint="Optional">
          <CurrencyInput value={input.commissionsMonthly} onChange={(v) => setField("commissionsMonthly", v)} placeholder="0" />
        </Field>
        <Field label="Monthly freelance income" hint="Optional">
          <CurrencyInput value={input.freelanceMonthly} onChange={(v) => setField("freelanceMonthly", v)} placeholder="0" />
        </Field>
      </div>

      <Field label={`Expected annual raise — ${input.expectedRaisePct}%`} hint="Drives your projections">
        <Slider value={input.expectedRaisePct} onChange={(v) => setField("expectedRaisePct", v)} min={0} max={30} />
      </Field>

      <Field label="Industry" hint="Calibrates future salary growth">
        <Select value={input.industry} onChange={(e) => setField("industry", e.target.value as typeof input.industry)}>
          {INDUSTRY_OPTIONS.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </Select>
      </Field>
    </div>
  );
}

/* ----------------------------- Step 2: Location -------------------------- */
export function StepLocation() {
  const { input, setFields } = useSimStore();
  const city = getCity(input.cityId)!;
  return (
    <div className="space-y-2">
      <SubHeading>Which city?</SubHeading>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {CITIES.map((c) => {
          const selected = input.cityId === c.id;
          return (
            <button
              key={c.id}
              onClick={() => setFields({ cityId: c.id, localityId: c.localities[0]!.id })}
              className={`flex flex-col items-start gap-1 rounded-2xl border p-4 text-left transition-all ${
                selected
                  ? "border-primary/60 bg-primary/[0.08] shadow-[0_0_0_1px_hsl(var(--primary)/0.4)]"
                  : "border-white/10 bg-white/[0.02] hover:border-white/20"
              }`}
            >
              <span className="text-2xl">{c.emoji}</span>
              <span className="font-semibold leading-tight">{c.name}</span>
              <span className="text-xs text-muted-foreground">Tier {c.tier} · index {c.costIndex}</span>
            </button>
          );
        })}
      </div>

      <SubHeading>Which area in {city.name}?</SubHeading>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {city.localities.map((l) => {
          const selected = input.localityId === l.id;
          const sampleRent = Math.round(city.rent1bhkBase * l.rentMultiplier);
          return (
            <button
              key={l.id}
              onClick={() => setFields({ localityId: l.id })}
              className={`flex items-center justify-between gap-3 rounded-2xl border p-4 text-left transition-all ${
                selected
                  ? "border-primary/60 bg-primary/[0.08]"
                  : "border-white/10 bg-white/[0.02] hover:border-white/20"
              }`}
            >
              <span className="min-w-0">
                <span className="block font-medium leading-tight">{l.name}</span>
                <span className="block truncate text-xs text-muted-foreground">{l.vibe}</span>
              </span>
              <span className="shrink-0 text-right">
                <span className="block text-xs text-muted-foreground">1BHK ~</span>
                <span className="block text-sm font-semibold tabular">{formatINR(sampleRent, { compact: true })}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------ Step 3: Housing -------------------------- */
export function StepHousing() {
  const { input, setField } = useSimStore();
  const isShared = input.housing === "shared_flat";
  return (
    <div>
      <SubHeading>Housing setup</SubHeading>
      <OptionGrid options={HOUSING_OPTIONS} value={input.housing} onChange={(v) => setField("housing", v)} columns={2} />

      {isShared && (
        <div className="mt-4 flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.02] p-4">
          <div>
            <div className="font-medium">Flatmates</div>
            <div className="text-xs text-muted-foreground">More flatmates, lower rent per head</div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setField("flatmates", Math.max(1, input.flatmates - 1))}
              className="flex size-9 items-center justify-center rounded-lg border border-white/10 hover:bg-white/5"
            >
              <Minus className="size-4" />
            </button>
            <span className="w-6 text-center text-lg font-semibold tabular">{input.flatmates}</span>
            <button
              onClick={() => setField("flatmates", Math.min(5, input.flatmates + 1))}
              className="flex size-9 items-center justify-center rounded-lg border border-white/10 hover:bg-white/5"
            >
              <Plus className="size-4" />
            </button>
          </div>
        </div>
      )}

      <SubHeading>How do you commute?</SubHeading>
      <OptionGrid options={TRANSPORT_OPTIONS} value={input.transport} onChange={(v) => setField("transport", v)} columns={3} compact />

      {input.transport !== "wfh" && (
        <>
          <SubHeading>Distance to work (one way)</SubHeading>
          <OptionGrid options={DISTANCE_OPTIONS} value={input.distance} onChange={(v) => setField("distance", v)} columns={2} compact />
        </>
      )}
    </div>
  );
}

/* ----------------------------- Step 4: Lifestyle ------------------------- */
export function StepLifestyle() {
  const { input, setField } = useSimStore();
  return (
    <div>
      <SubHeading>How often do you cook?</SubHeading>
      <OptionGrid options={COOKING_OPTIONS} value={input.cooking} onChange={(v) => setField("cooking", v)} columns={2} compact />

      <SubHeading>Food preference</SubHeading>
      <OptionGrid options={FOOD_PREFERENCE_OPTIONS} value={input.foodPreference} onChange={(v) => setField("foodPreference", v)} columns={3} compact />

      <div className="grid gap-x-6 sm:grid-cols-2">
        <div>
          <SubHeading>Eating out</SubHeading>
          <OptionGrid options={EATING_OUT_OPTIONS} value={input.eatingOut} onChange={(v) => setField("eatingOut", v)} columns={1} compact />
        </div>
        <div>
          <SubHeading>Swiggy / Zomato</SubHeading>
          <OptionGrid options={DELIVERY_OPTIONS} value={input.delivery} onChange={(v) => setField("delivery", v)} columns={1} compact />
        </div>
      </div>

      <SubHeading>Social life</SubHeading>
      <OptionGrid options={SOCIAL_OPTIONS} value={input.social} onChange={(v) => setField("social", v)} columns={2} compact />

      <div className="grid gap-x-6 sm:grid-cols-2">
        <div>
          <SubHeading>Shopping</SubHeading>
          <OptionGrid options={SHOPPING_OPTIONS} value={input.shopping} onChange={(v) => setField("shopping", v)} columns={1} compact />
        </div>
        <div>
          <SubHeading>Fitness</SubHeading>
          <OptionGrid options={FITNESS_OPTIONS} value={input.fitness} onChange={(v) => setField("fitness", v)} columns={1} compact />
        </div>
      </div>

      <SubHeading>Travel frequency</SubHeading>
      <OptionGrid options={TRAVEL_OPTIONS} value={input.travel} onChange={(v) => setField("travel", v)} columns={3} compact />

      <div className="grid gap-x-6 sm:grid-cols-2">
        <div>
          <SubHeading>Alcohol</SubHeading>
          <OptionGrid options={ALCOHOL_OPTIONS} value={input.alcohol} onChange={(v) => setField("alcohol", v)} columns={1} compact />
        </div>
        <div>
          <SubHeading>Smoking</SubHeading>
          <OptionGrid options={SMOKING_OPTIONS} value={input.smoking} onChange={(v) => setField("smoking", v)} columns={1} compact />
        </div>
      </div>

      <SubHeading>Streaming & subscriptions</SubHeading>
      <MultiOptionGrid options={STREAMING_OPTIONS} values={input.streaming} onChange={(v) => setField("streaming", v)} columns={3} compact />
    </div>
  );
}

/* ------------------------------ Step 5: Family --------------------------- */
export function StepFamily() {
  const { input, setField } = useSimStore();
  const total = input.supportParents + input.sendMoneyHome + input.siblingFees;
  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Money you send or spend on family every month. Leave blank if not applicable — no judgement either way.
      </p>
      <Field label="Supporting parents" hint="Monthly">
        <CurrencyInput value={input.supportParents} onChange={(v) => setField("supportParents", v)} placeholder="0" />
      </Field>
      <Field label="Money sent home" hint="Monthly">
        <CurrencyInput value={input.sendMoneyHome} onChange={(v) => setField("sendMoneyHome", v)} placeholder="0" />
      </Field>
      <Field label="Sibling's education / fees" hint="Monthly">
        <CurrencyInput value={input.siblingFees} onChange={(v) => setField("siblingFees", v)} placeholder="0" />
      </Field>
      {total > 0 && (
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 text-sm">
          You contribute <span className="font-semibold text-foreground">{formatINR(total)}</span> to family each month.
        </div>
      )}
    </div>
  );
}

/* ------------------------------- Step 6: Debt ---------------------------- */
export function StepDebt() {
  const { input, setField } = useSimStore();
  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">EMIs are monthly. Credit card is your outstanding balance — we model the interest sting.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Education loan EMI" hint="Monthly">
          <CurrencyInput value={input.educationLoanEmi} onChange={(v) => setField("educationLoanEmi", v)} placeholder="0" />
        </Field>
        <Field label="Personal loan EMI" hint="Monthly">
          <CurrencyInput value={input.personalLoanEmi} onChange={(v) => setField("personalLoanEmi", v)} placeholder="0" />
        </Field>
        <Field label="Other EMIs" hint="Monthly">
          <CurrencyInput value={input.otherEmis} onChange={(v) => setField("otherEmis", v)} placeholder="0" />
        </Field>
        <Field label="Credit card outstanding" hint="Total balance">
          <CurrencyInput value={input.creditCardOutstanding} onChange={(v) => setField("creditCardOutstanding", v)} placeholder="0" />
        </Field>
      </div>
      {input.creditCardOutstanding > 0 && (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/[0.06] p-4 text-sm text-red-200">
          ⚠️ Credit card debt compounds at ~36–42% a year — the most expensive money you can borrow.
        </div>
      )}
    </div>
  );
}

/* ------------------------------- Step 7: Goals --------------------------- */
export function StepGoals() {
  const { input, setField } = useSimStore();
  return (
    <div>
      <p className="mb-5 text-sm text-muted-foreground">
        Pick what you&apos;re building toward. We&apos;ll tell you when each becomes realistic.
      </p>
      <MultiOptionGrid options={GOAL_OPTIONS} values={input.goals} onChange={(v) => setField("goals", v)} columns={2} />
    </div>
  );
}

export const STEP_COMPONENTS = [
  StepIncome,
  StepLocation,
  StepHousing,
  StepLifestyle,
  StepFamily,
  StepDebt,
  StepGoals,
];
