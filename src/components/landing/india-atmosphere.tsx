/**
 * Cinematic background: India's major cities placed by real geography, linked by
 * animated route lines with travelling "metro" dots, plus a few drifting light
 * particles. Pure SVG + CSS/SMIL — no per-frame JS, deterministic, low opacity.
 */

interface Node {
  id: string;
  x: number;
  y: number;
}

// Positions derived from lat/long, mapped into a 1000×1000 field.
const NODES: Node[] = [
  { id: "delhi", x: 390, y: 61 },
  { id: "jaipur", x: 324, y: 135 },
  { id: "ahmedabad", x: 171, y: 304 },
  { id: "surat", x: 181, y: 383 },
  { id: "mumbai", x: 181, y: 478 },
  { id: "pune", x: 231, y: 500 },
  { id: "hyderabad", x: 452, y: 548 },
  { id: "kolkata", x: 924, y: 322 },
  { id: "bengaluru", x: 410, y: 740 },
  { id: "chennai", x: 538, y: 735 },
  { id: "kochi", x: 348, y: 874 },
];

const N = Object.fromEntries(NODES.map((n) => [n.id, n]));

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
  ["delhi", "kolkata"],
  ["kolkata", "hyderabad"],
  ["delhi", "mumbai"],
  ["jaipur", "hyderabad"],
];

// A few routes carry a travelling dot (the "metro" motion).
const TRAVELLERS = [0, 4, 6, 9, 11];

const particles = Array.from({ length: 14 }, (_, i) => {
  let s = (i + 1) * 2654435761;
  const r = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  return { x: 40 + r() * 920, y: 40 + r() * 920, delay: r() * 8, dur: 6 + r() * 6 };
});

export function IndiaAtmosphere({ className }: { className?: string }) {
  return (
    <div className={className} aria-hidden>
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet" className="h-full w-full">
        <defs>
          {ROUTES.map(([a, b], i) => (
            <path key={i} id={`rt${i}`} d={`M ${N[a]!.x} ${N[a]!.y} L ${N[b]!.x} ${N[b]!.y}`} />
          ))}
          <radialGradient id="node-glow">
            <stop offset="0%" stopColor="#52E5FF" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#52E5FF" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Route lines */}
        {ROUTES.map((_, i) => (
          <use
            key={i}
            href={`#rt${i}`}
            stroke="#52E5FF"
            strokeOpacity={0.12}
            strokeWidth={1.2}
            fill="none"
            strokeDasharray="3 7"
            style={{ animation: `rw-dash ${7 + (i % 4)}s linear infinite` }}
          />
        ))}

        {/* Travelling dots along select routes */}
        {TRAVELLERS.map((ri, k) => (
          <circle key={k} r={2.6} fill="#9DEEFF">
            <animateMotion dur={`${5 + k}s`} repeatCount="indefinite" rotate="auto">
              <mpath href={`#rt${ri}`} />
            </animateMotion>
          </circle>
        ))}

        {/* City nodes */}
        {NODES.map((n, i) => (
          <g key={n.id}>
            <circle cx={n.x} cy={n.y} r={16} fill="url(#node-glow)" opacity={0.6} />
            <circle
              cx={n.x}
              cy={n.y}
              r={4}
              fill="#7BCBFF"
              style={{ animation: `rw-pulse-node ${3.5 + (i % 3)}s ease-in-out infinite`, transformBox: "fill-box", transformOrigin: "center" }}
            />
          </g>
        ))}

        {/* Drifting light particles */}
        {particles.map((p, i) => (
          <circle
            key={`p${i}`}
            cx={p.x}
            cy={p.y}
            r={1.4}
            fill="#9DEEFF"
            style={{ animation: `rw-drift ${p.dur}s ease-in-out ${p.delay}s infinite` }}
          />
        ))}
      </svg>
    </div>
  );
}
