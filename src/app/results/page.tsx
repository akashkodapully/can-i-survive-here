"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Banknote,
  GitCompareArrows,
  PiggyBank,
  Receipt,
  Pencil,
  ShieldAlert,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScoreGauge } from "@/components/ui/score-gauge";
import { Progress } from "@/components/ui/progress";
import { MetricCard } from "@/components/results/metric-card";
import { FinancialHealth } from "@/components/results/financial-health";
import { CityComparison } from "@/components/results/city-comparison";
import { BurdenBars } from "@/components/results/burden-bars";
import { InsightList } from "@/components/results/insight-list";
import { ProjectionSection } from "@/components/results/projection-section";
import { GoalsSection } from "@/components/results/goals-section";
import { ShareCard } from "@/components/results/share-card";
import { ExpensePie } from "@/components/charts/expense-pie";
import { CityMark } from "@/components/ui/city-mark";
import { CATEGORY_META } from "@/components/charts/chart-theme";
import { useSimStore } from "@/lib/store";
import { simulate } from "@/lib/engine/simulate";
import { getCity } from "@/lib/data/cities";
import { HOUSING_OPTIONS } from "@/lib/data/options";
import { formatMoney } from "@/lib/currency";
import type { ExpenseCategory } from "@/lib/types";

export default function ResultsPage() {
  const { input } = useSimStore();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const result = useMemo(() => {
    try {
      return simulate(input);
    } catch {
      return null;
    }
  }, [input]);

  if (!mounted || !result) {
    return (
      <>
        <Navbar />
        <div className="mx-auto max-w-6xl px-6 py-24 text-center text-muted-foreground">
          Crunching your numbers…
        </div>
      </>
    );
  }

  const city = getCity(input.cityId)!;
  const housingLabel = HOUSING_OPTIONS.find((h) => h.id === input.housing)?.label ?? "";
  const savingsTone = result.monthlySavings < 0 ? "danger" : result.savingsRatePct >= 20 ? "good" : "warning";

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 pb-10 pt-6 sm:px-6">
        {/* Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <CityMark id={city.id} name={city.name} size={48} className="rounded-2xl" />
            <div>
              <div className="text-sm text-muted-foreground">Your simulation · {housingLabel}</div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{city.name}</h1>
            </div>
          </div>
          <div className="flex gap-2">
            <Link href="/simulate">
              <Button variant="outline" size="sm">
                <Pencil className="size-4" /> Edit inputs
              </Button>
            </Link>
            <Link href="/compare">
              <Button variant="secondary" size="sm">
                <GitCompareArrows className="size-4" /> Compare
              </Button>
            </Link>
          </div>
        </div>

        {/* Hero: reality check + score */}
        <Card className="gradient-border overflow-hidden">
          <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[auto_1fr]">
            <div className="flex flex-col items-center justify-center">
              <ScoreGauge score={result.lifestyle.score} size={230} />
            </div>
            <div className="flex flex-col justify-center">
              <Badge variant={result.monthlySavings < 0 ? "danger" : "primary"} className="mb-3 w-fit">
                Reality Check {result.realityCheck.emoji}
              </Badge>
              <h2 className="text-balance text-3xl font-bold leading-tight tracking-tight">
                “{result.realityCheck.headline}”
              </h2>
              <p className="mt-3 text-lg text-muted-foreground">{result.realityCheck.subtext}</p>

              <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
                {result.lifestyle.subscores.map((s, i) => (
                  <div key={s.label}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">{s.label}</span>
                      <span className="font-semibold tabular">{s.value}</span>
                    </div>
                    <Progress value={s.value} delay={0.2 + i * 0.1} height={6} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>

        {/* The verdict + financial health — the headline answer */}
        <FinancialHealth result={result} />

        {/* Key metrics */}
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <MetricCard icon={Banknote} label="Monthly income" value={formatMoney(result.grossMonthlyIncome, result.currency, { compact: true })} index={0} />
          <MetricCard icon={Receipt} label="Monthly expenses" value={formatMoney(result.totalMonthlyExpenses, result.currency, { compact: true })} index={1} />
          <MetricCard
            icon={PiggyBank}
            label="You save"
            value={formatMoney(result.monthlySavings, result.currency, { compact: true })}
            sub={`${Math.round(result.savingsRatePct)}% of income`}
            tone={savingsTone}
            index={2}
          />
          <MetricCard
            icon={ShieldAlert}
            label="Emergency fund"
            value={result.monthsToEmergencyFund == null ? "Out of reach" : `${result.monthsToEmergencyFund} mo`}
            sub={result.monthsToEmergencyFund == null ? "at current savings" : "to 6-month buffer"}
            tone={result.monthsToEmergencyFund == null ? "danger" : result.monthsToEmergencyFund <= 12 ? "good" : "warning"}
            index={3}
          />
        </div>

        {/* Expense breakdown + burdens */}
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Where your money goes</CardTitle>
              <CardDescription>Monthly spend by category</CardDescription>
            </CardHeader>
            <CardContent>
              <ExpensePie expenses={result.expenses} savings={result.monthlySavings} currency={result.currency} />
              <div className="mt-6 space-y-1.5">
                {result.expenses
                  .slice()
                  .sort((a, b) => b.amount - a.amount)
                  .map((line) => (
                    <div key={line.key} className="flex items-center justify-between gap-3 py-1 text-sm">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="size-2 shrink-0 rounded-sm"
                          style={{ backgroundColor: CATEGORY_META[line.category as ExpenseCategory].color }}
                        />
                        <span className="truncate">{line.label}</span>
                        {line.note && (
                          <span className="hidden truncate text-xs text-muted-foreground sm:inline">· {line.note}</span>
                        )}
                      </div>
                      <span className="shrink-0 font-medium tabular">{formatMoney(line.amount, result.currency)}</span>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Expense burdens</CardTitle>
              <CardDescription>Each category as a share of income vs. healthy ceilings</CardDescription>
            </CardHeader>
            <CardContent>
              <BurdenBars result={result} />
            </CardContent>
          </Card>
        </div>

        {/* The same lifestyle priced in every city */}
        <CityComparison result={result} />

        {/* Insights */}
        <Card className="mt-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="size-4 text-primary" /> What this means for you
            </CardTitle>
            <CardDescription>{result.insights.length} insights from your inputs</CardDescription>
          </CardHeader>
          <CardContent>
            <InsightList insights={result.insights} />
          </CardContent>
        </Card>

        {/* Projection */}
        <Card className="mt-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="size-4 text-primary" /> Your next 10 years
            </CardTitle>
            <CardDescription>Projected net worth if you keep this trajectory</CardDescription>
          </CardHeader>
          <CardContent>
            <ProjectionSection projections={result.projections} currency={result.currency} />
          </CardContent>
        </Card>

        {/* Goals + Share */}
        <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_minmax(320px,400px)]">
          <Card>
            <CardHeader>
              <CardTitle>Your goals, timed</CardTitle>
              <CardDescription>When each becomes realistically affordable</CardDescription>
            </CardHeader>
            <CardContent>
              <GoalsSection goals={result.goals} currency={result.currency} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Share your score</CardTitle>
              <CardDescription>A card worth posting</CardDescription>
            </CardHeader>
            <CardContent>
              <ShareCard result={result} />
            </CardContent>
          </Card>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-8 text-center text-xs text-muted-foreground"
        >
          These are estimates based on 2026 prices for each city, not financial advice. They're meant
          to give you a realistic starting point, not an exact figure.
        </motion.div>
      </main>
      <Footer />
    </>
  );
}
