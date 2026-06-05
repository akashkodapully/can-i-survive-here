"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Trophy } from "lucide-react";
import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, Field } from "@/components/ui/select";
import { CurrencyInput } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { CityCompareBars, type CityCompareDatum } from "@/components/charts/city-compare-bars";
import { CityMark } from "@/components/ui/city-mark";
import { useSimStore } from "@/lib/store";
import { simulate } from "@/lib/engine/simulate";
import { compareScenarios } from "@/lib/engine/compare";
import { CITIES, getCity } from "@/lib/data/cities";
import { HOUSING_OPTIONS, TRANSPORT_OPTIONS, DISTANCE_OPTIONS } from "@/lib/data/options";
import type { SimulationInput } from "@/lib/types";
import { cn } from "@/lib/utils";
import { convert, currencyMeta, formatMoney } from "@/lib/currency";

type Mode = "offers" | "city";

export default function ComparePage() {
  const { input } = useSimStore();
  const [mounted, setMounted] = useState(false);
  const [mode, setMode] = useState<Mode>("offers");

  useEffect(() => {
    setMounted(true);
    if (typeof window !== "undefined" && new URLSearchParams(window.location.search).get("mode") === "city") {
      setMode("city");
    }
  }, []);

  if (!mounted) {
    return (
      <>
        <Navbar />
        <div className="mx-auto max-w-6xl px-6 py-24 text-center text-muted-foreground">Loading…</div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold tracking-tight">Compare</h1>
          <p className="mt-1 text-muted-foreground">Put two futures side by side and get a clear recommendation.</p>
        </div>

        <div className="mb-8 inline-flex rounded-2xl border border-white/10 bg-white/[0.03] p-1">
          {(["offers", "city"] as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={cn(
                "rounded-xl px-4 py-2 text-sm font-medium transition-all",
                mode === m ? "bg-white/[0.08] text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {m === "offers" ? "Two job offers" : "Across cities"}
            </button>
          ))}
        </div>

        {mode === "offers" ? <OffersCompare base={input} /> : <CityCompare base={input} />}
      </main>
      <Footer />
    </>
  );
}

/* ----------------------------- Offers compare ---------------------------- */
function OffersCompare({ base }: { base: SimulationInput }) {
  const [a, setA] = useState<SimulationInput>({ ...base });
  const [b, setB] = useState<SimulationInput>({
    ...base,
    monthlyInHand: Math.round(base.monthlyInHand * 0.85),
    cityId: base.cityId === "mumbai" ? "bangalore" : "mumbai",
    localityId: getCity(base.cityId === "mumbai" ? "bangalore" : "mumbai")!.localities[0]!.id,
  });

  const resA = useMemo(() => simulate(a), [a]);
  const resB = useMemo(() => simulate(b), [b]);
  const verdict = useMemo(
    () => compareScenarios(resA, resB, "Offer A", "Offer B", resA.currency),
    [resA, resB],
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <OfferEditor title="Offer A" accent="#10b981" value={a} onChange={setA} winner={verdict.winner === "a"} result={resA} />
        <OfferEditor title="Offer B" accent="#8b5cf6" value={b} onChange={setB} winner={verdict.winner === "b"} result={resB} />
      </div>

      <Card className="gradient-border overflow-hidden">
        <CardContent className="p-6 sm:p-8">
          <div className="flex items-center gap-2">
            <Trophy className="size-5 text-amber-400" />
            <span className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Recommendation
            </span>
          </div>
          <h3 className="mt-2 text-2xl font-bold tracking-tight">{verdict.headline}</h3>
          <ul className="mt-4 space-y-2">
            {verdict.reasons.map((r, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                className="flex items-start gap-2 text-muted-foreground"
              >
                <ArrowRight className="mt-1 size-4 shrink-0 text-primary" />
                <span>{r}</span>
              </motion.li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

function OfferEditor({
  title,
  accent,
  value,
  onChange,
  winner,
  result,
}: {
  title: string;
  accent: string;
  value: SimulationInput;
  onChange: (v: SimulationInput) => void;
  winner: boolean;
  result: ReturnType<typeof simulate>;
}) {
  const city = getCity(value.cityId)!;
  const set = (patch: Partial<SimulationInput>) => onChange({ ...value, ...patch });

  return (
    <Card className={cn("relative overflow-hidden", winner && "ring-1 ring-primary/40")}>
      {winner && (
        <div className="absolute right-4 top-4">
          <Badge variant="success">
            <Trophy className="size-3" /> Winner
          </Badge>
        </div>
      )}
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <span className="size-2.5 rounded-full" style={{ backgroundColor: accent }} />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Field label="Monthly in-hand">
          <CurrencyInput prefix={currencyMeta(city.currency).symbol} value={value.monthlyInHand} onChange={(v) => set({ monthlyInHand: v })} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="City">
            <Select
              value={value.cityId}
              onChange={(e) => {
                const c = getCity(e.target.value)!;
                set({ cityId: c.id, localityId: c.localities[0]!.id, monthlyInHand: c.avgNetSalaryMonthly });
              }}
            >
              {CITIES.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
          </Field>
          <Field label="Locality">
            <Select value={value.localityId} onChange={(e) => set({ localityId: e.target.value })}>
              {city.localities.map((l) => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </Select>
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Housing">
            <Select value={value.housing} onChange={(e) => set({ housing: e.target.value as SimulationInput["housing"] })}>
              {HOUSING_OPTIONS.map((o) => (
                <option key={o.id} value={o.id}>{o.label}</option>
              ))}
            </Select>
          </Field>
          <Field label="Commute">
            <Select value={value.transport} onChange={(e) => set({ transport: e.target.value as SimulationInput["transport"] })}>
              {TRANSPORT_OPTIONS.map((o) => (
                <option key={o.id} value={o.id}>{o.label}</option>
              ))}
            </Select>
          </Field>
        </div>
        {value.transport !== "wfh" && (
          <Field label="Distance">
            <Select value={value.distance} onChange={(e) => set({ distance: e.target.value as SimulationInput["distance"] })}>
              {DISTANCE_OPTIONS.map((o) => (
                <option key={o.id} value={o.id}>{o.label}</option>
              ))}
            </Select>
          </Field>
        )}

        <div className="grid grid-cols-3 gap-2 rounded-2xl border border-white/10 bg-white/[0.02] p-3 text-center">
          <Mini label="Saves/mo" value={formatMoney(result.monthlySavings, result.currency, { compact: true })} tone={result.monthlySavings < 0 ? "danger" : "good"} />
          <Mini label="Rate" value={`${Math.round(result.savingsRatePct)}%`} />
          <Mini label="Score" value={`${result.lifestyle.score}`} accent={result.lifestyle.band.color} />
        </div>
      </CardContent>
    </Card>
  );
}

function Mini({ label, value, tone, accent }: { label: string; value: string; tone?: "good" | "danger"; accent?: string }) {
  return (
    <div>
      <div
        className={cn("text-lg font-bold tabular", tone === "danger" ? "text-red-400" : tone === "good" ? "text-emerald-400" : "text-foreground")}
        style={accent ? { color: accent } : undefined}
      >
        {value}
      </div>
      <div className="text-[11px] text-muted-foreground">{label}</div>
    </div>
  );
}

/* ------------------------------ City compare ----------------------------- */
function CityCompare({ base }: { base: SimulationInput }) {
  const baseCurrency = getCity(base.cityId)?.currency ?? "INR";
  const [selected, setSelected] = useState<string[]>(["bangalore", "mumbai", "dubai", "singapore"]);
  const [salary, setSalary] = useState(base.monthlyInHand);

  // The salary is entered in the user's home currency, then converted into each
  // city's local currency so we compare "the same real pay" everywhere.
  const results = useMemo(() => {
    return selected.map((cityId) => {
      const city = getCity(cityId)!;
      const localityId = city.localities[2]?.id ?? city.localities[0]!.id;
      const localSalary = convert(salary, baseCurrency, city.currency);
      const res = simulate({ ...base, monthlyInHand: localSalary, cityId, localityId });
      return { city, res };
    });
  }, [selected, salary, base, baseCurrency]);

  const palette = ["#10b981", "#8b5cf6", "#38bdf8", "#f59e0b", "#ec4899", "#2dd4bf"];

  const savingsData: CityCompareDatum[] = results
    .map((r, i) => ({ city: r.city.name, emoji: r.city.emoji, value: r.res.monthlySavings, color: palette[i % palette.length]! }))
    .sort((a, b) => b.value - a.value);
  const scoreData: CityCompareDatum[] = results
    .map((r, i) => ({ city: r.city.name, emoji: r.city.emoji, value: r.res.lifestyle.score, color: palette[i % palette.length]! }))
    .sort((a, b) => b.value - a.value);

  const best = [...results].sort((a, b) => b.res.monthlySavings - a.res.monthlySavings)[0];

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length < 6 ? [...s, id] : s));

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="grid gap-4 p-6 sm:grid-cols-[200px_1fr] sm:items-center">
          <Field label="Same salary everywhere" hint={`In ${baseCurrency}`}>
            <CurrencyInput prefix={currencyMeta(baseCurrency).symbol} value={salary} onChange={setSalary} />
          </Field>
          <div>
            <div className="mb-2 text-sm text-muted-foreground">Pick cities to compare (up to 6)</div>
            <div className="flex flex-wrap gap-2">
              {CITIES.map((c) => (
                <button
                  key={c.id}
                  onClick={() => toggle(c.id)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border py-1 pl-1 pr-3.5 text-sm font-medium transition-all",
                    selected.includes(c.id)
                      ? "border-primary/50 bg-primary/10 text-foreground"
                      : "border-white/10 bg-white/[0.02] text-muted-foreground hover:text-foreground",
                  )}
                >
                  <CityMark id={c.id} name={c.name} size={22} />
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {best && (
        <Card className="gradient-border">
          <CardContent className="flex items-center gap-3 p-6">
            <CityMark id={best.city.id} name={best.city.name} size={44} />
            <div>
              <div className="text-sm text-muted-foreground">Best for your wallet</div>
              <div className="text-xl font-bold">
                {best.city.name} — saves {formatMoney(best.res.monthlySavings, baseCurrency, { compact: true })}/mo
                <span className="ml-2 text-sm font-normal text-muted-foreground">
                  (score {best.res.lifestyle.score})
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Monthly savings by city</CardTitle>
            <CardDescription>Same salary &amp; lifestyle, different city costs</CardDescription>
          </CardHeader>
          <CardContent>
            <CityCompareBars data={savingsData} kind="money" currency={baseCurrency} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Lifestyle score by city</CardTitle>
            <CardDescription>Overall quality-of-life rating, 0–100</CardDescription>
          </CardHeader>
          <CardContent>
            <CityCompareBars data={scoreData} kind="score" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
