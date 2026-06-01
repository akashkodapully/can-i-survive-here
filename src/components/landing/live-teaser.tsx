"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { simulate } from "@/lib/engine/simulate";
import { DEFAULT_INPUT } from "@/lib/store";
import type { SimulationInput } from "@/lib/types";
import { Card } from "@/components/ui/card";
import { ScoreGauge } from "@/components/ui/score-gauge";
import { Badge } from "@/components/ui/badge";
import { formatINR } from "@/lib/utils";

interface Preset {
  name: string;
  blurb: string;
  patch: Partial<SimulationInput>;
}

const PRESETS: Preset[] = [
  {
    name: "₹25k · Mumbai · solo 1BHK",
    blurb: "Daily Swiggy, daily cabs",
    patch: {
      monthlyInHand: 25000,
      cityId: "mumbai",
      localityId: "andheri",
      housing: "1bhk",
      transport: "cab",
      distance: "10to20",
      delivery: "addicted",
      eatingOut: "daily",
      social: "active",
    },
  },
  {
    name: "₹40k · Bangalore · shared flat",
    blurb: "Sensible, metro, cooks sometimes",
    patch: {
      monthlyInHand: 40000,
      cityId: "bangalore",
      localityId: "hsr",
      housing: "shared_flat",
      flatmates: 1,
      transport: "metro",
      distance: "5to10",
      delivery: "occasionally",
      eatingOut: "weekly",
    },
  },
  {
    name: "₹1L · Hyderabad · shared flat",
    blurb: "Strong income, low costs",
    patch: {
      monthlyInHand: 100000,
      cityId: "hyderabad",
      localityId: "gachibowli",
      housing: "shared_flat",
      flatmates: 1,
      transport: "bike",
      distance: "5to10",
      delivery: "frequently",
      eatingOut: "multiple_weekly",
      social: "active",
    },
  },
];

export function LiveTeaser() {
  const [active, setActive] = useState(0);
  const result = useMemo(
    () => simulate({ ...DEFAULT_INPUT, ...PRESETS[active]!.patch }),
    [active],
  );

  return (
    <section className="mx-auto mt-20 max-w-5xl px-6">
      <div className="mb-6 flex flex-wrap items-center justify-center gap-2">
        {PRESETS.map((p, i) => (
          <button
            key={p.name}
            onClick={() => setActive(i)}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition-all ${
              active === i
                ? "border-primary/50 bg-primary/10 text-foreground"
                : "border-white/10 bg-white/[0.02] text-muted-foreground hover:text-foreground"
            }`}
          >
            {p.name}
          </button>
        ))}
      </div>

      <Card className="gradient-border overflow-hidden">
        <div className="grid items-center gap-8 p-8 md:grid-cols-[auto_1fr]">
          <div className="flex justify-center">
            <ScoreGauge score={result.lifestyle.score} size={200} />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.35 }}
            >
              <Badge variant={result.monthlySavings < 0 ? "danger" : "primary"} className="mb-3">
                Reality Check {result.realityCheck.emoji}
              </Badge>
              <h3 className="text-2xl font-bold leading-snug tracking-tight">
                “{result.realityCheck.headline}”
              </h3>
              <p className="mt-2 text-muted-foreground">{result.realityCheck.subtext}</p>

              <div className="mt-6 grid grid-cols-3 gap-4">
                <Stat label="Monthly savings" value={formatINR(result.monthlySavings, { compact: true })} tone={result.monthlySavings < 0 ? "danger" : "good"} />
                <Stat label="Savings rate" value={`${Math.round(result.savingsRatePct)}%`} />
                <Stat label="Rent burden" value={`${Math.round(result.burdens.housingPct)}%`} />
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </Card>
    </section>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: "good" | "danger" }) {
  return (
    <div>
      <div
        className={`text-xl font-bold tabular ${
          tone === "danger" ? "text-red-400" : tone === "good" ? "text-emerald-400" : "text-foreground"
        }`}
      >
        {value}
      </div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}
