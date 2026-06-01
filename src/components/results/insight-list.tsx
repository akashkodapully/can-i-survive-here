"use client";

import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react";
import type { Insight } from "@/lib/types";
import { cn } from "@/lib/utils";

const SEVERITY = {
  critical: { icon: XCircle, color: "text-red-400", ring: "border-red-500/20 bg-red-500/[0.05]" },
  warning: { icon: AlertTriangle, color: "text-amber-400", ring: "border-amber-500/20 bg-amber-500/[0.05]" },
  positive: { icon: CheckCircle2, color: "text-emerald-400", ring: "border-emerald-500/20 bg-emerald-500/[0.05]" },
  info: { icon: Info, color: "text-sky-400", ring: "border-sky-500/20 bg-sky-500/[0.05]" },
} as const;

export function InsightList({ insights }: { insights: Insight[] }) {
  if (insights.length === 0) {
    return <p className="text-sm text-muted-foreground">No insights — your inputs look perfectly balanced.</p>;
  }
  return (
    <div className="space-y-2.5">
      {insights.map((ins, i) => {
        const s = SEVERITY[ins.severity];
        const Icon = s.icon;
        return (
          <motion.div
            key={ins.id}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: Math.min(i * 0.04, 0.4), duration: 0.4 }}
            className={cn("flex gap-3 rounded-2xl border p-4", s.ring)}
          >
            <Icon className={cn("mt-0.5 size-5 shrink-0", s.color)} />
            <div className="min-w-0">
              <div className="font-medium leading-snug">{ins.title}</div>
              <div className="mt-1 text-sm leading-relaxed text-muted-foreground">{ins.body}</div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
