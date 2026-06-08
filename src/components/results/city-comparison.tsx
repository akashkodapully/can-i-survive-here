"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import type { SimulationResult } from "@/lib/types";
import { CITIES, estimateRent } from "@/lib/data/cities";
import { simulate } from "@/lib/engine/simulate";
import { CityMark } from "@/components/ui/city-mark";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatMoney } from "@/lib/currency";
import { cn } from "@/lib/utils";

export function CityComparison({ result }: { result: SimulationResult }) {
  const input = result.input;

  const rows = useMemo(() => {
    return CITIES.map((city) => {
      const res = simulate({
        ...input,
        cityId: city.id,
        rent: estimateRent(city.id, input.housing, input.flatmates),
      });
      return { city, savings: res.monthlySavings, score: res.lifestyle.score };
    }).sort((a, b) => b.savings - a.savings);
  }, [input]);

  const max = Math.max(...rows.map((r) => Math.abs(r.savings)), 1);
  const currentRank = rows.findIndex((r) => r.city.id === input.cityId) + 1;
  const best = rows[0]!;

  return (
    <Card className="mt-4">
      <CardHeader>
        <CardTitle>The same life, every city</CardTitle>
        <CardDescription>
          What you&apos;d save each month on this exact lifestyle, with each city&apos;s own rents and
          prices. {result.input.cityId === best.city.id
            ? "You're already in the city where it stretches furthest."
            : `${best.city.name} would stretch it furthest.`}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-1.5">
        {rows.map((r, i) => {
          const isCurrent = r.city.id === input.cityId;
          const pct = (Math.abs(r.savings) / max) * 100;
          const positive = r.savings >= 0;
          return (
            <motion.div
              key={r.city.id}
              initial={{ opacity: 0, x: -6 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: Math.min(i * 0.03, 0.3), duration: 0.35 }}
              className={cn(
                "flex items-center gap-3 rounded-xl px-2.5 py-2",
                isCurrent && "bg-cyan-500/[0.07] ring-1 ring-cyan-500/20",
              )}
            >
              <span className="w-4 text-right font-mono text-xs text-muted-foreground">{i + 1}</span>
              <CityMark id={r.city.id} name={r.city.name} size={26} />
              <span className={cn("w-24 shrink-0 truncate text-sm", isCurrent ? "font-semibold" : "font-medium")}>
                {r.city.name}
              </span>
              <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-white/[0.05]">
                <div
                  className={cn("h-full rounded-full", positive ? "bg-cyan-500/70" : "bg-red-500/60")}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span
                className={cn(
                  "w-16 shrink-0 text-right text-sm font-semibold tabular",
                  positive ? "text-foreground" : "text-red-400",
                )}
              >
                {formatMoney(r.savings, result.currency, { compact: true })}
              </span>
            </motion.div>
          );
        })}
        <p className="pt-2 text-xs text-muted-foreground">
          You&apos;re currently #{currentRank} of {rows.length} for monthly savings on this lifestyle.
        </p>
      </CardContent>
    </Card>
  );
}
