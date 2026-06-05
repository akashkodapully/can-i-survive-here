"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ProjectionPoint } from "@/lib/types";
import { CHART_AXIS, CHART_GRID } from "./chart-theme";
import { type CurrencyCode, formatMoney } from "@/lib/currency";

export function NetWorthArea({ data, currency }: { data: ProjectionPoint[]; currency: CurrencyCode }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data} margin={{ top: 10, right: 8, left: -10, bottom: 0 }}>
        <defs>
          <linearGradient id="nwFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.5} />
            <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="invFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity={0.4} />
            <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={CHART_GRID} vertical={false} />
        <XAxis
          dataKey="year"
          tickFormatter={(y) => (y === 0 ? "Now" : `${y}y`)}
          stroke={CHART_AXIS}
          tickLine={false}
          axisLine={false}
          fontSize={12}
        />
        <YAxis
          tickFormatter={(v) => formatMoney(v, currency, { compact: true })}
          stroke={CHART_AXIS}
          tickLine={false}
          axisLine={false}
          fontSize={12}
          width={64}
        />
        <Tooltip content={<NetWorthTooltip currency={currency} />} />
        <Area
          type="monotone"
          dataKey="netWorth"
          name="Net worth"
          stroke="#a78bfa"
          strokeWidth={2.5}
          fill="url(#nwFill)"
        />
        <Area
          type="monotone"
          dataKey="investments"
          name="Investments"
          stroke="#34d399"
          strokeWidth={2}
          fill="url(#invFill)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function NetWorthTooltip({ active, payload, label, currency }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-strong rounded-xl px-3 py-2 text-xs">
      <div className="mb-1 font-semibold">{label === 0 ? "Today" : `Year ${label}`}</div>
      {payload.map((p: any) => (
        <div key={p.dataKey} className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <span className="size-2 rounded-full" style={{ backgroundColor: p.color }} />
            {p.name}
          </span>
          <span className="font-medium tabular">{formatMoney(p.value, currency, { compact: true })}</span>
        </div>
      ))}
    </div>
  );
}
