-- MainFokus schema (shared Postgres database with personal-growth-hub)
-- Reuses existing tables from personal-growth-hub:
--   public.users, public.sessions, public.admin_login_attempts
-- Adds non-colliding tables below:
--   public.story_cards, public.toddler_cards, public.bar_model_problems, public.sakamoto_problems

create extension if not exists pgcrypto;

create table if not exists public.story_cards (
  id uuid primary key default gen_random_uuid(),
  age_group varchar(10) not null default '6-8',
  focus varchar(100) not null default 'Sebab-Akibat & Pemahaman Alur',
  title varchar(150) not null,
  illustration varchar(50) not null,
  story text not null,
  questions jsonb not null, -- Array of { id: number, question: string, answer: string }
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_story_cards_active_created
  on public.story_cards (is_active, created_at desc);

create table if not exists public.toddler_cards (
  id uuid primary key default gen_random_uuid(),
  category varchar(50) not null, -- e.g., 'hewan', 'buah', 'kendaraan', 'warna', 'benda'
  label varchar(100) not null,
  illustration varchar(50) not null,
  audio_text varchar(200),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_toddler_cards_active_category
  on public.toddler_cards (is_active, category, created_at desc);

create table if not exists public.bar_model_problems (
  id uuid primary key default gen_random_uuid(),
  title varchar(150) not null,
  category varchar(40) not null,
  difficulty varchar(20) not null default 'dasar',
  illustration varchar(50) not null,
  story text not null,
  unit varchar(50) not null,
  bars jsonb not null,
  difference_label varchar(100),
  difference_value integer,
  steps jsonb not null,
  final_answer integer not null,
  parent_tip text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_bar_model_problems_active_category
  on public.bar_model_problems (is_active, category, created_at desc);

create table if not exists public.sakamoto_problems (
  id uuid primary key default gen_random_uuid(),
  title varchar(150) not null,
  category varchar(40) not null,
  difficulty varchar(20) not null default 'dasar',
  illustration varchar(50) not null,
  story text not null,
  unit varchar(50) not null,
  grasp_facts jsonb not null,
  diagram jsonb not null,
  steps jsonb not null,
  final_answer integer not null,
  parent_tip text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_sakamoto_problems_active_category
  on public.sakamoto_problems (is_active, category, created_at desc);

-- Defense-in-depth for Supabase/PostgREST: only server DATABASE_URL connects.
alter table public.story_cards enable row level security;
alter table public.toddler_cards enable row level security;
alter table public.bar_model_problems enable row level security;
alter table public.sakamoto_problems enable row level security;
