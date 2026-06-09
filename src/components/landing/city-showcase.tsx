"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { CITIES, getCity, estimateRent } from "@/lib/data/cities";
import { cityIdentity } from "@/lib/data/city-identity";
import { simulate } from "@/lib/engine/simulate";
import { DEFAULT_INPUT } from "@/lib/store";
import { bandFor } from "@/lib/engine/lifestyleScore";
import { IndiaMap } from "@/components/landing/india-map";
import { CityMark } from "@/components/ui/city-mark";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { Card } from "@/components/ui/card";
import { formatLocal } from "@/lib/currency";
import { cn } from "@/lib/utils";

export function CityShowcase() {
  const [cityId, setCityId] = useState("mumbai");
  const city = getCity(cityId)!;
  const identity = cityIdentity(cityId);

  const profile = useMemo(() => {
    const res = simulate({
      ...DEFAULT_INPUT,
      cityId,
      monthlyInHand: city.avgNetSalary,
      housing: "1bhk",
      rent: estimateRent(cityId, "1bhk"),
    });
    return { affordability: res.lifestyle.score };
  }, [cityId, city.avgNetSalary]);

  const band = bandFor(profile.affordability);

  return (
    <div>
      {/* City chips */}
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0">
        {CITIES.map((c) => {
          const selected = c.id === cityId;
          const acc = cityIdentity(c.id).accent;
          return (
            <button
              key={c.id}
              onClick={() => setCityId(c.id)}
              className={cn(
                "flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition-all",
                selected
                  ? "border-transparent text-[#06141d]"
                  : "border-white/10 bg-white/[0.02] text-muted-foreground hover:text-foreground",
              )}
              style={selected ? { backgroundColor: acc } : undefined}
            >
              <CityMark id={c.id} name={c.name} size={20} />
              {c.name}
            </button>
          );
        })}
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[1.15fr_1fr]">
        {/* Interactive map panel */}
        <Card className="relative overflow-hidden">
          <div
            className="pointer-events-none absolute inset-0 transition-colors duration-500"
            style={{ background: `radial-gradient(90% 70% at 30% 10%, ${identity.accent}18, transparent 60%)` }}
          />
          <IndiaMap selectedId={cityId} onSelect={setCityId} className="h-[400px] w-full" />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0e1a2e] via-[#0e1a2e]/80 to-transparent p-5 pt-10">
            <div className="flex items-center gap-3">
              <CityMark id={city.id} name={city.name} size={36} />
              <div className="text-lg font-bold tracking-tight">{city.name}</div>
              <span className="text-xs text-muted-foreground">{city.state}</span>
            </div>
            <AnimatePresence mode="wait">
              <motion.p
                key={cityId}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="mt-1.5 text-sm text-foreground/85"
              >
                {identity.tagline}
              </motion.p>
            </AnimatePresence>
          </div>
        </Card>

        {/* Cost profile */}
        <Card className="flex flex-col p-6">
          <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
            Cost profile
          </div>
          <div className="mt-4 grid flex-1 grid-cols-2 gap-x-6 gap-y-5">
            <ProfileStat label="Typical net salary">
              <AnimatedNumber value={city.avgNetSalary} format={(n) => `${formatLocal(n, "INR", { compact: true })}/mo`} className="text-xl font-bold tabular" />
            </ProfileStat>
            <ProfileStat label="1BHK rent">
              <AnimatedNumber value={city.rent1bhk} format={(n) => `${formatLocal(n, "INR", { compact: true })}/mo`} className="text-xl font-bold tabular" />
            </ProfileStat>
            <ProfileStat label="Affordability">
              <span style={{ color: band.color }}>
                <AnimatedNumber value={profile.affordability} format={(n) => `${Math.round(n)}`} className="text-xl font-bold tabular" />
                <span className="text-xs text-muted-foreground">/100</span>
              </span>
            </ProfileStat>
            <ProfileStat label="Quality of life">
              <AnimatedNumber value={city.qualityOfLife} format={(n) => `${Math.round(n)}/100`} className="text-xl font-bold tabular" />
            </ProfileStat>
          </div>
          <Link
            href="/simulate"
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium transition-colors hover:opacity-80"
            style={{ color: identity.accent }}
          >
            Run my numbers for {city.name}
            <ArrowRight className="size-4" />
          </Link>
        </Card>
      </div>
    </div>
  );
}

function ProfileStat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1">{children}</div>
    </div>
  );
}
