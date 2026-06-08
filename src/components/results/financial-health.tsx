"use client";

import { motion } from "framer-motion";
import { Activity, Gauge, Target, TrendingUp } from "lucide-react";
import type { SimulationResult } from "@/lib/types";
import { Card } from "@/components/ui/card";
import { formatMoney } from "@/lib/currency";
import { cn } from "@/lib/utils";

const TONE: Record<string, { text: string; bg: string; ring: string; dot: string }> = {
  good: { text: "text-cyan-400", bg: "bg-cyan-500/[0.07]", ring: "border-cyan-500/25", dot: "bg-cyan-400" },
  ok: { text: "text-amber-400", bg: "bg-amber-500/[0.07]", ring: "border-amber-500/25", dot: "bg-amber-400" },
  warning: { text: "text-orange-400", bg: "bg-orange-500/[0.07]", ring: "border-orange-500/25", dot: "bg-orange-400" },
  danger: { text: "text-red-400", bg: "bg-red-500/[0.07]", ring: "border-red-500/25", dot: "bg-red-400" },
};

export function FinancialHealth({ result }: { result: SimulationResult }) {
  const v = result.verdict;
  const tone = TONE[v.tone] ?? TONE.ok!;
  const cur = result.currency;
  const meetsMin = result.grossMonthlyIncome >= result.recommendedMinSalary;

  return (
    <Card className="mt-4 overflow-hidden">
      <div className={cn("border-b p-6 sm:p-7", tone.ring, tone.bg)}>
        <div className="flex items-center gap-2">
          <span className={cn("size-2 rounded-full", tone.dot)} />
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
            The verdict
          </span>
        </div>
        <h2 className={cn("mt-2 text-3xl font-bold tracking-tight", tone.text)}>{v.label}</h2>
        <p className="mt-2 max-w-2xl text-muted-foreground">{v.summary}</p>
      </div>

      <div className="grid grid-cols-2 divide-x divide-y divide-white/5 sm:grid-cols-4 sm:divide-y-0">
        <Metric
          icon={Gauge}
          label="Affordability"
          value={`${result.affordabilityScore}/100`}
          hint="higher is better"
          index={0}
        />
        <Metric
          icon={Activity}
          label="Financial stress"
          value={`${result.financialStressScore}/100`}
          hint="lower is better"
          index={1}
        />
        <Metric
          icon={Target}
          label="Necessities"
          value={`${Math.round(result.necessitiesPct)}%`}
          hint="of income on essentials"
          index={2}
        />
        <Metric
          icon={TrendingUp}
          label="Saved / year"
          value={formatMoney(result.annualSavings, cur, { compact: true })}
          hint={result.annualSavings >= 0 ? "at this rate" : "shortfall"}
          index={3}
        />
      </div>

      <div className="border-t border-white/5 p-5 text-sm sm:px-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-muted-foreground">
            Recommended minimum income for this lifestyle
          </span>
          <span className="flex items-center gap-2">
            <span className="text-lg font-bold tabular">
              {formatMoney(result.recommendedMinSalary, cur, { compact: true })}/mo
            </span>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-xs font-medium",
                meetsMin ? "bg-cyan-500/10 text-cyan-400" : "bg-amber-500/10 text-amber-400",
              )}
            >
              {meetsMin ? "you're above it" : "you're below it"}
            </span>
          </span>
        </div>
      </div>
    </Card>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
  hint,
  index,
}: {
  icon: typeof Gauge;
  label: string;
  value: string;
  hint: string;
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      className="p-5"
    >
      <div className="flex items-center gap-1.5 text-muted-foreground">
        <Icon className="size-3.5" />
        <span className="text-xs font-medium uppercase tracking-wider">{label}</span>
      </div>
      <div className="mt-1.5 text-2xl font-bold tabular">{value}</div>
      <div className="text-xs text-muted-foreground">{hint}</div>
    </motion.div>
  );
}
