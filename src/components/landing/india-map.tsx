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
// Official India boundary (Survey-of-India-aligned, from DataMeet's
// india-composite), simplified to ~190 points. [lat, lon], full sovereign
// territory — J&K and Ladakh in the north, Arunachal in the north-east.
const OUTLINE: [number, number][] = [
  [35.49, 77.52], [35.99, 79.34], [35.42, 80.05], [35.48, 80.41], [34.71, 80.07], [34.45, 79.51],
  [34.00, 79.40], [33.97, 78.89], [33.64, 79.09], [33.38, 78.94], [33.19, 79.41], [32.68, 79.55],
  [32.34, 78.97], [32.70, 78.74], [32.53, 78.40], [31.99, 78.78], [31.31, 78.78], [31.45, 79.10],
  [31.02, 79.43], [30.25, 81.03], [29.75, 80.37], [28.82, 80.08], [27.86, 81.88], [27.72, 82.71],
  [27.50, 82.74], [27.33, 83.32], [27.52, 84.15], [26.76, 85.21], [26.87, 85.63], [26.57, 85.85],
  [26.36, 88.01], [27.92, 88.12], [28.12, 88.64], [27.86, 88.89], [27.14, 88.75], [26.81, 89.13],
  [26.85, 92.06], [27.29, 92.12], [27.48, 91.65], [27.76, 91.64], [27.79, 92.46], [28.15, 92.68],
  [29.30, 94.63], [29.07, 95.26], [29.38, 96.05], [28.73, 96.63], [28.51, 96.41], [28.61, 96.71],
  [28.01, 97.40], [27.61, 96.89], [27.09, 97.14], [27.37, 96.70], [27.28, 96.23], [26.62, 95.15],
  [26.07, 95.19], [25.40, 94.63], [24.94, 94.71], [23.85, 94.16], [24.08, 93.33], [23.13, 93.39],
  [23.04, 93.13], [22.26, 93.20], [21.94, 92.91], [22.16, 92.70], [21.98, 92.60], [23.72, 92.28],
  [23.73, 91.96], [22.94, 91.62], [23.61, 91.16], [24.11, 91.37], [24.14, 91.90], [24.42, 92.16],
  [25.03, 92.43], [25.29, 89.84], [25.95, 89.89], [26.24, 89.68], [25.97, 89.58], [26.01, 89.36],
  [26.40, 89.09], [26.26, 88.67], [26.63, 88.40], [26.36, 88.52], [25.82, 88.11], [25.26, 89.01],
  [25.21, 88.44], [24.67, 88.01], [24.28, 88.74], [23.65, 88.56], [23.50, 88.80], [23.26, 88.72],
  [23.22, 89.00], [23.01, 88.84], [21.64, 89.10], [21.68, 88.72], [22.08, 88.64], [21.56, 88.25],
  [22.15, 88.21], [22.22, 88.02], [22.10, 88.19], [21.70, 87.80], [21.34, 86.91], [20.78, 86.87],
  [20.72, 87.07], [19.95, 86.37], [19.39, 85.04], [18.31, 84.13], [17.04, 82.31], [16.56, 82.30],
  [16.29, 81.27], [15.71, 80.94], [15.89, 80.68], [15.67, 80.26], [15.07, 80.05], [13.28, 80.35],
  [11.67, 79.76], [10.31, 79.88], [10.26, 79.29], [9.49, 78.90], [9.28, 79.19], [9.02, 78.27],
  [8.37, 78.07], [8.07, 77.55], [8.90, 76.55], [11.12, 75.87], [12.00, 75.20], [14.24, 74.52],
  [16.05, 73.46], [18.69, 72.86], [19.02, 73.07], [19.19, 72.99], [18.89, 72.81], [19.52, 72.89],
  [19.83, 72.66], [20.76, 72.93], [21.30, 72.60], [21.68, 72.93], [21.66, 72.54], [21.97, 72.75],
  [21.98, 72.51], [22.26, 72.91], [22.31, 72.33], [21.20, 72.11], [20.69, 70.82], [21.05, 70.16],
  [22.31, 68.94], [22.54, 70.17], [22.97, 70.45], [22.74, 69.71], [22.84, 69.20], [23.51, 68.43],
  [23.88, 68.81], [23.62, 68.17], [23.97, 68.36], [23.97, 68.75], [24.31, 68.81], [24.17, 70.03],
  [24.40, 71.12], [25.70, 70.66], [25.94, 70.10], [26.55, 70.17], [26.74, 69.51], [27.18, 69.59],
  [28.01, 70.37], [27.71, 70.87], [27.96, 71.90], [28.77, 72.39], [29.03, 72.95], [29.95, 73.40],
  [30.20, 73.97], [30.49, 73.93], [31.07, 74.70], [31.13, 74.51], [31.89, 74.61], [32.23, 75.37],
  [32.49, 74.68], [32.84, 74.71], [33.09, 73.63], [34.38, 73.40], [35.12, 74.13], [35.22, 73.75],
  [35.52, 73.79], [35.53, 73.41], [35.86, 73.18], [35.85, 72.57], [36.23, 72.55], [36.70, 73.06],
  [36.72, 73.85], [36.92, 73.67], [37.03, 75.15], [35.49, 77.52],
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

/* Per-city label placement to avoid overlaps in the dense west/south. */
type Anchor = "start" | "middle" | "end";
const LABEL_OFFSET: Record<string, { dx: number; dy: number; anchor: Anchor }> = {
  delhi: { dx: 0, dy: -10, anchor: "middle" },
  jaipur: { dx: -8, dy: 0, anchor: "end" },
  ahmedabad: { dx: -9, dy: -1, anchor: "end" },
  surat: { dx: -9, dy: 3, anchor: "end" },
  mumbai: { dx: -9, dy: 0, anchor: "end" },
  pune: { dx: 9, dy: 5, anchor: "start" },
  hyderabad: { dx: 10, dy: 3, anchor: "start" },
  bengaluru: { dx: -8, dy: 6, anchor: "end" },
  chennai: { dx: 9, dy: 6, anchor: "start" },
  kochi: { dx: 0, dy: 14, anchor: "middle" },
  kolkata: { dx: 9, dy: 0, anchor: "start" },
};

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
            {(() => {
              const o = LABEL_OFFSET[c.id] ?? { dx: 0, dy: -9, anchor: "middle" as Anchor };
              return (
                <text
                  x={o.dx}
                  y={selected ? o.dy - 6 : o.dy}
                  textAnchor={o.anchor}
                  className="pointer-events-none select-none"
                  fontSize={selected ? 13 : 9.5}
                  fontWeight={selected ? 700 : 500}
                  fill={selected ? "#F5F9FF" : "rgba(245,249,255,0.6)"}
                  paintOrder="stroke"
                  stroke="#0b1626"
                  strokeWidth={selected ? 3 : 2}
                  strokeLinejoin="round"
                >
                  {c.name}
                </text>
              );
            })()}
          </g>
        );
      })}
    </svg>
  );
}
