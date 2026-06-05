"use client";

import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import type { ExpenseCategory, ExpenseLine } from "@/lib/types";
import { CATEGORY_META } from "./chart-theme";
import { type CurrencyCode, formatMoney } from "@/lib/currency";

interface ExpensePieProps {
  expenses: ExpenseLine[];
  savings: number;
  currency: CurrencyCode;
}

export function ExpensePie({ expenses, savings, currency }: ExpensePieProps) {
  const byCat = expenses.reduce<Record<string, number>>((acc, l) => {
    acc[l.category] = (acc[l.category] ?? 0) + l.amount;
    return acc;
  }, {});

  const data = (Object.keys(CATEGORY_META) as ExpenseCategory[])
    .filter((c) => (byCat[c] ?? 0) > 0)
    .map((c) => ({ name: CATEGORY_META[c].label, value: byCat[c]!, color: CATEGORY_META[c].color }));

  if (savings > 0) data.push({ name: "Savings", value: savings, color: "#10b981" });

  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row">
      <div className="relative h-[200px] w-[200px] shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={62}
              outerRadius={92}
              paddingAngle={2}
              stroke="none"
              startAngle={90}
              endAngle={-270}
            >
              {data.map((d) => (
                <Cell key={d.name} fill={d.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xs text-muted-foreground">Monthly</span>
          <span className="text-lg font-bold tabular">{formatMoney(total, currency, { compact: true })}</span>
        </div>
      </div>

      <div className="grid w-full grid-cols-2 gap-x-6 gap-y-2.5">
        {data.map((d) => (
          <div key={d.name} className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <span className="size-2.5 shrink-0 rounded-sm" style={{ backgroundColor: d.color }} />
              <span className="truncate text-sm text-muted-foreground">{d.name}</span>
            </div>
            <span className="shrink-0 text-sm font-medium tabular">
              {total > 0 ? Math.round((d.value / total) * 100) : 0}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
