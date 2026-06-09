"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { CITIES, estimateRent } from "@/lib/data/cities";
import { cityIdentity } from "@/lib/data/city-identity";
import { simulate } from "@/lib/engine/simulate";
import { DEFAULT_INPUT } from "@/lib/store";

/* Approximate geographic coordinates (lat, long) for projection. */
const COORDS: Record<string, [number, number]> = {
  delhi: [28.61, 77.21],
  jaipur: [26.91, 75.79],
  ahmedabad: [23.03, 72.58],
  surat: [21.17, 72.83],
  mumbai: [19.08, 72.88],
  pune: [18.52, 73.86],
  hyderabad: [17.39, 78.49],
  bengaluru: [12.97, 77.59],
  chennai: [13.08, 80.27],
  kochi: [9.93, 76.27],
  kolkata: [22.57, 88.36],
};

/* A spanning network of plausible relocation routes. */
const ROUTES: [string, string][] = [
  ["delhi", "jaipur"],
  ["jaipur", "ahmedabad"],
  ["ahmedabad", "surat"],
  ["surat", "mumbai"],
  ["mumbai", "pune"],
  ["pune", "hyderabad"],
  ["hyderabad", "bengaluru"],
  ["bengaluru", "chennai"],
  ["bengaluru", "kochi"],
  ["chennai", "hyderabad"],
  ["delhi", "kolkata"],
  ["kolkata", "hyderabad"],
  ["mumbai", "hyderabad"],
];

/**
 * India outline (lat, long), traced clockwise from the northwest. It includes
 * the full sovereign territory — all of Jammu & Kashmir and Ladakh in the north
 * and Arunachal Pradesh in the northeast — drawn as one continuous, solid
 * border (never dotted/"disputed"), per the official depiction of India.
 */
const OUTLINE: [number, number][] = [
  // North-west and the J&K / Ladakh salient (full northern extent)
  [32.3, 74.2], [33.6, 74.0], [34.6, 73.9], [35.5, 74.3], [36.9, 74.6],
  [36.5, 76.2], [35.5, 77.8], [35.4, 78.9], [35.3, 79.9], [34.2, 78.8],
  // Himalayan border (Himachal, Uttarakhand) and along Nepal
  [32.6, 79.3], [31.3, 79.0], [30.4, 80.9], [28.8, 80.4], [28.0, 84.0],
  [26.9, 88.1], [27.1, 88.3], [27.3, 88.9],
  // South of Bhutan and into Arunachal Pradesh (full north-east extent)
  [27.0, 92.0], [27.7, 92.4], [28.5, 94.0], [29.3, 95.4], [28.7, 96.9],
  [28.1, 97.4], [27.1, 97.1], [25.6, 95.6], [24.2, 94.4], [23.7, 93.3],
  [22.2, 93.2],
  // Around Bangladesh (Tripura, Meghalaya, West Bengal) — the eastern indent
  [23.1, 91.4], [24.2, 91.9], [25.2, 90.1], [26.0, 89.9], [25.1, 88.5],
  [23.9, 88.7], [22.6, 88.1], [21.6, 88.0],
  // East coast going south to Kanyakumari
  [20.3, 86.9], [17.7, 83.3], [15.9, 80.5], [13.1, 80.3], [11.0, 79.9],
  [9.3, 79.2], [8.1, 77.5],
  // West coast going north
  [8.9, 76.6], [11.9, 75.2], [15.0, 74.0], [17.0, 73.3], [19.0, 72.7],
  [21.0, 72.6], [20.9, 70.4], [22.3, 69.0], [23.0, 68.2], [24.3, 68.8],
  [25.2, 70.6], [27.7, 71.0], [29.5, 73.9], [31.0, 74.6], [32.3, 74.2],
];

const VB_W = 480;
const VB_H = 520;
const LAT = [7, 37.5] as const;
const LON = [67, 98] as const;

/** Equirectangular projection, with longitude compressed by cos(mean lat) so
 *  the country isn't stretched horizontally. */
const LON_SCALE = Math.cos((22 * Math.PI) / 180);

function project([lat, lon]: [number, number]): [number, number] {
  const lonSpan = (LON[1] - LON[0]) * LON_SCALE;
  const x = (((lon - LON[0]) * LON_SCALE) / lonSpan) * (VB_W - 80) + 40;
  const y = ((LAT[1] - lat) / (LAT[1] - LAT[0])) * (VB_H - 60) + 30;
  return [x, y];
}

function heatColor(score: number): string {
  if (score >= 68) return "#52E5FF";
  if (score >= 52) return "#7BCBFF";
  if (score >= 38) return "#F5B544";
  return "#FF6B6B";
}

interface Props {
  selectedId: string;
  onSelect: (id: string) => void;
  className?: string;
}

export function IndiaMap({ selectedId, onSelect, className }: Props) {
  const scores = useMemo(() => {
    const m: Record<string, number> = {};
    for (const c of CITIES) {
      const res = simulate({
        ...DEFAULT_INPUT,
        cityId: c.id,
        monthlyInHand: c.avgNetSalary,
        housing: "1bhk",
        rent: estimateRent(c.id, "1bhk"),
      });
      m[c.id] = res.lifestyle.score;
    }
    return m;
  }, []);

  const outlinePath = useMemo(
    () => OUTLINE.map((p, i) => `${i === 0 ? "M" : "L"}${project(p).map((n) => n.toFixed(1)).join(" ")}`).join(" ") + " Z",
    [],
  );

  return (
    <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className={className} role="img" aria-label="Map of India showing major cities">
      <defs>
        <clipPath id="india-clip">
          <path d={outlinePath} />
        </clipPath>
      </defs>

      {/* India landmass fill + grid texture clipped to the country */}
      <path d={outlinePath} fill="rgba(123,203,255,0.05)" />
      <g clipPath="url(#india-clip)" stroke="rgba(123,203,255,0.06)" strokeWidth={1}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <line key={`v${i}`} x1={30 + (i * (VB_W - 60)) / 7} y1={10} x2={30 + (i * (VB_W - 60)) / 7} y2={VB_H - 10} />
        ))}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <line key={`h${i}`} x1={10} y1={20 + (i * (VB_H - 40)) / 7} x2={VB_W - 10} y2={20 + (i * (VB_H - 40)) / 7} />
        ))}
      </g>

      {/* India outline — solid, continuous border across the full territory */}
      <path
        d={outlinePath}
        fill="none"
        stroke="rgba(123,203,255,0.14)"
        strokeWidth={5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d={outlinePath}
        fill="none"
        stroke="rgba(160,220,255,0.78)"
        strokeWidth={1.7}
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {/* routes */}
      <g fill="none">
        {ROUTES.map(([a, b], i) => {
          const pa = project(COORDS[a]!);
          const pb = project(COORDS[b]!);
          const active = a === selectedId || b === selectedId;
          return (
            <g key={i}>
              <line x1={pa[0]} y1={pa[1]} x2={pb[0]} y2={pb[1]} stroke="rgba(123,203,255,0.08)" strokeWidth={1} />
              <line
                x1={pa[0]}
                y1={pa[1]}
                x2={pb[0]}
                y2={pb[1]}
                className="route-flow"
                stroke={active ? "#52E5FF" : "rgba(123,203,255,0.4)"}
                strokeWidth={active ? 1.6 : 1}
              />
            </g>
          );
        })}
      </g>

      {/* city nodes */}
      {CITIES.map((c) => {
        const [x, y] = project(COORDS[c.id]!);
        const selected = c.id === selectedId;
        const color = heatColor(scores[c.id] ?? 50);
        return (
          <g
            key={c.id}
            transform={`translate(${x} ${y})`}
            className="cursor-pointer"
            onClick={() => onSelect(c.id)}
          >
            {selected && (
              <motion.circle
                r={14}
                fill="none"
                stroke={cityIdentity(c.id).accent}
                strokeWidth={1.5}
                initial={{ opacity: 0.6, scale: 0.6 }}
                animate={{ opacity: [0.5, 0.1, 0.5], scale: [0.8, 1.3, 0.8] }}
                transition={{ duration: 2.4, repeat: Infinity }}
              />
            )}
            <circle r={selected ? 6 : 4} fill={color} opacity={selected ? 1 : 0.85} />
            <circle r={selected ? 6 : 4} fill="none" stroke="#081120" strokeWidth={1.5} />
            <text
              x={0}
              y={selected ? -16 : -9}
              textAnchor="middle"
              className="pointer-events-none select-none"
              fontSize={selected ? 13 : 10}
              fontWeight={selected ? 700 : 500}
              fill={selected ? "#F5F9FF" : "rgba(245,249,255,0.55)"}
            >
              {c.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
