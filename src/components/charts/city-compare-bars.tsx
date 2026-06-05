"use client";

import {
  Bar,
  BarChart,
  Cell,
  LabelList,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";
import { CHART_AXIS } from "./chart-theme";
import { type CurrencyCode, formatMoney } from "@/lib/currency";

export interface CityCompareDatum {
  city: string;
  emoji: string;
  value: number;
  color: string;
}

export function CityCompareBars({
  data,
  kind,
  currency = "INR",
}: {
  data: CityCompareDatum[];
  kind: "money" | "score";
  currency?: CurrencyCode;
}) {
  return (
    <ResponsiveContainer width="100%" height={Math.max(180, data.length * 52)}>
      <BarChart data={data} layout="vertical" margin={{ left: 8, right: 56, top: 4, bottom: 4 }}>
        <XAxis type="number" hide domain={kind === "score" ? [0, 100] : undefined} />
        <YAxis
          type="category"
          dataKey="city"
          width={92}
          tickLine={false}
          axisLine={false}
          stroke={CHART_AXIS}
          fontSize={13}
          tickFormatter={(v) => v}
        />
        <Bar dataKey="value" radius={[6, 6, 6, 6]} barSize={22}>
          {data.map((d) => (
            <Cell key={d.city} fill={d.color} />
          ))}
          <LabelList
            dataKey="value"
            position="right"
            formatter={(v: number) => (kind === "money" ? formatMoney(v, currency, { compact: true }) : `${Math.round(v)}`)}
            fill="rgba(255,255,255,0.85)"
            fontSize={12}
            fontWeight={600}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
