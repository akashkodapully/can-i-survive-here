import type { ExpenseCategory } from "@/lib/types";

export const CATEGORY_META: Record<ExpenseCategory, { label: string; color: string; emoji: string }> = {
  housing: { label: "Housing", color: "#8b5cf6", emoji: "🏠" },
  transport: { label: "Transport", color: "#38bdf8", emoji: "🚇" },
  food: { label: "Food", color: "#f59e0b", emoji: "🍽️" },
  lifestyle: { label: "Lifestyle", color: "#ec4899", emoji: "✨" },
  family: { label: "Family", color: "#2dd4bf", emoji: "👨‍👩‍👧" },
  debt: { label: "Debt", color: "#ef4444", emoji: "💳" },
  essentials: { label: "Essentials", color: "#94a3b8", emoji: "⚡" },
};

export const CHART_GRID = "rgba(255,255,255,0.06)";
export const CHART_AXIS = "rgba(255,255,255,0.4)";
