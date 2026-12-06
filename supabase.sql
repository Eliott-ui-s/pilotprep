-- PilotPrep : table des stats pour les comptes (à coller une fois dans Supabase → SQL Editor → Run).
-- Une ligne par compte, qui contient tout l'historique au format JSON.
-- Sécurité : la « Row Level Security » oblige chaque requête à ne toucher que la ligne
-- dont user_id est celui du compte connecté (auth.uid()). La clé publique de l'app
-- ne permet donc pas de lire les stats des autres.

create table if not exists public.progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint taille_raisonnable check (pg_column_size(data) < 2000000)
);

alter table public.progress enable row level security;

drop policy if exists "chacun ses stats" on public.progress;
create policy "chacun ses stats" on public.progress
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on public.progress from anon;
grant select, insert, update, delete on public.progress to authenticated;
