import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Train, TrendingUp } from "lucide-react";
import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CITIES, getCity, estimateRent } from "@/lib/data/cities";
import { simulate } from "@/lib/engine/simulate";
import type { SimulationInput } from "@/lib/types";
import { formatLocal, formatMoney } from "@/lib/currency";
import { CityMark } from "@/components/ui/city-mark";
import { CityImage } from "@/components/ui/city-image";

export function generateStaticParams() {
  return CITIES.map((c) => ({ city: c.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string }>;
}): Promise<Metadata> {
  const { city: cityId } = await params;
  const city = getCity(cityId);
  if (!city) return { title: "City not found" };
  return {
    title: `${city.name} cost of living & salary guide`,
    description: `What does it cost to live in ${city.name}? Rent by locality, cost index ${city.costIndex}, and how much you'd actually save on different salaries.`,
  };
}

function sampleInput(cityId: string, salary: number): SimulationInput {
  return {
    monthlyInHand: salary,
    bonusAnnual: 0,
    commissionsMonthly: 0,
    freelanceMonthly: 0,
    expectedRaisePct: 8,
    cityId,
    housing: "shared_flat",
    flatmates: 1,
    rent: estimateRent(cityId, "shared_flat", 1),
    transport: "metro",
    distance: "5to10",
    cooking: "sometimes",
    foodPreference: "non_vegetarian",
    eatingOut: "weekly",
    delivery: "occasionally",
    social: "casual",
    shopping: "average",
    fitness: "budget_gym",
    streaming: ["netflix", "spotify"],
    travel: "quarterly",
    alcohol: "social",
    smoking: "none",
    supportParents: 0,
    sendMoneyHome: 0,
    siblingFees: 0,
    educationLoanEmi: 0,
    personalLoanEmi: 0,
    creditCardOutstanding: 0,
    otherEmis: 0,
    industry: "software",
    goals: ["emergency_fund"],
    age: 25,
  };
}

export default async function CityPage({ params }: { params: Promise<{ city: string }> }) {
  const { city: cityId } = await params;
  const city = getCity(cityId);
  if (!city) notFound();

  // City-appropriate sample salaries, anchored to the local typical net pay.
  const avg = city.avgNetSalaryMonthly;
  const salaries = [0.6, 1, 1.5, 2.2].map((m) => Math.round((avg * m) / 1000) * 1000);
  const scenarios = salaries.map((s) => ({ salary: s, res: simulate(sampleInput(city.id, s)) }));

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-5xl px-6 pb-16 pt-8">
        {/* Hero banner */}
        <div className="relative mb-6 overflow-hidden rounded-3xl border border-white/[0.08]">
          <CityImage cityId={city.id} cityName={city.name} className="h-52 sm:h-64" priority />
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end gap-4 p-6">
            <CityMark id={city.id} name={city.name} size={64} className="rounded-2xl" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-4xl font-bold tracking-tight">{city.name}</h1>
                <Badge variant="default">Tier {city.tier}</Badge>
              </div>
              <p className="mt-1 text-muted-foreground">{city.region}, {city.country}</p>
            </div>
          </div>
        </div>
        <p className="max-w-2xl text-lg text-muted-foreground">{city.blurb}</p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Badge variant="primary">Cost index {city.costIndex}</Badge>
          <Badge variant={city.hasMetro ? "info" : "default"}>
            <Train className="size-3" /> {city.hasMetro ? "Metro available" : "No metro"}
          </Badge>
          <Link href="/simulate">
            <Button size="sm" variant="gradient">
              Run my numbers for {city.name} <ArrowRight className="size-4" />
            </Button>
          </Link>
        </div>

        {/* Sample scenarios */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold tracking-tight">What different salaries look like</h2>
          <p className="mt-1 text-muted-foreground">
            Shared flat, metro commute, moderate lifestyle.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {scenarios.map(({ salary, res }) => (
              <Card key={salary} className="p-5">
                <div className="text-sm text-muted-foreground">{formatLocal(salary, city.currency, { compact: true })}/mo in-hand</div>
                <div
                  className="mt-2 text-3xl font-bold tabular"
                  style={{ color: res.lifestyle.band.color }}
                >
                  {res.lifestyle.score}
                </div>
                <div className="text-xs" style={{ color: res.lifestyle.band.color }}>
                  {res.lifestyle.band.label}
                </div>
                <div className="mt-3 border-t border-white/5 pt-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Saves</span>
                    <span className={res.monthlySavings < 0 ? "font-semibold text-red-400" : "font-semibold text-cyan-300"}>
                      {formatMoney(res.monthlySavings, res.currency, { compact: true })}
                    </span>
                  </div>
                  <div className="mt-1 flex justify-between">
                    <span className="text-muted-foreground">Rate</span>
                    <span className="font-medium tabular">{Math.round(res.savingsRatePct)}%</span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* Localities */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold tracking-tight">Rent by locality</h2>
          <p className="mt-1 text-muted-foreground">Approximate monthly rent for an unshared 1BHK.</p>
          <Card className="mt-6 overflow-hidden">
            <div className="divide-y divide-white/5">
              {city.localities.map((l) => (
                <div key={l.id} className="flex items-center justify-between gap-4 p-4">
                  <div className="min-w-0">
                    <div className="font-medium">{l.name}</div>
                    <div className="truncate text-sm text-muted-foreground">{l.vibe}</div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="font-semibold tabular">
                      {formatLocal(Math.round(city.rent1bhkBase * l.rentMultiplier), city.currency, { compact: true })}
                    </div>
                    <div className="text-xs text-muted-foreground">/ month</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </section>

        {/* CTA */}
        <Card className="mt-12 p-8 text-center">
          <TrendingUp className="mx-auto size-8 text-primary" />
          <h2 className="mt-3 text-2xl font-bold tracking-tight">See your own numbers for {city.name}</h2>
          <p className="mx-auto mt-2 max-w-md text-muted-foreground">
            These are just examples. Enter your salary, area and how you live to get figures that fit you.
          </p>
          <Link href="/simulate" className="mt-6 inline-block">
            <Button size="lg" variant="gradient">
              Start my simulation <ArrowRight className="size-4" />
            </Button>
          </Link>
        </Card>

        {/* Other cities */}
        <section className="mt-12">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Compare with other cities</h3>
          <div className="mt-4 flex flex-wrap gap-2">
            {CITIES.filter((c) => c.id !== city.id).map((c) => (
              <Link key={c.id} href={`/cities/${c.id}`}>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.02] py-1.5 pl-1.5 pr-3.5 text-sm transition-colors hover:bg-white/[0.06]">
                  <CityMark id={c.id} name={c.name} size={22} />
                  {c.name}
                </span>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
