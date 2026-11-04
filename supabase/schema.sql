-- Run once in Supabase → SQL Editor.

-- Her pieces. layers maps each game layer to its 96 × 144 PNG as a data URL
-- (about a kilobyte each), e.g. {"dress": "data:image/png;base64,..."} or
-- {"top": "...", "sleeves": "..."}.
create table if not exists pieces (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  slot text not null check (slot in ('dress', 'top', 'legs', 'shoes', 'head', 'bag')),
  layers jsonb not null,
  -- Gemini's original drawing (PNG data URL, half size), so a piece can be
  -- re-fitted later without paying for a new conversion.
  drawing text
);

-- Every Gemini conversion and what it cost, kept or not. Used for the
-- monthly spending cap.
create table if not exists conversions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  slot text not null,
  cost numeric(10, 4) not null
);

-- Saved outfits. eq maps each wardrobe slot to the piece worn and its
-- colourway, e.g. {"dress": {"id": "...", "way": "photo"}, "hair": {...}}.
create table if not exists outfits (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  eq jsonb not null,
  scene int not null default 0
);

-- No policies on purpose: only the site's server (service role key) can read
-- or write these.
alter table pieces enable row level security;
alter table conversions enable row level security;
alter table outfits enable row level security;
