# Can I Survive Here? 🧭

> A brutally realistic lifestyle & financial simulator for Indian cities.
> It doesn't just give you numbers — it tells you the story behind them.

Tell it your salary, city, housing and how you like to live. It answers the only
question that actually matters when you take a job in a new city:

> **"What will my life actually look like here?"**

10 cities · 60+ localities · a real cost-model engine · 100+ rule-based insights ·
200+ Reality Check verdicts · 10-year wealth projections · offer & city comparison ·
shareable score cards.

---

## ✨ Highlights

| Feature | What it does |
| --- | --- |
| **Lifestyle Score (0–100)** | Weighs savings power, housing, debt, comfort & resilience into one number, banded Financial Emergency → Thriving. |
| **Reality Check** | One brutally honest verdict ("Ambitious setup. The numbers disagree."). Generative — 200+ possible messages. |
| **Insights engine** | 40+ parameterised rules → "Rent is 50% of your income…", "One surprise could wipe out a month of savings." |
| **10-year projection** | Net worth, investments and emergency-fund timeline with raises + inflation. |
| **Compare offers** | ₹50k Bangalore vs ₹42k Hyderabad → side-by-side + a weighted recommendation. |
| **Compare cities** | Same salary across up to 6 cities → who saves most, who lives best. |
| **Share card** | A beautiful, downloadable PNG score card built for posting. |
| **SEO city pages** | Statically generated cost-of-living guide per city. |

---

## 🧱 Tech stack

- **Next.js 15** (App Router) + **React 19** + strict **TypeScript**
- **TailwindCSS 3** design system (premium dark mode, glassmorphism, gradients)
- **Framer Motion** for animation
- **Recharts** for data viz
- **Zustand** (+ persist) for wizard state
- **Zod** for input validation
- **Supabase** (optional) for saved simulations & shareable permalinks
- **html-to-image** for share-card export

---

## 🚀 Getting started

> Requires **Node 18.18+** (built & verified on Node 24).

```bash
npm install
npm run dev          # http://localhost:3000
```

Other scripts:

```bash
npm run build        # production build (also runs typecheck + SSG)
npm run start        # serve the production build
npm run typecheck    # tsc --noEmit
npm run engine:check # run the engine against benchmark scenarios
```

### Supabase (optional)

The simulator is **100% client-side** — it works with zero backend. To enable
saving simulations and share permalinks, copy `.env.example` → `.env.local`,
add your Supabase URL + anon key, and run `supabase/schema.sql` in your project.

---

## 🗂️ Architecture

```
src/
├── app/                      # App Router pages
│   ├── page.tsx              # Landing (hero + live engine teaser)
│   ├── simulate/             # 7-step onboarding wizard
│   ├── results/              # Full results dashboard
│   ├── compare/              # Offer & city comparison
│   └── cities/               # SEO guides (index + [city] SSG)
│
├── components/
│   ├── ui/                   # Design-system primitives (Button, Card, Gauge…)
│   ├── site/                 # Navbar, Footer
│   ├── landing/              # Hero, LiveTeaser
│   ├── wizard/               # Step components + option grids
│   ├── results/              # Metric cards, burdens, insights, share card
│   └── charts/               # Recharts wrappers (pie, area, compare bars)
│
└── lib/
    ├── types.ts              # Zod schema + domain types (single source of truth)
    ├── store.ts              # Zustand wizard store
    ├── utils.ts              # INR formatting, helpers
    ├── data/                 # City datasets + cost coefficients + option metadata
    │   ├── cities.ts         # 10 cities, 60+ localities, cost indexes
    │   ├── costs.ts          # All cost coefficients the engine consumes
    │   └── options.ts        # UI labels/descriptions for every choice
    ├── engine/               # The brain (pure, testable, framework-free)
    │   ├── expenses.ts       # Per-category monthly expense model
    │   ├── lifestyleScore.ts # 0–100 score with insolvency guardrail
    │   ├── realityCheck.ts   # Generative verdict engine (200+ messages)
    │   ├── insights.ts       # 40+ parameterised insight rules
    │   ├── projections.ts    # 10-year wealth simulation
    │   ├── goals.ts          # Goal affordability timelines
    │   ├── compare.ts        # Weighted A/B recommendation
    │   └── simulate.ts       # Orchestrator → SimulationResult
    └── supabase/             # Optional client
```

### The engine

Everything intelligent lives in `src/lib/engine` and is **pure** — no React, no
side effects — so it runs identically on the server (SSG city pages), in the
browser (live preview), and in tests (`npm run engine:check`).

The cost model is calibrated to a **city cost-index of 100 ≈ Bangalore, 2026**.
Each city scales rent (by its 1BHK base × locality multiplier × sharing) and
all other costs (by its cost index). The result object carries expense lines,
burden percentages, the score, the reality check, insights, projections and goal
timelines — the UI is a pure rendering of that object.

---

## 🔬 Calibration benchmarks

`npm run engine:check` runs canonical scenarios. Representative output:

| Scenario | Score | Verdict |
| --- | --- | --- |
| ₹25k · Mumbai · solo 1BHK · daily Swiggy · cab | **14** Financial Emergency | "Red alert: your outgoings ate your income." |
| ₹40k · Bangalore · shared flat · frugal | **81** Thriving | 25.6% savings rate |
| ₹100k · Hyderabad · shared flat | **96** Thriving | ₹1.7Cr projected net worth in 10y |

> Estimates are directional and **not financial advice** — but a far better
> starting point than a gut feeling.

---

## 📈 Scaling notes

- City data is plain TypeScript today; the `city_stats` table + Supabase RPC
  let you tune cost indexes without a redeploy.
- The engine is decoupled from the UI, so it can move behind an API or into an
  edge function unchanged.
- `simulations` table denormalises headline metrics for fast share-card OG
  images and aggregate "what does India earn vs spend" analytics.
