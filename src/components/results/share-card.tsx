"use client";

import { useRef, useState } from "react";
import { toPng } from "html-to-image";
import { Compass, Download, Loader2 } from "lucide-react";
import type { SimulationResult } from "@/lib/types";
import { getCity } from "@/lib/data/cities";
import { HOUSING_OPTIONS } from "@/lib/data/options";
import { bandFor } from "@/lib/engine/lifestyleScore";
import { Button } from "@/components/ui/button";
import { CityMark } from "@/components/ui/city-mark";
import { formatMoney } from "@/lib/currency";

export function ShareCard({ result }: { result: SimulationResult }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);

  const city = getCity(result.input.cityId);
  const housingLabel = HOUSING_OPTIONS.find((h) => h.id === result.input.housing)?.label ?? "";
  const band = bandFor(result.lifestyle.score);

  async function download() {
    if (!cardRef.current) return;
    setBusy(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 2,
        cacheBust: true,
        backgroundColor: "#070b14",
      });
      const link = document.createElement("a");
      link.download = `relocatewise-${result.input.cityId}-${result.lifestyle.score}.png`;
      link.href = dataUrl;
      link.click();
    } catch (e) {
      console.error("export failed", e);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* The exportable card */}
      <div
        ref={cardRef}
        className="relative mx-auto w-full max-w-md overflow-hidden rounded-3xl p-8"
        style={{
          background:
            "radial-gradient(120% 80% at 0% 0%, rgba(139,92,246,0.35), transparent 55%), radial-gradient(120% 80% at 100% 100%, rgba(16,185,129,0.25), transparent 55%), #0a1020",
          border: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <span className="flex size-7 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-violet-500 text-[#070b14]">
              <Compass className="size-4" strokeWidth={2.5} />
            </span>
            RelocateWise
          </div>
          {city && <CityMark id={city.id} name={city.name} size={34} />}
        </div>

        <div className="mt-8 flex items-end justify-between">
          <div>
            <div className="text-sm text-white/60">My survival score</div>
            <div className="flex items-baseline gap-1">
              <span className="text-7xl font-extrabold tabular leading-none" style={{ color: band.color }}>
                {result.lifestyle.score}
              </span>
              <span className="text-2xl font-bold text-white/40">/100</span>
            </div>
            <div className="mt-1 inline-block rounded-full px-3 py-1 text-sm font-semibold" style={{ backgroundColor: `${band.color}22`, color: band.color }}>
              {band.label}
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-2xl bg-white/[0.05] p-4">
          <div className="text-[15px] font-semibold leading-snug text-white">
            “{result.realityCheck.headline}”
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between text-sm">
          <div>
            <div className="font-semibold text-white">
              {formatMoney(result.input.monthlyInHand, result.currency, { compact: true })}/mo
            </div>
            <div className="text-white/50">{housingLabel}, {city?.name}</div>
          </div>
          <div className="text-right">
            <div className="font-semibold text-white">{Math.round(result.savingsRatePct)}% saved</div>
            <div className="text-white/50">{formatMoney(result.monthlySavings, result.currency, { compact: true })}/mo</div>
          </div>
        </div>

        <div className="mt-6 text-center text-xs text-white/40">relocatewise.app</div>
      </div>

      <Button variant="secondary" onClick={download} disabled={busy} className="w-full">
        {busy ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
        {busy ? "Generating…" : "Download share card"}
      </Button>
    </div>
  );
}
