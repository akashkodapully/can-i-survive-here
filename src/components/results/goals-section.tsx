"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import type { GoalProgress } from "@/lib/types";
import { GOAL_OPTIONS } from "@/lib/data/options";
import { type CurrencyCode, formatMoney } from "@/lib/currency";

const GOAL_EMOJI = Object.fromEntries(GOAL_OPTIONS.map((g) => [g.id, g.emoji]));

function timeline(g: GoalProgress): string {
  if (!g.feasible) return "Out of reach in 10 yrs";
  if (g.monthsToReach === null) return "—";
  if (g.monthsToReach <= 0) return "Already there";
  if (g.monthsToReach < 12) return `~${g.monthsToReach} months`;
  const years = (g.monthsToReach / 12).toFixed(1);
  return `~${years} years`;
}

export function GoalsSection({ goals, currency }: { goals: GoalProgress[]; currency: CurrencyCode }) {
  if (goals.length === 0) {
    return <p className="text-sm text-muted-foreground">No goals selected. Add some to see timelines.</p>;
  }
  return (
    <div className="grid gap-2.5 sm:grid-cols-2">
      {goals.map((g, i) => (
        <motion.div
          key={g.goal}
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.05, duration: 0.4 }}
          className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.02] p-4"
        >
          <span className="text-2xl">{GOAL_EMOJI[g.goal] ?? "🎯"}</span>
          <div className="min-w-0 flex-1">
            <div className="font-medium leading-tight">{g.label}</div>
            <div className="text-xs text-muted-foreground">Target {formatMoney(g.targetAmount, currency, { compact: true })}</div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 text-sm">
            {g.feasible ? (
              g.monthsToReach !== null && g.monthsToReach < 24 ? (
                <CheckCircle2 className="size-4 text-emerald-400" />
              ) : (
                <Clock className="size-4 text-amber-400" />
              )
            ) : (
              <XCircle className="size-4 text-red-400" />
            )}
            <span className="font-medium tabular">{timeline(g)}</span>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
