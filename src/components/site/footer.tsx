import Link from "next/link";
import { CITIES } from "@/lib/data/cities";
import { LogoMark, Wordmark } from "@/components/site/logo";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-white/5">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2.5">
              <LogoMark size={30} />
              <Wordmark className="text-[15px]" />
            </div>
            <p className="mt-3 max-w-xs text-sm text-muted-foreground">
              A cost-of-living tool for anyone moving within India. Real numbers for 11 of the
              country&apos;s biggest cities.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold">Product</h4>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li><Link href="/simulate" className="hover:text-foreground">Simulator</Link></li>
              <li><Link href="/compare" className="hover:text-foreground">Compare offers</Link></li>
              <li><Link href="/compare?mode=city" className="hover:text-foreground">Compare cities</Link></li>
              <li><Link href="/cities" className="hover:text-foreground">Cost of living guides</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold">Top cities</h4>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-muted-foreground">
              {CITIES.slice(0, 8).map((c) => (
                <li key={c.id}>
                  <Link href={`/cities/${c.id}`} className="hover:text-foreground">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold">About</h4>
            <p className="mt-3 text-sm text-muted-foreground">
              The figures are estimates based on 2026 prices for each city. They give you a rough idea,
              not financial advice, so treat them as a starting point.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/5 pt-6 text-xs text-muted-foreground sm:flex-row">
          <span>© {new Date().getFullYear()} RelocateWise</span>
          <span>Plan the move before you make it.</span>
        </div>
      </div>
    </footer>
  );
}
