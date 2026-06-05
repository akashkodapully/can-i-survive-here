# RelocateWise

A cost-of-living and salary tool for people thinking about moving. You tell it
your pay, the city, where you'd live and how you spend. It estimates where your
money would go each month, how much you'd have left, and what that means for
goals like an emergency fund or a house.

It covers 56 cities in 24 countries, and shows everything in the local currency.

## What it does

- **A monthly breakdown.** Rent, food, transport, lifestyle, family support and
  debt, based on each city's own prices.
- **A score out of 100.** A single number that weighs how much you can save, your
  rent, any debt, how comfortable you'd be, and whether you could handle a
  surprise bill.
- **A short written read.** A plain-English summary of how your setup looks.
- **A 10-year projection.** A rough estimate of how your savings and net worth
  could grow, allowing for pay rises and inflation.
- **Comparisons.** Put two job offers side by side, or check the same salary
  across several cities.
- **Goal timelines.** Pick what you're saving for and see when it becomes
  affordable.
- **City pages.** A short cost-of-living guide for each city, generated at build
  time.

## Tech stack

- Next.js 15 (App Router) and React 19, with TypeScript in strict mode
- TailwindCSS 3 for styling
- Framer Motion for animation
- Recharts for the charts
- Zustand (with persistence) for the wizard state
- Zod for validating input
- Supabase (optional) for saving and sharing results
- html-to-image for exporting the share card

## Getting started

Needs Node 18.18 or newer (built and tested on Node 24).

```bash
npm install
npm run dev          # http://localhost:3000
```

Other scripts:

```bash
npm run build        # production build (runs the type check and generates pages)
npm run start        # serve the production build
npm run typecheck    # tsc --noEmit
npm run engine:check # run the engine against a few benchmark scenarios
```

### Supabase (optional)

The tool runs entirely in the browser and works with no backend. If you want to
save results and share links, copy `.env.example` to `.env.local`, add your
Supabase URL and anon key, and run `supabase/schema.sql` in your project.

## How it's organised

```
src/
  app/                  App Router pages
    page.tsx            Landing page
    simulate/           The step-by-step wizard
    results/            Results dashboard
    compare/            Offer and city comparison
    explore/            Searchable list of cities
    cities/             City guides (index and per-city)
  components/
    ui/                 Buttons, cards, the score gauge, the city monogram, etc.
    site/               Navbar, footer, logo
    landing/            Hero and the live teaser
    wizard/             The wizard steps
    results/            Metric cards, expense bars, insights, share card
    charts/             Recharts wrappers
  lib/
    types.ts            Zod schema and the shared types
    currency.ts         Currencies and conversion
    store.ts            Wizard state
    data/               Cities, cost coefficients and option labels
    engine/             The calculation code (no React, no side effects)
    supabase/           Optional client
```

The calculation code lives in `src/lib/engine`. It has no React and no side
effects, so it runs the same way on the server (for the city pages), in the
browser, and in `npm run engine:check`.

Everything is calculated in a base unit (the rupee) so the figures stay
consistent across cities, then converted to each city's currency only when shown
on screen. Each city has its own cost indexes for rent, food, transport and the
rest, normalised so that Bangalore sits at 100.

## Benchmarks

`npm run engine:check` runs a few set scenarios. A sample of the output:

| Scenario | Score |
| --- | --- |
| Mumbai, ₹25k, solo 1BHK, eating out daily, cabs | 14 (Financial Emergency) |
| Bangalore, ₹40k, shared flat, careful spending | 80 (Comfortable) |
| San Francisco, $8k, 1BHK | 83 (Thriving) |

The figures are estimates, not financial advice.

## Notes for extending it

- City data is plain TypeScript. The `city_stats` table and a Supabase function
  let you adjust cost indexes without redeploying.
- Because the engine is separate from the UI, it can move behind an API or into
  an edge function without changes.
- The `simulations` table stores the headline numbers so share images and any
  aggregate stats can be generated quickly.
