"use client";

import type { ProjectionPoint } from "@/lib/types";
import { PROJECTION_MILESTONE_YEARS } from "@/lib/engine/projections";
import { NetWorthArea } from "@/components/charts/networth-area";
import { type CurrencyCode, formatMoney } from "@/lib/currency";

export function ProjectionSection({
  projections,
  currency,
}: {
  projections: ProjectionPoint[];
  currency: CurrencyCode;
}) {
  const byYear = (y: number) => projections.find((p) => p.year === y);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {PROJECTION_MILESTONE_YEARS.map((y) => {
          const p = byYear(y);
          if (!p) return null;
          return (
            <div key={y} className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
              <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                In {y} year{y > 1 ? "s" : ""}
              </div>
              <div className="mt-1.5 text-xl font-bold tabular">
                {formatMoney(p.netWorth, currency, { compact: true })}
              </div>
              <div className="mt-0.5 text-xs text-muted-foreground">net worth</div>
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">EF</span>
                <span className="tabular font-medium">{p.emergencyFundMonths.toFixed(1)} mo</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 pt-5">
        <NetWorthArea data={projections} currency={currency} />
      </div>
      <p className="text-xs text-muted-foreground">
        Assumes your stated raise, ~6% expense inflation, ~11% long-run returns on investments and
        ~4.5% on liquid savings. Emergency fund is filled before investing.
      </p>
    </div>
  );
}
