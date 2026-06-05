"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Navbar } from "@/components/site/navbar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useSimStore, WIZARD_STEPS } from "@/lib/store";
import { STEP_COMPONENTS } from "@/components/wizard/steps";
import { simulate } from "@/lib/engine/simulate";
import { getCity } from "@/lib/data/cities";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/lib/currency";

export default function SimulatePage() {
  const router = useRouter();
  const { input, step, next, prev, goTo, complete } = useSimStore();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const isLast = step === WIZARD_STEPS.length - 1;
  const StepComponent = STEP_COMPONENTS[step] ?? STEP_COMPONENTS[0]!;
  const current = WIZARD_STEPS[step]!;

  const preview = useMemo(() => {
    try {
      return simulate(input);
    } catch {
      return null;
    }
  }, [input]);

  function handleNext() {
    if (isLast) {
      complete();
      router.push("/results");
    } else {
      next();
    }
  }

  if (!mounted) {
    return (
      <>
        <Navbar />
        <div className="mx-auto max-w-5xl px-6 py-20 text-center text-muted-foreground">Loading…</div>
      </>
    );
  }

  const city = getCity(input.cityId);

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 pb-32 pt-6 sm:px-6">
        {/* Stepper */}
        <div className="no-scrollbar mb-8 flex items-center gap-2 overflow-x-auto pb-1">
          {WIZARD_STEPS.map((s, i) => {
            const done = i < step;
            const active = i === step;
            return (
              <button
                key={s.id}
                onClick={() => goTo(i)}
                className="flex shrink-0 items-center gap-2"
              >
                <span
                  className={cn(
                    "flex size-7 items-center justify-center rounded-full border text-xs font-semibold transition-all",
                    active && "border-primary bg-primary text-primary-foreground",
                    done && "border-primary/40 bg-primary/15 text-primary",
                    !active && !done && "border-white/15 text-muted-foreground",
                  )}
                >
                  {done ? <Check className="size-3.5" strokeWidth={3} /> : i + 1}
                </span>
                <span
                  className={cn(
                    "hidden text-sm font-medium sm:inline",
                    active ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {s.title}
                </span>
                {i < WIZARD_STEPS.length - 1 && <span className="mx-1 h-px w-5 bg-white/10 sm:w-8" />}
              </button>
            );
          })}
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          {/* Step content */}
          <Card className="p-6 sm:p-8">
            <div className="mb-6">
              <div className="text-xs font-semibold uppercase tracking-wider text-primary">
                Step {step + 1} of {WIZARD_STEPS.length}
              </div>
              <h1 className="mt-1 text-2xl font-bold tracking-tight">{current.title}</h1>
              <p className="text-sm text-muted-foreground">{current.subtitle}</p>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              >
                <StepComponent />
              </motion.div>
            </AnimatePresence>
          </Card>

          {/* Live preview */}
          <div className="hidden lg:block">
            <div className="sticky top-24 space-y-4">
              <Card className="p-5">
                <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Live estimate · {city?.name}
                </div>
                {preview && (
                  <div className="mt-4 space-y-3">
                    <PreviewRow label="Income (monthly)" value={formatMoney(preview.grossMonthlyIncome, preview.currency, { compact: true })} />
                    <PreviewRow label="Expenses" value={formatMoney(preview.totalMonthlyExpenses, preview.currency, { compact: true })} />
                    <div className="my-2 h-px bg-white/10" />
                    <PreviewRow
                      label="You'd save"
                      value={formatMoney(preview.monthlySavings, preview.currency, { compact: true })}
                      tone={preview.monthlySavings < 0 ? "danger" : "good"}
                      big
                    />
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-sm text-muted-foreground">Lifestyle score</span>
                      <span
                        className="rounded-full px-2.5 py-1 text-sm font-bold"
                        style={{ backgroundColor: `${preview.lifestyle.band.color}1a`, color: preview.lifestyle.band.color }}
                      >
                        {preview.lifestyle.score}
                      </span>
                    </div>
                  </div>
                )}
              </Card>
              <Card className="p-5">
                <div className="text-xs leading-relaxed text-muted-foreground">
                  This updates as you fill things in. You'll get the full breakdown, with charts and a
                  10-year projection, at the end.
                </div>
              </Card>
            </div>
          </div>
        </div>
      </main>

      {/* Sticky nav bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/5 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Button variant="ghost" onClick={prev} disabled={step === 0} className="disabled:opacity-30">
            <ArrowLeft className="size-4" /> Back
          </Button>
          <div className="flex-1 px-2">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-violet-500"
                animate={{ width: `${((step + 1) / WIZARD_STEPS.length) * 100}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>
          </div>
          <Button variant="gradient" onClick={handleNext} className="group">
            {isLast ? "See my results" : "Continue"}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Button>
        </div>
      </div>
    </>
  );
}

function PreviewRow({
  label,
  value,
  tone,
  big,
}: {
  label: string;
  value: string;
  tone?: "good" | "danger";
  big?: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span
        className={cn(
          "font-semibold tabular",
          big && "text-lg",
          tone === "danger" ? "text-red-400" : tone === "good" ? "text-emerald-400" : "text-foreground",
        )}
      >
        {value}
      </span>
    </div>
  );
}
