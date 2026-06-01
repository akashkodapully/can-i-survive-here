import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format a number as Indian Rupees with lakh/crore-aware compaction. */
export function formatINR(value: number, opts?: { compact?: boolean; decimals?: number }): string {
  const { compact = false, decimals = 0 } = opts ?? {};
  const rounded = Math.round(value);
  if (compact) {
    const abs = Math.abs(rounded);
    if (abs >= 1_00_00_000) return `₹${(rounded / 1_00_00_000).toFixed(2)}Cr`;
    if (abs >= 1_00_000) return `₹${(rounded / 1_00_000).toFixed(2)}L`;
    if (abs >= 1_000) return `₹${(rounded / 1_000).toFixed(abs >= 10_000 ? 0 : 1)}k`;
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: decimals,
    minimumFractionDigits: decimals,
  }).format(rounded);
}

/** Format a plain number with Indian digit grouping. */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-IN").format(Math.round(value));
}

export function formatPct(value: number, decimals = 0): string {
  return `${value.toFixed(decimals)}%`;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Deterministic pick from a list using a numeric seed (stable across renders). */
export function seededPick<T>(items: readonly T[], seed: number): T {
  if (items.length === 0) throw new Error("seededPick: empty list");
  const idx = Math.abs(Math.floor(seed)) % items.length;
  return items[idx]!;
}

/** Cheap deterministic hash for building share-card seeds. */
export function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function pluralize(n: number, singular: string, plural?: string): string {
  return n === 1 ? singular : (plural ?? `${singular}s`);
}
