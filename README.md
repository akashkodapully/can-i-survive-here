# RelocateWise

A cost‑of‑living and relocation simulator for **India's 11 largest cities**. Enter your salary, pick a city, and describe how you live — RelocateWise estimates where your money goes each month, how much you can realistically save, and whether the move is financially sound.

It's built to feel like a decision‑making tool rather than a calculator: every result comes with a plain‑English verdict, a financial‑health breakdown, and a side‑by‑side comparison of how the same lifestyle would play out in every other city.

> **Cities covered:** Mumbai, Delhi, Bengaluru, Hyderabad, Chennai, Kolkata, Pune, Ahmedabad, Surat, Jaipur, Kochi.

## Features

- **Monthly expense breakdown** — rent (your actual rent), utilities, food, transport, lifestyle, family support and debt, using each city's own 2026 price estimates.
- **Affordability & financial‑stress scores** — a 0–100 affordability score plus a complementary stress score, derived from savings rate, housing burden, debt load and emergency‑fund reachability.
- **A clear verdict** — *Comfortable*, *Tight but manageable*, *Financially risky*, or *Not recommended*, with a one‑line explanation and a recommended minimum income for the chosen lifestyle.
- **10‑year projection** — estimated savings, investments and net worth over time, allowing for pay rises and inflation.
- **City comparison** — the same lifestyle re‑priced across all 11 cities, ranked by monthly savings.
- **Offer comparison** — put two job offers (different cities, salaries and housing) side by side and get a recommendation.
- **Interactive India map** — an accurate, official‑boundary map with an affordability heatmap and animated routes; click a city to explore its profile.
- **Goal timelines** — pick what you're saving for (emergency fund, car, house, MBA…) and see when it becomes affordable.
- **Shareable result card** — export a polished PNG summary of your result.
- **Per‑city guides** — statically generated cost‑of‑living pages for each city.

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 15 (App Router), React 19 |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS 3 |
| Animation | Framer Motion |
| Charts | Recharts |
| State | Zustand (persisted) |
| Validation | Zod |
| Image export | html‑to‑image |
| Persistence (optional) | Supabase |

## Getting started

Requires **Node 18.18+** (developed on Node 24).

```bash
git clone https://github.com/akashkodapully/relocatewise.git
cd relocatewise
npm install
npm run dev          # http://localhost:3000
```

### Scripts

```bash
npm run dev          # start the dev server
npm run build        # production build (type‑checks and pre‑renders pages)
npm run start        # serve the production build
npm run typecheck    # tsc --noEmit
npm run lint         # next lint
npm run engine:check # run the calculation engine against benchmark scenarios
```

## Environment setup

The app is **fully client‑side and runs with no backend or environment variables.**

Supabase is optional — it only powers saving and sharing results. To enable it:

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Then run `supabase/schema.sql` in your Supabase project. These are public, RLS‑protected keys; no server‑side secret key is required. **Never commit a real `.env.local`** — only `.env.example` is tracked.

## Project structure

```
src/
  app/                App Router routes
    page.tsx          Landing page (hero, interactive map, city showcase)
    simulate/         Multi-step wizard with a live simulation panel
    results/          Verdict-led results dashboard
    compare/          Offer and city comparison
    explore/          Searchable, sortable city list
    cities/           Per-city guides (index + [city])
  components/
    ui/               Primitives (button, card, gauge, slider, inputs…)
    site/             Navbar, footer, logo
    landing/          Hero, India map, city showcase, skyline
    wizard/           Wizard steps and option grids
    results/          Verdict, metrics, breakdown, comparison, share card
    charts/           Recharts wrappers
  data/
    cities.json       Structured per-city cost dataset (transparent assumptions)
  lib/
    engine/           Calculation logic — pure, framework-free, fully testable
    data/             Typed data loaders and option metadata
    store.ts          Wizard state (Zustand)
    types.ts          Zod schema and shared types
    currency.ts       Currency formatting and conversion
    supabase/         Optional client
```

**The calculation engine (`src/lib/engine`) is deliberately decoupled** — no React, no side effects — so it runs identically on the server (for static city pages), in the browser, and in the benchmark script (`npm run engine:check`). All figures are computed in a single base unit and formatted at the display edge.

City data lives in `src/data/cities.json` with documented assumptions, so prices can be updated without touching application code.

## Deployment

Optimised for **Vercel** (the app is fully static / SSG — no server runtime required):

1. Push to a Git provider and import the repo on Vercel.
2. Framework preset auto‑detects Next.js; no build configuration needed.
3. (Optional) add the two `NEXT_PUBLIC_SUPABASE_*` variables to enable persistence.

It can also be self‑hosted with `npm run build && npm run start`, or exported as a fully static site.

## Disclaimer

All figures are estimates based on 2026 cost models and are intended as a realistic starting point, **not financial advice**.
