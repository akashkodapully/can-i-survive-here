"use client";

import { motion } from "framer-motion";
import type { SimulationResult } from "@/lib/types";
import { cn } from "@/lib/utils";

interface BurdenRow {
  label: string;
  pct: number;
  recommended: number; // soft ceiling
  color: string;
}

export function BurdenBars({ result }: { result: SimulationResult }) {
  const rows: BurdenRow[] = [
    { label: "Housing", pct: result.burdens.housingPct, recommended: 30, color: "#7BCBFF" },
    { label: "Transport", pct: result.burdens.transportPct, recommended: 12, color: "#38bdf8" },
    { label: "Food", pct: result.burdens.foodPct, recommended: 20, color: "#f59e0b" },
    { label: "Lifestyle", pct: result.burdens.lifestylePct, recommended: 15, color: "#ec4899" },
    { label: "Family", pct: result.burdens.familyPct, recommended: 20, color: "#5EE0C8" },
    { label: "Debt", pct: result.burdens.debtPct, recommended: 15, color: "#ef4444" },
  ];

  return (
    <div className="space-y-4">
      {rows.map((r, i) => {
        const over = r.pct > r.recommended;
        const width = Math.min(100, r.pct);
        return (
          <div key={r.label}>
            <div className="mb-1.5 flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{r.label}</span>
              <span className={cn("font-semibold tabular", over ? "text-amber-400" : "text-foreground")}>
                {Math.round(r.pct)}%
              </span>
            </div>
            <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: r.color }}
                initial={{ width: 0 }}
                animate={{ width: `${width}%` }}
                transition={{ duration: 0.9, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
              />
              {/* recommended marker */}
              <div
                className="absolute top-1/2 h-3.5 w-0.5 -translate-y-1/2 bg-white/40"
                style={{ left: `${Math.min(100, r.recommended)}%` }}
                title={`Recommended ≤ ${r.recommended}%`}
              />
            </div>
          </div>
        );
      })}
      <p className="pt-1 text-xs text-muted-foreground">
        The white markers show healthy ceilings. Bars past them are eating into your savings.
      </p>
    </div>
  );
}
