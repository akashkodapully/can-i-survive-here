import Link from "next/link";
import {
  ArrowRight,
  BrainCircuit,
  GitCompareArrows,
  LineChart,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";
import { Hero } from "@/components/landing/hero";
import { LiveTeaser } from "@/components/landing/live-teaser";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CityMark } from "@/components/ui/city-mark";
import { SCORE_BANDS } from "@/lib/engine/lifestyleScore";
import { CITIES } from "@/lib/data/cities";

const FEATURES = [
  {
    icon: BrainCircuit,
    title: "An engine, not a calculator",
    body: "A real cost model per city scores your housing, food, commute and lifestyle — then tells you what it means in plain English.",
  },
  {
    icon: Sparkles,
    title: "The Reality Check",
    body: "One brutally honest line that captures your situation. From “The numbers disagree” to “This is the cheat code.”",
  },
  {
    icon: GitCompareArrows,
    title: "Compare offers & cities",
    body: "$90k in New York or £70k in London? Put two offers side by side — currencies and costs handled — and get a clear recommendation.",
  },
  {
    icon: LineChart,
    title: "See 10 years ahead",
    body: "Project savings, investments and net worth across 1, 3, 5 and 10 years — with raises and inflation built in.",
  },
  {
    icon: ShieldCheck,
    title: "100+ smart insights",
    body: "“One medical bill could wipe out your savings.” Rule-based intelligence that catches what you'd miss.",
  },
  {
    icon: TrendingUp,
    title: "Goals that get real",
    body: "Bike, car, house, MBA, financial independence — find out when each becomes actually affordable.",
  },
];

const FEATURED_CITY_IDS = [
  "bangalore",
  "mumbai",
  "new-york",
  "seattle",
  "london",
  "dubai",
  "singapore",
  "tokyo",
  "berlin",
];

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main className="pb-20">
        <Hero />
        <LiveTeaser />

        {/* Features */}
        <section className="mx-auto mt-28 max-w-6xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Built to tell you the <span className="text-gradient-brand">truth</span>
            </h2>
            <p className="mt-3 text-muted-foreground">
              Most tools give you a number. We give you a story — and a plan.
            </p>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <Card key={f.title} className="p-6 transition-colors hover:bg-white/[0.05]">
                <div className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400/20 to-violet-500/20 text-primary">
                  <f.icon className="size-5" />
                </div>
                <h3 className="mt-4 font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{f.body}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* Score bands */}
        <section className="mx-auto mt-28 max-w-6xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Your life, scored <span className="text-gradient-brand">0–100</span>
            </h2>
            <p className="mt-3 text-muted-foreground">
              The Lifestyle Score weighs savings power, housing, debt, comfort and resilience.
            </p>
          </div>
          <div className="mt-12 grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {SCORE_BANDS.map((b) => (
              <Card key={b.id} className="p-5">
                <div className="text-sm font-mono text-muted-foreground">
                  {b.min}–{b.max}
                </div>
                <div className="mt-2 h-1.5 w-full rounded-full" style={{ backgroundColor: b.color }} />
                <div className="mt-3 font-semibold" style={{ color: b.color }}>
                  {b.label}
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* Cities */}
        <section className="mx-auto mt-28 max-w-6xl px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{CITIES.length}+ cities, modelled</h2>
              <p className="mt-3 max-w-lg text-muted-foreground">
                From Mumbai&apos;s brutal rent to Zurich&apos;s sky-high salaries — each city carries
                its own cost indexes and currency, all run through the same engine.
              </p>
            </div>
            <Link href="/explore">
              <Button variant="outline">
                Explore all cities <ArrowRight className="size-4" />
              </Button>
            </Link>
          </div>
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURED_CITY_IDS.map((id) => CITIES.find((c) => c.id === id)).map((c) =>
              c ? (
                <Link key={c.id} href={`/cities/${c.id}`}>
                  <Card className="group flex items-center gap-4 p-5 transition-colors hover:bg-white/[0.05]">
                    <CityMark id={c.id} name={c.name} size={44} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{c.name}</span>
                        <span className="rounded-md bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                          {c.currency}
                        </span>
                      </div>
                      <p className="truncate text-xs text-muted-foreground">{c.blurb}</p>
                    </div>
                    <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1" />
                  </Card>
                </Link>
              ) : null,
            )}
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto mt-28 max-w-4xl px-6">
          <Card className="gradient-border relative overflow-hidden p-10 text-center sm:p-14">
            <div className="pointer-events-none absolute inset-0 -z-10 animate-pulse-glow bg-[radial-gradient(50%_60%_at_50%_0%,hsl(var(--accent)/0.25),transparent_70%)]" />
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Stop guessing. Run the numbers.
            </h2>
            <p className="mx-auto mt-3 max-w-md text-muted-foreground">
              Two minutes now could save you from a year of financial stress later.
            </p>
            <Link href="/simulate" className="mt-8 inline-block">
              <Button size="lg" variant="gradient" className="group">
                Start my simulation
                <ArrowRight className="transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
          </Card>
        </section>
      </main>
      <Footer />
    </>
  );
}
