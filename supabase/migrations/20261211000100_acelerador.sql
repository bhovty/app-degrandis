begin;

create table public.acelerador_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade default auth.uid(),
  stage text not null check (stage in ('planeja', 'iniciando', 'atende')),
  topic text not null check (topic in ('corrida', 'rotina', 'hipertrofia', 'geral')),
  mode text not null check (mode in ('presencial', 'online', 'ambos')),
  minutes integer not null check (minutes in (10, 15, 25)),
  goal text not null check (goal in ('perfil', 'conteudo', 'conversao', 'faltas'))
);

create table public.acelerador_completions (
  user_id uuid not null references public.acelerador_profiles (user_id) on delete cascade,
  task_id text not null check (char_length(task_id) between 1 and 50),
  completed_at timestamptz not null default now(),
  primary key (user_id, task_id)
);

create table public.acelerador_drafts (
  user_id uuid not null references public.acelerador_profiles (user_id) on delete cascade,
  task_id text not null check (char_length(task_id) between 1 and 50),
  text text not null check (char_length(text) between 1 and 5000),
  source text not null check (source = 'edited'),
  primary key (user_id, task_id)
);

alter table public.acelerador_profiles enable row level security;
alter table public.acelerador_completions enable row level security;
alter table public.acelerador_drafts enable row level security;

revoke all on public.acelerador_profiles, public.acelerador_completions, public.acelerador_drafts from anon, authenticated;
grant select, insert, update on public.acelerador_profiles, public.acelerador_drafts to authenticated;
grant select, insert on public.acelerador_completions to authenticated;

create policy own_profile on public.acelerador_profiles for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy own_completions on public.acelerador_completions for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy own_drafts on public.acelerador_drafts for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

commit;
