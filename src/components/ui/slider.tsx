"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface SliderProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  className?: string;
  id?: string;
}

export function Slider({ value, onChange, min = 0, max = 100, step = 1, className, id }: SliderProps) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <input
      id={id}
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className={cn(
        "h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/[0.08] outline-none transition-all",
        "[&::-webkit-slider-thumb]:size-[18px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[3px] [&::-webkit-slider-thumb]:border-[#081120] [&::-webkit-slider-thumb]:bg-[#52E5FF] [&::-webkit-slider-thumb]:shadow-[0_0_0_4px_rgba(82,229,255,0.18),0_2px_8px_-2px_rgba(82,229,255,0.5)] [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:duration-150 [&::-webkit-slider-thumb]:hover:scale-110 [&::-webkit-slider-thumb]:active:scale-95",
        "[&::-moz-range-thumb]:size-[18px] [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[3px] [&::-moz-range-thumb]:border-[#081120] [&::-moz-range-thumb]:bg-[#52E5FF]",
        className,
      )}
      style={{
        background: `linear-gradient(to right, #52E5FF 0%, #7BCBFF ${pct}%, rgba(255,255,255,0.08) ${pct}%, rgba(255,255,255,0.08) 100%)`,
      }}
    />
  );
}
