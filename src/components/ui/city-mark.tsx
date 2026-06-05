import { cn, hashString } from "@/lib/utils";

/** Two-letter monogram from a city name ("New York" → "NY", "Tokyo" → "TO"). */
function initials(name: string): string {
  const words = name.replace(/[^A-Za-z ]/g, "").trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) return (words[0]![0]! + words[1]![0]!).toUpperCase();
  return (name.slice(0, 2) || "··").toUpperCase();
}

interface CityMarkProps {
  id: string;
  name: string;
  size?: number;
  className?: string;
}

/**
 * A deterministic, emoji-free city avatar: a gradient-tinted rounded tile with
 * the city's monogram. Each city gets a stable hue from its id — a small,
 * intentional identity system rather than a stock emoji.
 */
export function CityMark({ id, name, size = 40, className }: CityMarkProps) {
  const hue = hashString(id) % 360;
  const hue2 = (hue + 42) % 360;
  return (
    <span
      aria-hidden
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center rounded-[30%] font-mono font-semibold leading-none text-white ring-1 ring-inset ring-white/20",
        className,
      )}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.38,
        letterSpacing: "-0.02em",
        backgroundImage: `linear-gradient(140deg, hsl(${hue} 68% 50%), hsl(${hue2} 72% 34%))`,
        boxShadow: `0 6px 20px -10px hsl(${hue} 65% 45% / 0.7), inset 0 1px 0 0 rgba(255,255,255,0.18)`,
      }}
    >
      {initials(name)}
    </span>
  );
}
