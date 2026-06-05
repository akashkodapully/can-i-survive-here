import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";
import { Card } from "@/components/ui/card";
import { CITIES } from "@/lib/data/cities";
import { formatLocal } from "@/lib/currency";
import { CityMark } from "@/components/ui/city-mark";

export const metadata: Metadata = {
  title: "Cost of living guides for Indian cities",
  description:
    "Detailed cost-of-living and salary guides for 50+ global cities — from Bangalore, Mumbai and Delhi NCR to New York, London, Singapore, Dubai, Tokyo and Berlin.",
};

export default function CitiesPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 pb-16 pt-10">
        <div className="max-w-2xl">
          <h1 className="text-4xl font-bold tracking-tight">Cost of living, city by city</h1>
          <p className="mt-3 text-muted-foreground">
            Every city is modelled with its own cost index, localities and rent baselines. Pick one
            to see what your salary really buys there.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CITIES.map((c) => (
            <Link key={c.id} href={`/cities/${c.id}`}>
              <Card className="group h-full p-6 transition-colors hover:bg-white/[0.05]">
                <div className="flex items-start justify-between">
                  <CityMark id={c.id} name={c.name} size={48} />
                  <span className="rounded-md bg-white/[0.06] px-2 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Index {c.costIndex}
                  </span>
                </div>
                <h2 className="mt-4 text-xl font-semibold">{c.name}</h2>
                <p className="text-xs text-muted-foreground">{c.country}</p>
                <p className="mt-2 text-sm text-muted-foreground">{c.blurb}</p>
                <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-4 text-sm">
                  <span className="text-muted-foreground">1BHK from</span>
                  <span className="font-semibold tabular">
                    {formatLocal(Math.round(c.rent1bhkBase * Math.min(...c.localities.map((l) => l.rentMultiplier))), c.currency, { compact: true })}
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-1 text-sm font-medium text-primary">
                  View guide
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
