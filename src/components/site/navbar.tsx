"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Menu, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const LINKS = [
  { href: "/simulate", label: "Simulator" },
  { href: "/compare", label: "Compare" },
  { href: "/cities", label: "Cities" },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full">
      <div className="mx-auto max-w-6xl px-4 py-3">
        <nav className="glass-strong flex items-center justify-between rounded-2xl px-4 py-2.5">
          <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
            <span className="flex size-8 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-violet-500 text-background">
              <Compass className="size-4" strokeWidth={2.5} />
            </span>
            <span className="hidden sm:inline">Can I Survive Here?</span>
            <span className="sm:hidden">CISH</span>
          </Link>

          <div className="hidden items-center gap-1 md:flex">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                  pathname.startsWith(l.href)
                    ? "bg-white/[0.07] text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {l.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Link href="/simulate" className="hidden sm:block">
              <Button size="sm" variant="gradient">
                Run my numbers
              </Button>
            </Link>
            <button
              className="flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-white/[0.06] md:hidden"
              onClick={() => setOpen((o) => !o)}
              aria-label="Menu"
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </nav>

        {open && (
          <div className="glass mt-2 flex flex-col gap-1 rounded-2xl p-2 md:hidden">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-white/[0.06] hover:text-foreground"
              >
                {l.label}
              </Link>
            ))}
            <Link href="/simulate" onClick={() => setOpen(false)} className="mt-1">
              <Button size="sm" variant="gradient" className="w-full">
                Run my numbers
              </Button>
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
