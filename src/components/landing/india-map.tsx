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
  // North-west: Jammu & Kashmir (Pakistan border) up to the Karakoram
  [32.0, 74.6], [32.8, 74.3], [33.5, 74.1], [34.1, 73.8], [34.8, 74.2],
  [35.4, 75.0], [36.0, 74.8], [36.9, 76.0],
  // Ladakh / Siachen and the Aksai Chin salient (full eastern extent)
  [35.8, 77.8], [35.5, 78.6], [35.2, 79.6], [34.3, 78.9], [33.5, 79.0],
  // Himalayan arc — Himachal, Uttarakhand, tucking under Nepal
  [32.5, 79.3], [31.5, 79.0], [30.7, 80.2], [30.0, 81.0], [28.6, 80.4],
  [27.9, 83.5], [27.3, 86.0], [26.5, 88.0],
  // Sikkim and south of Bhutan into Arunachal Pradesh
  [27.1, 88.2], [27.3, 88.9], [26.8, 89.5], [26.9, 91.5], [27.0, 92.0],
  [27.7, 92.4], [28.3, 93.6], [28.9, 94.7], [29.3, 95.6], [29.0, 96.5],
  [28.5, 97.0], [28.0, 97.4],
  // Myanmar border (Nagaland, Manipur, Mizoram)
  [27.2, 97.0], [26.4, 95.4], [25.4, 95.1], [24.4, 94.2], [23.4, 93.3],
  [22.2, 93.1],
  // Around Bangladesh — Tripura, Meghalaya, West Bengal (eastern indent)
  [23.0, 91.4], [24.0, 91.6], [24.7, 91.9], [25.2, 90.5], [25.9, 89.9],
  [26.2, 89.8], [25.5, 88.5], [24.5, 88.7], [23.5, 88.2], [22.5, 88.0],
  // East coast down to Kanyakumari (southern tip)
  [21.5, 87.5], [20.5, 86.9], [19.0, 84.8], [17.7, 83.3], [16.0, 80.6],
  [14.5, 80.2], [13.1, 80.3], [11.5, 79.8], [10.3, 79.8], [9.3, 79.2],
  [8.4, 78.1], [8.08, 77.55],
  // West coast up through Kerala, Karnataka, Goa, Maharashtra
  [8.5, 76.9], [9.5, 76.5], [11.0, 75.6], [12.8, 74.9], [14.5, 74.2],
  [15.7, 73.7], [17.0, 73.2], [18.5, 72.8], [19.1, 72.7], [20.0, 72.7],
  // Gujarat — Gulf of Khambhat, the Kathiawar peninsula and Kutch
  [21.0, 72.6], [20.9, 71.5], [20.8, 70.4], [21.5, 70.0], [22.3, 69.1],
  [22.6, 69.7], [23.2, 68.8], [23.0, 68.2], [23.8, 68.4], [24.3, 68.8],
  // Rajasthan and Punjab along the Pakistan border, back to the start
  [25.2, 70.6], [26.7, 70.6], [27.8, 71.0], [28.0, 72.3], [29.5, 73.8],
  [30.5, 74.5], [31.5, 74.6], [32.0, 74.6],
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
