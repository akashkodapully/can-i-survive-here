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
import { CityShowcaseLazy } from "@/components/landing/city-showcase-lazy";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SCORE_BANDS } from "@/lib/engine/lifestyleScore";
import { CITIES } from "@/lib/data/cities";

const FEATURES = [
  {
    icon: BrainCircuit,
    title: "A proper cost model",
    body: "Each city has its own prices for rent, food and transport. We use them to estimate where your money would actually go.",
  },
  {
    icon: Sparkles,
    title: "A plain-English read",
    body: "A short summary of how your setup looks, written the way a friend who's good with money might explain it.",
  },
  {
    icon: GitCompareArrows,
    title: "Compare offers and cities",
    body: "Weighing a job in New York against one in London? Put two options next to each other and see which one leaves you better off.",
  },
  {
    icon: LineChart,
    title: "A look down the road",
    body: "An estimate of how your savings and net worth could grow over 1, 3, 5 and 10 years, allowing for pay rises and inflation.",
  },
  {
    icon: ShieldCheck,
    title: "Things you might miss",
    body: "Quiet warnings, like when your rent is eating too much of your pay, or your savings wouldn't cover one bad month.",
  },
  {
    icon: TrendingUp,
    title: "Goals with a timeline",
    body: "Tell us what you're saving for, a bike, a car, a house, and we'll estimate when it becomes affordable.",
  },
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
              What you actually <span className="text-gradient-brand">get</span>
            </h2>
            <p className="mt-3 text-muted-foreground">
              Most calculators stop at a number. This one tries to explain what that number means for
              your day-to-day.
            </p>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <Card key={f.title} className="p-6 card-hover">
                <div className="flex size-11 items-center justify-center rounded-xl border border-cyan-500/15 bg-cyan-500/[0.08] text-cyan-300">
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
              One score, <span className="text-gradient-brand">0 to 100</span>
            </h2>
            <p className="mt-3 text-muted-foreground">
              It weighs how much you can save, your rent, any debt, how comfortable you'd be, and
              whether you could handle a surprise bill.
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

        {/* Interactive city showcase */}
        <section className="mx-auto mt-28 max-w-6xl px-6">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Every city, its own <span className="text-gradient-brand">character</span>
            </h2>
            <p className="mt-3 text-muted-foreground">
              Pick a city to see what it&apos;s like to live there — the feel, the salaries, the rents.
            </p>
          </div>
          <CityShowcaseLazy />
          <div className="mt-8 text-center">
            <Link href="/explore">
              <Button variant="outline">
                Explore all {CITIES.length} cities <ArrowRight className="size-4" />
              </Button>
            </Link>
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto mt-28 max-w-4xl px-6">
          <Card className="gradient-border relative overflow-hidden p-10 text-center sm:p-14">
            <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(50%_60%_at_50%_0%,hsl(168_70%_28%/0.12),transparent_70%)]" />
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Try it with your own numbers
            </h2>
            <p className="mx-auto mt-3 max-w-md text-muted-foreground">
              It takes a couple of minutes, and there's nothing to sign up for.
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
