"use client";

import { OptionCard } from "@/components/ui/option-card";
import type { OptionMeta } from "@/lib/data/options";
import { cn } from "@/lib/utils";

interface OptionGridProps<T extends string> {
  options: OptionMeta<T>[];
  value: T;
  onChange: (value: T) => void;
  columns?: 1 | 2 | 3;
  compact?: boolean;
}

export function OptionGrid<T extends string>({
  options,
  value,
  onChange,
  columns = 2,
  compact,
}: OptionGridProps<T>) {
  return (
    <div
      className={cn(
        "grid gap-2.5",
        columns === 1 && "grid-cols-1",
        columns === 2 && "grid-cols-1 sm:grid-cols-2",
        columns === 3 && "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
      )}
    >
      {options.map((o) => (
        <OptionCard
          key={o.id}
          selected={value === o.id}
          onClick={() => onChange(o.id)}
          emoji={o.emoji}
          label={o.label}
          description={o.description}
          compact={compact}
        />
      ))}
    </div>
  );
}

interface MultiOptionGridProps<T extends string> {
  options: OptionMeta<T>[];
  values: T[];
  onChange: (values: T[]) => void;
  columns?: 1 | 2 | 3;
  compact?: boolean;
}

export function MultiOptionGrid<T extends string>({
  options,
  values,
  onChange,
  columns = 2,
  compact,
}: MultiOptionGridProps<T>) {
  const toggle = (id: T) =>
    onChange(values.includes(id) ? values.filter((v) => v !== id) : [...values, id]);

  return (
    <div
      className={cn(
        "grid gap-2.5",
        columns === 1 && "grid-cols-1",
        columns === 2 && "grid-cols-1 sm:grid-cols-2",
        columns === 3 && "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
      )}
    >
      {options.map((o) => (
        <OptionCard
          key={o.id}
          selected={values.includes(o.id)}
          onClick={() => toggle(o.id)}
          emoji={o.emoji}
          label={o.label}
          description={o.description}
          compact={compact}
        />
      ))}
    </div>
  );
}

export function SubHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mb-3 mt-7 text-sm font-semibold uppercase tracking-wider text-muted-foreground first:mt-0">
      {children}
    </h3>
  );
}
