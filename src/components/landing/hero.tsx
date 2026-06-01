"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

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
    <section className="relative mx-auto max-w-5xl px-6 pt-16 text-center sm:pt-24">
      <motion.div custom={0} variants={fadeUp} initial="hidden" animate="show" className="flex justify-center">
        <Badge variant="primary" className="px-3 py-1">
          <Sparkles className="size-3.5" />
          Not another salary calculator
        </Badge>
      </motion.div>

      <motion.h1
        custom={1}
        variants={fadeUp}
        initial="hidden"
        animate="show"
        className="mx-auto mt-6 max-w-4xl text-balance text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-7xl"
      >
        <span className="text-gradient">Can I actually</span>{" "}
        <span className="text-gradient-brand">survive</span>{" "}
        <span className="text-gradient">in this city?</span>
      </motion.h1>

      <motion.p
        custom={2}
        variants={fadeUp}
        initial="hidden"
        animate="show"
        className="mx-auto mt-6 max-w-2xl text-balance text-lg text-muted-foreground"
      >
        Tell us your salary, city and how you like to live. We&apos;ll tell you the truth about what
        your life will look like — savings, lifestyle, and whether one bad month could break you.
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
        <Link href="/compare">
          <Button size="lg" variant="secondary">
            Compare two job offers
          </Button>
        </Link>
      </motion.div>

      <motion.p
        custom={4}
        variants={fadeUp}
        initial="hidden"
        animate="show"
        className="mt-5 text-xs text-muted-foreground"
      >
        Free · No sign-up · Takes ~2 minutes · 10 cities, 60+ localities
      </motion.p>
    </section>
  );
}
