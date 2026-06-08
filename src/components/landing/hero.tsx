"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { IndiaAtmosphere } from "@/components/landing/india-atmosphere";
import { CITIES } from "@/lib/data/cities";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.6, ease: [0.16, 1, 0.3, 1] as const },
  }),
};

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* India city-network atmosphere behind the hero */}
      <IndiaAtmosphere className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[150%] w-[150%] max-w-none -translate-x-1/2 -translate-y-1/2 opacity-[0.5] [mask-image:radial-gradient(60%_55%_at_50%_45%,black,transparent_80%)]" />

      <div className="mx-auto max-w-4xl px-6 pb-24 pt-20 text-center sm:pt-28">
        <motion.div custom={0} variants={fadeUp} initial="hidden" animate="show" className="flex justify-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.02] px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-cyan-300 opacity-75" />
              <span className="relative inline-flex size-1.5 rounded-full bg-cyan-300" />
            </span>
            RelocateWise · cost of living in India
          </span>
        </motion.div>

        <motion.h1
          custom={1}
          variants={fadeUp}
          initial="hidden"
          animate="show"
          className="mx-auto mt-7 max-w-3xl text-balance text-5xl font-semibold leading-[1.04] tracking-tight text-white sm:text-6xl"
        >
          Can you actually <span className="text-cyan-300">afford</span> India&apos;s biggest cities?
        </motion.h1>

        <motion.p
          custom={2}
          variants={fadeUp}
          initial="hidden"
          animate="show"
          className="mx-auto mt-6 max-w-xl text-balance text-lg leading-relaxed text-muted-foreground"
        >
          Tell us your salary, city and how you live. We&apos;ll work out where the money actually goes
          and whether the move adds up, with real 2026 prices for {CITIES.length} cities.
        </motion.p>

        <motion.div
          custom={3}
          variants={fadeUp}
          initial="hidden"
          animate="show"
          className="mt-9 flex flex-col items-center justify-center gap-x-6 gap-y-3 sm:flex-row"
        >
          <Link href="/simulate">
            <Button size="lg" variant="gradient" className="group">
              Check your city
              <ArrowRight className="transition-transform group-hover:translate-x-1" />
            </Button>
          </Link>
          <Link
            href="/explore"
            className="text-sm font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
          >
            or browse all {CITIES.length} cities
          </Link>
        </motion.div>

        <motion.div
          custom={4}
          variants={fadeUp}
          initial="hidden"
          animate="show"
          className="mt-14 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground/60"
        >
          <Stat n={CITIES.length} label="Cities" />
          <Divider />
          <Stat n={13} label="Cost categories" />
          <Divider />
          <span className="text-foreground/70">2026 data</span>
          <Divider />
          <span className="text-foreground/70">No sign-up</span>
        </motion.div>
      </div>
    </section>
  );
}

function Stat({ n, label }: { n: number; label: string }) {
  return (
    <span>
      <span className="text-foreground/90">{n}</span> {label}
    </span>
  );
}

function Divider() {
  return <span className="text-white/15">/</span>;
}
