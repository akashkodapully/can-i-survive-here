"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { formatNumber } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "flex h-11 w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 text-sm text-foreground transition-colors placeholder:text-muted-foreground/60 focus-ring focus-visible:border-primary/50 disabled:opacity-50",
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = "Input";

interface CurrencyInputProps {
  value: number;
  onChange: (value: number) => void;
  placeholder?: string;
  prefix?: string;
  suffix?: string;
  className?: string;
  id?: string;
  max?: number;
}

/** A ₹-prefixed input that shows grouped digits while editing the raw number. */
export function CurrencyInput({
  value,
  onChange,
  placeholder,
  prefix = "₹",
  suffix,
  className,
  id,
  max,
}: CurrencyInputProps) {
  const [focused, setFocused] = React.useState(false);
  const display = focused ? (value === 0 ? "" : String(value)) : value === 0 ? "" : formatNumber(value);

  return (
    <div
      className={cn(
        "flex h-12 items-center rounded-xl border border-white/10 bg-white/[0.03] px-4 transition-colors focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background",
        className,
      )}
    >
      {prefix && <span className="mr-1 text-sm font-medium text-muted-foreground">{prefix}</span>}
      <input
        id={id}
        inputMode="numeric"
        className="h-full w-full bg-transparent text-base font-semibold tabular text-foreground outline-none placeholder:font-normal placeholder:text-muted-foreground/60"
        placeholder={placeholder}
        value={display}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChange={(e) => {
          const digits = e.target.value.replace(/[^0-9]/g, "");
          let n = digits === "" ? 0 : parseInt(digits, 10);
          if (max !== undefined && n > max) n = max;
          onChange(Number.isNaN(n) ? 0 : n);
        }}
      />
      {suffix && <span className="ml-1 text-sm text-muted-foreground">{suffix}</span>}
    </div>
  );
}
