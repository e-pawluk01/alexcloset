-- For a project set up with the first schema.sql: run once in SQL Editor.

alter table pieces add column if not exists drawing text;

create table if not exists outfits (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  eq jsonb not null,
  scene int not null default 0
);
alter table outfits enable row level security;
