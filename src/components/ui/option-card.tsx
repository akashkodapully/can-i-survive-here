"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface OptionCardProps {
  selected: boolean;
  onClick: () => void;
  emoji?: string;
  label: string;
  description?: string;
  className?: string;
  compact?: boolean;
}

export function OptionCard({
  selected,
  onClick,
  emoji,
  label,
  description,
  className,
  compact,
}: OptionCardProps) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.98 }}
      className={cn(
        "group relative flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition-all",
        selected
          ? "border-primary/60 bg-primary/[0.08] shadow-[0_0_0_1px_hsl(var(--primary)/0.4),0_12px_40px_-16px_hsl(var(--primary)/0.5)]"
          : "border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]",
        compact && "p-3",
        className,
      )}
    >
      {emoji && (
        <span className={cn("shrink-0 leading-none", compact ? "text-xl" : "text-2xl")}>{emoji}</span>
      )}
      <span className="min-w-0 flex-1">
        <span className={cn("block font-medium leading-tight", compact ? "text-sm" : "text-[15px]")}>
          {label}
        </span>
        {description && (
          <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">{description}</span>
        )}
      </span>
      <span
        className={cn(
          "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border transition-all",
          selected ? "border-primary bg-primary text-primary-foreground" : "border-white/20",
        )}
      >
        {selected && <Check className="size-3" strokeWidth={3} />}
      </span>
    </motion.button>
  );
}
