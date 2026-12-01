alter table public.competences
  add column if not exists outils text[] not null default '{}'::text[];
