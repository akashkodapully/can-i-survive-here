import { cn } from "@/lib/utils";

/**
 * Custom RelocateWise mark — a "relocate" arrow (move up-and-to-the-right)
 * inside a gradient tile. Deliberately not a stock icon/emoji.
 */
export function LogoMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <span
      className={cn(
        "relative inline-flex items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-violet-500",
        className,
      )}
      style={{
        width: size,
        height: size,
        boxShadow: "0 8px 24px -10px rgba(124,58,237,0.7), inset 0 1px 0 0 rgba(255,255,255,0.25)",
      }}
      aria-hidden
    >
      <svg
        width={size * 0.58}
        height={size * 0.58}
        viewBox="0 0 24 24"
        fill="none"
        stroke="#070b14"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M6 18 L18 6" />
        <path d="M9 6 H18 V15" />
      </svg>
    </span>
  );
}

/** RelocateWise wordmark with the brand gradient on "Wise". */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("font-semibold tracking-tight", className)}>
      Relocate<span className="text-gradient-brand">Wise</span>
    </span>
  );
}
