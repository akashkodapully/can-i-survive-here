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

/* Rough India silhouette (lat, long), low-opacity backdrop. */
const OUTLINE: [number, number][] = [
  [34, 74], [32.5, 78.5], [28, 80], [27.5, 88.5], [22, 89.5], [21, 87],
  [19.5, 85], [16, 82], [13.5, 80.5], [9, 77.6], [8, 77], [11, 75.2],
  [15, 74], [19, 72.7], [21.5, 72], [22.8, 69], [23.6, 68.3], [25.5, 71],
  [28, 70.8], [30.5, 74], [32.5, 74.5], [34, 74],
];

const VB_W = 460;
const VB_H = 540;
const LAT = [6.5, 36] as const;
const LON = [67.5, 90] as const;

function project([lat, lon]: [number, number]): [number, number] {
  const x = ((lon - LON[0]) / (LON[1] - LON[0])) * (VB_W - 60) + 30;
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
    <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className={className} role="img" aria-label="Map of major Indian cities">
      {/* graticule */}
      <g stroke="rgba(255,255,255,0.04)" strokeWidth={1}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <line key={`v${i}`} x1={30 + (i * (VB_W - 60)) / 5} y1={20} x2={30 + (i * (VB_W - 60)) / 5} y2={VB_H - 20} />
        ))}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <line key={`h${i}`} x1={20} y1={30 + (i * (VB_H - 60)) / 6} x2={VB_W - 20} y2={30 + (i * (VB_H - 60)) / 6} />
        ))}
      </g>

      {/* India outline */}
      <path d={outlinePath} fill="rgba(123,203,255,0.025)" stroke="rgba(123,203,255,0.14)" strokeWidth={1} strokeDasharray="2 4" />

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
