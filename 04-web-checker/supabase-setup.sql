-- Esquema de Citeable para Supabase.
-- Corré esto en Supabase → SQL Editor una sola vez.

-- ───────────────────────── Leads (captura de emails) ─────────────────────────
create table if not exists public.leads (
  id          bigint generated always as identity primary key,
  email       text not null unique,
  source      text default 'checker',
  meta        jsonb default '{}'::jsonb,
  created_at  timestamptz default now()
);
create index if not exists leads_created_at_idx on public.leads (created_at desc);

-- ───────────────────────── Projects (marca monitoreada) ──────────────────────
-- Un "project" es una marca + categoría que seguimos en el tiempo.
-- Pre-auth: lo identificamos por (brand, category) normalizados.
create table if not exists public.projects (
  id           bigint generated always as identity primary key,
  brand        text not null,
  category     text not null,
  aliases      jsonb default '[]'::jsonb,
  competitors  jsonb default '[]'::jsonb,
  use_case     text,
  email        text,                       -- dueño (cuando lo tengamos)
  brand_key    text generated always as (lower(brand)) stored,
  category_key text generated always as (lower(category)) stored,
  created_at   timestamptz default now(),
  unique (brand_key, category_key)          -- evita duplicar la misma marca+categoría
);
create index if not exists projects_email_idx on public.projects (email);

-- ───────────────────────── Runs (cada chequeo en el tiempo) ──────────────────
create table if not exists public.runs (
  id                bigint generated always as identity primary key,
  project_id        bigint not null references public.projects(id) on delete cascade,
  visibility_score  int    not null default 0,   -- % de respuestas que mencionan la marca
  share_of_voice    int    not null default 0,   -- % vs. competidores
  total_checks      int    not null default 0,
  mentions          int    not null default 0,
  report            jsonb  not null default '{}'::jsonb,  -- summary completo (por modelo, fuentes, gaps, recs)
  created_at        timestamptz default now()
);
create index if not exists runs_project_created_idx on public.runs (project_id, created_at desc);

-- Vincular projects a un usuario (auth) cuando exista. Nullable para no romper lo previo.
alter table public.projects add column if not exists user_id uuid;
create index if not exists projects_user_idx on public.projects (user_id);

-- ───────────────────────── Subscriptions (planes pagos) ──────────────────────
-- Una fila por usuario. La actualiza el webhook de LemonSqueezy.
create table if not exists public.subscriptions (
  id                  bigint generated always as identity primary key,
  user_id             uuid unique,                 -- auth.users.id
  email               text,
  plan                text not null default 'free', -- free | starter | pro | agency
  status              text not null default 'inactive', -- active | cancelled | expired | inactive
  ls_subscription_id  text,
  ls_customer_id      text,
  customer_portal     text,
  current_period_end  timestamptz,
  updated_at          timestamptz default now(),
  created_at          timestamptz default now()
);
create index if not exists subscriptions_email_idx on public.subscriptions (email);
-- por si la tabla ya existía de antes:
alter table public.subscriptions add column if not exists customer_portal text;

-- ───────────────────────── Seguridad (RLS) ───────────────────────────────────
-- Tablas cerradas. El backend escribe/lee con la SERVICE_KEY (bypassa RLS).
-- Nunca expongas la service key en el cliente.
alter table public.leads         enable row level security;
alter table public.projects      enable row level security;
alter table public.runs          enable row level security;
alter table public.subscriptions enable row level security;
