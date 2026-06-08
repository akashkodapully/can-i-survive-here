"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { SimulationInput } from "@/lib/types";
import { getCity, estimateRent } from "@/lib/data/cities";

export const DEFAULT_INPUT: SimulationInput = {
  monthlyInHand: 60000,
  ctcAnnual: undefined,
  bonusAnnual: 0,
  commissionsMonthly: 0,
  freelanceMonthly: 0,
  expectedRaisePct: 8,
  cityId: "bengaluru",
  housing: "shared_flat",
  flatmates: 1,
  rent: 20000,
  transport: "metro",
  distance: "5to10",
  cooking: "sometimes",
  foodPreference: "non_vegetarian",
  eatingOut: "weekly",
  delivery: "occasionally",
  social: "casual",
  shopping: "average",
  fitness: "budget_gym",
  streaming: ["netflix", "spotify"],
  travel: "quarterly",
  alcohol: "social",
  smoking: "none",
  supportParents: 0,
  sendMoneyHome: 0,
  siblingFees: 0,
  educationLoanEmi: 0,
  personalLoanEmi: 0,
  creditCardOutstanding: 0,
  otherEmis: 0,
  industry: "software",
  goals: ["emergency_fund"],
  age: 25,
};

export const WIZARD_STEPS = [
  { id: "location", title: "Location", subtitle: "City & currency first" },
  { id: "income", title: "Income", subtitle: "What's coming in" },
  { id: "housing", title: "Housing", subtitle: "Where you'll live" },
  { id: "lifestyle", title: "Lifestyle", subtitle: "How you live" },
  { id: "family", title: "Family", subtitle: "Responsibilities" },
  { id: "debt", title: "Debt", subtitle: "What you owe" },
  { id: "goals", title: "Goals", subtitle: "What you're building toward" },
] as const;

export type WizardStepId = (typeof WIZARD_STEPS)[number]["id"];

interface SimState {
  input: SimulationInput;
  step: number;
  hasCompleted: boolean;
  setField: <K extends keyof SimulationInput>(key: K, value: SimulationInput[K]) => void;
  setFields: (patch: Partial<SimulationInput>) => void;
  next: () => void;
  prev: () => void;
  goTo: (step: number) => void;
  complete: () => void;
  reset: () => void;
  loadInput: (input: SimulationInput) => void;
}

export const useSimStore = create<SimState>()(
  persist(
    (set) => ({
      input: DEFAULT_INPUT,
      step: 0,
      hasCompleted: false,
      setField: (key, value) =>
        set((s) => ({ input: { ...s.input, [key]: value } })),
      setFields: (patch) => set((s) => ({ input: { ...s.input, ...patch } })),
      next: () => set((s) => ({ step: Math.min(s.step + 1, WIZARD_STEPS.length) })),
      prev: () => set((s) => ({ step: Math.max(s.step - 1, 0) })),
      goTo: (step) => set({ step }),
      complete: () => set({ hasCompleted: true }),
      reset: () => set({ input: DEFAULT_INPUT, step: 0, hasCompleted: false }),
      loadInput: (input) => set({ input, hasCompleted: true }),
    }),
    {
      name: "cish-sim-v1",
      version: 4,
      // Backfill new fields, reset to a valid city if an old/removed one is stored,
      // and seed `rent` from the city estimate if it's missing (area was removed).
      migrate: (persisted: unknown) => {
        const state = persisted as Partial<SimState> | undefined;
        if (!state?.input) return state as SimState;
        const merged = { ...DEFAULT_INPUT, ...state.input };
        if (!getCity(merged.cityId)) merged.cityId = DEFAULT_INPUT.cityId;
        if (!merged.rent || merged.rent <= 0) {
          merged.rent = estimateRent(merged.cityId, merged.housing, merged.flatmates);
        }
        return { ...state, input: merged } as SimState;
      },
    },
  ),
);
