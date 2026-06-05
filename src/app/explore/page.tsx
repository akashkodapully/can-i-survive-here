"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, ArrowUpDown } from "lucide-react";
import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { CITIES, COUNTRIES, type City } from "@/lib/data/cities";
import { simulate } from "@/lib/engine/simulate";
import { DEFAULT_INPUT } from "@/lib/store";
import { bandFor } from "@/lib/engine/lifestyleScore";
import { formatLocal, localToInr } from "@/lib/currency";
import { CityMark } from "@/components/ui/city-mark";
import { cn } from "@/lib/utils";

type SortKey = "affordability" | "rent" | "salary" | "lifestyle" | "cost";

interface CityStat {
  city: City;
  affordability: number; // 0-100 from the engine on a typical local salary
  savingsRatePct: number;
  rentInner: number; // local
}

/** A representative young-professional profile, applied uniformly per city. */
function statFor(city: City): CityStat {
  // Affordability = can a typical local salary support a solo 1BHK lifestyle?
  // (A more revealing bar than a shared flat, which is comfortable everywhere.)
  const res = simulate({
    ...DEFAULT_INPUT,
    cityId: city.id,
    localityId: city.localities[1]?.id ?? city.localities[0]!.id,
    monthlyInHand: city.avgNetSalaryMonthly,
    housing: "1bhk",
  });
  return {
    city,
    affordability: res.lifestyle.score,
    savingsRatePct: res.savingsRatePct,
    rentInner: Math.round(city.rent1bhkBase),
  };
}

const SORTS: { key: SortKey; label: string }[] = [
  { key: "affordability", label: "Most affordable" },
  { key: "lifestyle", label: "Best quality of life" },
  { key: "rent", label: "Lowest rent" },
  { key: "salary", label: "Highest salary" },
  { key: "cost", label: "Lowest cost index" },
];

export default function ExplorePage() {
  const [q, setQ] = useState("");
  const [country, setCountry] = useState("all");
  const [sort, setSort] = useState<SortKey>("affordability");

  const stats = useMemo(() => CITIES.map(statFor), []);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    let list = stats;
    if (country !== "all") list = list.filter((s) => s.city.country === country);
    if (query)
      list = list.filter(
        (s) =>
          s.city.name.toLowerCase().includes(query) ||
          s.city.country.toLowerCase().includes(query) ||
          s.city.region.toLowerCase().includes(query),
      );
    const sorted = [...list];
    sorted.sort((a, b) => {
      switch (sort) {
        case "rent":
          return a.city.rentIndex - b.city.rentIndex;
        case "salary":
          return (
            localToInr(b.city.avgNetSalaryMonthly, b.city.currency) -
            localToInr(a.city.avgNetSalaryMonthly, a.city.currency)
          );
        case "lifestyle":
          return b.city.lifestyleRating - a.city.lifestyleRating;
        case "cost":
          return a.city.costIndex - b.city.costIndex;
        default:
          return b.affordability - a.affordability;
      }
    });
    return sorted;
  }, [stats, q, country, sort]);

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6">
        <div className="max-w-2xl">
          <h1 className="text-4xl font-bold tracking-tight">City Explorer</h1>
          <p className="mt-2 text-muted-foreground">
            {CITIES.length} cities across {COUNTRIES.length} countries, scored on what a typical local
            salary can actually buy. Each score runs through the same simulation engine.
          </p>
        </div>

        {/* Controls */}
        <div className="mt-8 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search city or country…"
              className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.03] pl-10 pr-4 text-sm outline-none focus-visible:border-primary/50"
            />
          </div>
          <Select value={country} onChange={(e) => setCountry(e.target.value)} wrapperClassName="min-w-[160px]">
            <option value="all">All countries</option>
            {COUNTRIES.map((c) => (
              <option key={c.country} value={c.country}>
                {c.country}
              </option>
            ))}
          </Select>
          <Select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} wrapperClassName="min-w-[180px]">
            {SORTS.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </Select>
        </div>

        <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
          <ArrowUpDown className="size-3.5" /> Showing {filtered.length} cities
        </div>

        {/* Grid */}
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map(({ city, affordability, savingsRatePct, rentInner }) => {
            const band = bandFor(affordability);
            return (
              <Link key={city.id} href={`/cities/${city.id}`}>
                <Card className="group h-full p-5 transition-colors hover:bg-white/[0.05]">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <CityMark id={city.id} name={city.name} size={42} />
                      <div>
                        <div className="font-semibold leading-tight">{city.name}</div>
                        <div className="text-xs text-muted-foreground">{city.country}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold tabular leading-none" style={{ color: band.color }}>
                        {affordability}
                      </div>
                      <div className="text-[10px] uppercase tracking-wide text-muted-foreground">afford.</div>
                    </div>
                  </div>

                  {/* affordability bar */}
                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                    <div className="h-full rounded-full" style={{ width: `${affordability}%`, backgroundColor: band.color }} />
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-y-2 text-sm">
                    <Stat label="Typical salary" value={`${formatLocal(city.avgNetSalaryMonthly, city.currency, { compact: true })}/mo`} />
                    <Stat label="1BHK rent" value={`${formatLocal(rentInner, city.currency, { compact: true })}/mo`} />
                    <Stat label="Saves" value={`${Math.round(savingsRatePct)}%`} tone={savingsRatePct < 0 ? "danger" : "good"} />
                    <Stat label="Quality of life" value={`${city.lifestyleRating}/100`} />
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-white/5 pt-3 text-xs text-muted-foreground">
                    <span>Cost index {city.costIndex}</span>
                    <span>{(city.population / 1_000_000).toFixed(1)}M people</span>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </main>
      <Footer />
    </>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: "good" | "danger" }) {
  return (
    <div>
      <div className={cn("font-semibold tabular", tone === "danger" ? "text-red-400" : tone === "good" ? "text-emerald-400" : "text-foreground")}>
        {value}
      </div>
      <div className="text-[11px] text-muted-foreground">{label}</div>
    </div>
  );
}
