"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LogoMark } from "@/components/site/logo";
import { CITIES, COUNTRIES } from "@/lib/data/cities";
import { CURRENCY_CODES } from "@/lib/currency";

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
    <section className="relative mx-auto max-w-5xl px-6 pt-14 text-center sm:pt-20">
      {/* Clear brand lockup */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="mb-10 flex items-center justify-center gap-3"
      >
        <LogoMark size={42} />
        <span className="text-3xl font-semibold tracking-tight sm:text-[2rem]">
          Relocate<span className="text-gradient-brand">Wise</span>
        </span>
      </motion.div>

      <motion.div custom={0} variants={fadeUp} initial="hidden" animate="show" className="flex justify-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          <span className="relative flex size-1.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex size-1.5 rounded-full bg-emerald-400" />
          </span>
          Cost of living, 56 cities
        </span>
      </motion.div>

      <motion.h1
        custom={1}
        variants={fadeUp}
        initial="hidden"
        animate="show"
        className="mx-auto mt-6 max-w-4xl text-balance text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-7xl"
      >
        <span className="text-gradient">Can you actually</span>{" "}
        <span className="text-gradient-brand">afford</span>{" "}
        <span className="text-gradient">life in your dream city?</span>
      </motion.h1>

      <motion.p
        custom={2}
        variants={fadeUp}
        initial="hidden"
        animate="show"
        className="mx-auto mt-6 max-w-2xl text-balance text-lg text-muted-foreground"
      >
        See what your salary is worth in 56 cities around the world. Rent, food, transport and the
        rest, all shown in the local currency, so you know what you&apos;re signing up for before you move.
      </motion.p>

      <motion.div
        custom={3}
        variants={fadeUp}
        initial="hidden"
        animate="show"
        className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row"
      >
        <Link href="/simulate">
          <Button size="lg" variant="gradient" className="group">
            Run my reality check
            <ArrowRight className="transition-transform group-hover:translate-x-1" />
          </Button>
        </Link>
        <Link href="/explore">
          <Button size="lg" variant="secondary">
            Explore {CITIES.length} cities
          </Button>
        </Link>
      </motion.div>

      {/* Editorial stat ticker */}
      <motion.div
        custom={4}
        variants={fadeUp}
        initial="hidden"
        animate="show"
        className="mt-12 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground/70"
      >
        <Stat n={CITIES.length} label="Cities" />
        <Divider />
        <Stat n={COUNTRIES.length} label="Countries" />
        <Divider />
        <Stat n={CURRENCY_CODES.length} label="Currencies" />
        <Divider />
        <span className="text-foreground/80">No sign-up</span>
      </motion.div>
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
