-- ===========================================================================
--  Can I Survive Here? — Supabase schema
--  The app runs fully client-side; this schema powers optional persistence:
--  saved simulations, shareable permalinks, and aggregate (anonymous) trends.
-- ===========================================================================

create extension if not exists "pgcrypto";

-- --------------------------------------------------------------------------
-- simulations: a saved/shared run of the simulator
-- --------------------------------------------------------------------------
create table if not exists public.simulations (
  id            uuid primary key default gen_random_uuid(),
  slug          text unique not null default encode(gen_random_bytes(6), 'hex'),
  created_at    timestamptz not null default now(),

  -- denormalised headline metrics for fast share-card + listing rendering
  city_id       text not null,
  locality_id   text not null,
  monthly_in_hand integer not null,
  lifestyle_score smallint not null check (lifestyle_score between 0 and 100),
  savings_rate    numeric(5,2) not null,
  reality_headline text,

  -- full validated input + result payloads (Zod-validated client side)
  input         jsonb not null,
  result        jsonb,

  -- optional ownership; null = anonymous public share
  user_id       uuid references auth.users (id) on delete set null,
  is_public     boolean not null default true,
  view_count    integer not null default 0
);

create index if not exists simulations_city_idx on public.simulations (city_id);
create index if not exists simulations_score_idx on public.simulations (lifestyle_score);
create index if not exists simulations_created_idx on public.simulations (created_at desc);

-- --------------------------------------------------------------------------
-- city_stats: editable cost-index overrides + aggregate analytics
-- (lets you tune city datasets without a redeploy)
-- --------------------------------------------------------------------------
create table if not exists public.city_stats (
  city_id        text primary key,
  cost_index     numeric(6,2) not null,
  rent_1bhk_base integer not null,
  updated_at     timestamptz not null default now()
);

-- --------------------------------------------------------------------------
-- Row Level Security
-- --------------------------------------------------------------------------
alter table public.simulations enable row level security;
alter table public.city_stats enable row level security;

-- Anyone can read public shares.
create policy "public shares are readable"
  on public.simulations for select
  using (is_public = true or auth.uid() = user_id);

-- Anyone (incl. anon) can create a share.
create policy "anyone can create a share"
  on public.simulations for insert
  with check (true);

-- Only owners can update/delete their own.
create policy "owners manage their simulations"
  on public.simulations for update using (auth.uid() = user_id);
create policy "owners delete their simulations"
  on public.simulations for delete using (auth.uid() = user_id);

create policy "city stats are public read"
  on public.city_stats for select using (true);

-- --------------------------------------------------------------------------
-- view-count increment (atomic) via RPC
-- --------------------------------------------------------------------------
create or replace function public.increment_view(sim_slug text)
returns void language sql as $$
  update public.simulations set view_count = view_count + 1 where slug = sim_slug;
$$;
