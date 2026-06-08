/**
 * A subtle animated city skyline used behind the hero. Pure SVG plus CSS
 * (window lights softly twinkle via staggered `animate-pulse`) — no per-frame
 * JavaScript, and deterministic so the server and client render identically.
 */

interface Building {
  x: number;
  w: number;
  h: number;
  antenna: boolean;
}
interface Light {
  x: number;
  y: number;
  warm: boolean;
  delay: number;
}

const VB_W = 1440;
const VB_H = 320;

function buildSkyline(): { buildings: Building[]; lights: Light[] } {
  // Tiny deterministic PRNG (fixed seed → identical on server and client).
  let seed = 8675309;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };

  const buildings: Building[] = [];
  let x = -30;
  while (x < VB_W + 30) {
    const w = 46 + Math.floor(rnd() * 78);
    const h = 80 + Math.floor(rnd() * 190);
    buildings.push({ x, w, h, antenna: rnd() > 0.72 });
    x += w + 4 + Math.floor(rnd() * 16);
  }

  const lights: Light[] = [];
  for (const b of buildings) {
    const cols = Math.max(1, Math.floor(b.w / 18));
    const rows = Math.max(2, Math.floor(b.h / 26));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (rnd() > 0.86 && lights.length < 90) {
          lights.push({
            x: b.x + 7 + c * ((b.w - 14) / cols),
            y: VB_H - b.h + 12 + r * 26,
            warm: rnd() > 0.55,
            delay: Math.round(rnd() * 6000),
          });
        }
      }
    }
  }
  return { buildings, lights };
}

const { buildings, lights } = buildSkyline();

export function CitySkyline({ className, accent = "#52E5FF" }: { className?: string; accent?: string }) {
  return (
    <div className={className} aria-hidden>
      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        preserveAspectRatio="xMidYMax slice"
        className="h-full w-full"
      >
        <defs>
          <linearGradient id="bld" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#11161d" />
            <stop offset="100%" stopColor="#080a0e" />
          </linearGradient>
        </defs>
        {buildings.map((b, i) => (
          <g key={i}>
            <rect x={b.x} y={VB_H - b.h} width={b.w} height={b.h} fill="url(#bld)" />
            <rect x={b.x} y={VB_H - b.h} width={b.w} height={1.5} fill={accent} opacity={0.2} />
            {b.antenna && (
              <rect x={b.x + b.w / 2 - 1} y={VB_H - b.h - 16} width={2} height={16} fill="#11161d" />
            )}
          </g>
        ))}
        {lights.map((l, i) => (
          <rect
            key={i}
            x={l.x}
            y={l.y}
            width={3}
            height={4}
            rx={0.5}
            className="animate-pulse"
            style={{ animationDelay: `${l.delay}ms`, animationDuration: "4.5s" }}
            fill={l.warm ? "#F5B544" : accent}
            fillOpacity={l.warm ? 0.45 : 0.55}
          />
        ))}
      </svg>
    </div>
  );
}
