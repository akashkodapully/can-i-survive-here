"use client";

import * as React from "react";
import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { cn } from "@/lib/utils";
import { bandFor } from "@/lib/engine/lifestyleScore";

interface ScoreGaugeProps {
  score: number;
  size?: number;
  label?: string;
  className?: string;
}

export function ScoreGauge({ score, size = 220, label, className }: ScoreGaugeProps) {
  const band = bandFor(score);
  const stroke = 14;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  // 270° arc (gauge style), starting from bottom-left.
  const arc = 0.75;
  const dash = circumference * arc;

  const progress = useMotionValue(0);
  const offset = useTransform(progress, (p) => dash - (p / 100) * dash);
  const display = useTransform(progress, (p) => Math.round(p));
  const [shown, setShown] = React.useState(0);

  React.useEffect(() => {
    const controls = animate(progress, score, { duration: 1.4, ease: [0.16, 1, 0.3, 1] });
    const unsub = display.on("change", (v) => setShown(v));
    return () => {
      controls.stop();
      unsub();
    };
  }, [score, progress, display]);

  return (
    <div className={cn("relative", className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-[135deg]">
        <defs>
          <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={band.color} stopOpacity={0.6} />
            <stop offset="100%" stopColor={band.color} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.07)"
          strokeWidth={stroke}
          strokeDasharray={`${dash} ${circumference}`}
          strokeLinecap="round"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#scoreGrad)"
          strokeWidth={stroke}
          strokeDasharray={`${dash} ${circumference}`}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 10px ${band.color}66)` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-5xl font-bold tabular tracking-tight" style={{ color: band.color }}>
          {shown}
        </span>
        <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          {label ?? "/ 100"}
        </span>
        <span
          className="mt-1.5 rounded-full px-3 py-0.5 text-xs font-semibold"
          style={{ backgroundColor: `${band.color}1a`, color: band.color }}
        >
          {band.label}
        </span>
      </div>
    </div>
  );
}
