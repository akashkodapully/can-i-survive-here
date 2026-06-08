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
import { CitySkyline } from "@/components/landing/city-skyline";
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

      <div className="mt-5 grid gap-4 lg:grid-cols-[1.1fr_1fr]">
        {/* Visual identity panel */}
        <Card className="relative h-[300px] overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={cityId}
              initial={{ opacity: 0, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.99 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0"
            >
              <div
                className="absolute inset-0"
                style={{
                  background: `radial-gradient(110% 80% at 20% 0%, ${identity.accent}22, transparent 60%)`,
                }}
              />
              <CitySkyline
                accent={identity.accent}
                className="absolute inset-x-0 bottom-0 h-[62%] opacity-90 [mask-image:linear-gradient(to_top,black,transparent)]"
              />
              <div className="absolute inset-0 flex flex-col justify-between p-6">
                <div className="flex items-center gap-3">
                  <CityMark id={city.id} name={city.name} size={44} />
                  <div>
                    <div className="text-2xl font-bold tracking-tight">{city.name}</div>
                    <div className="text-xs text-muted-foreground">{city.state}</div>
                  </div>
                </div>
                <p className="max-w-sm text-[15px] leading-snug text-foreground/90">{identity.tagline}</p>
              </div>
            </motion.div>
          </AnimatePresence>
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
