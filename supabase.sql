-- Pegar en Supabase > SQL Editor > Run
create table if not exists live_state (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
create table if not exists win_screens (
  id bigint generated always as identity primary key,
  data jsonb not null,
  created_at timestamptz not null default now()
);
-- RLS activado y sin políticas: solo el servidor (service_role) puede leer/escribir.
alter table live_state enable row level security;
alter table win_screens enable row level security;
