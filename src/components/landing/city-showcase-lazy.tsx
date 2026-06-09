"use client";

import dynamic from "next/dynamic";

/**
 * The showcase is heavy and fully interactive (map, per-city simulation), so we
 * load it on the client only. This also avoids SSR-hydration churn and keeps it
 * out of the initial bundle.
 */
const CityShowcase = dynamic(
  () => import("./city-showcase").then((m) => m.CityShowcase),
  {
    ssr: false,
    loading: () => (
      <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr]">
        <div className="h-[400px] animate-pulse rounded-2xl border border-white/[0.06] bg-white/[0.02]" />
        <div className="h-[400px] animate-pulse rounded-2xl border border-white/[0.06] bg-white/[0.02]" />
      </div>
    ),
  },
);

export function CityShowcaseLazy() {
  return <CityShowcase />;
}
