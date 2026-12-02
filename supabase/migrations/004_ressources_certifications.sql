-- 004_ressources_certifications.sql
-- Nouvelles fonctionnalités Admin demandées par le coach :
--   1. Badge de disponibilité sur le profil
--   2. Mode maintenance
--   3. Ressources (cours, fichiers, liens) : PRIVÉES, réservées à l'admin
--   4. Certifications et attestations : seules les certifications cochées sont publiques
-- Ce script peut être relancé sans risque (if not exists / drop policy if exists).

-- ============================================================
-- 1. Badge de disponibilité (profil)
-- ============================================================
alter table public.profil
  add column if not exists statut_disponibilite text
  check (statut_disponibilite in ('en_poste', 'en_stage', 'disponible', 'freelance'));

-- ============================================================
-- 2. Paramètres du site : mode maintenance (une seule ligne)
-- ============================================================
create table if not exists public.parametres (
  id int primary key default 1 check (id = 1),
  maintenance_active boolean not null default false,
  maintenance_message_fr text check (char_length(maintenance_message_fr) <= 300),
  maintenance_message_en text check (char_length(maintenance_message_en) <= 300),
  updated_at timestamptz not null default now()
);

alter table public.parametres enable row level security;

drop policy if exists "lecture publique" on public.parametres;
create policy "lecture publique" on public.parametres
  for select to anon, authenticated using (true);

drop policy if exists "ecriture admin" on public.parametres;
create policy "ecriture admin" on public.parametres for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

drop trigger if exists parametres_maj on public.parametres;
create trigger parametres_maj before update on public.parametres
  for each row execute function public.set_updated_at();

insert into public.parametres (id) values (1) on conflict (id) do nothing;

-- ============================================================
-- 3. Ressources personnelles (cours, documents, liens externes)
--    AUCUNE lecture publique : visibles uniquement dans l'Admin.
-- ============================================================
create table if not exists public.ressources (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('fichier', 'lien')),
  titre text not null check (char_length(titre) between 1 and 150),
  description text check (char_length(description) <= 1000),
  url text check (url ~ '^https://'),                       -- pour un lien externe
  fichier_path text,                                        -- pour un fichier (espace privé)
  source text check (char_length(source) <= 60),            -- YouTube, article, tutoriel, plateforme...
  module text check (char_length(module) <= 100),
  thematique text check (char_length(thematique) <= 100),
  competence_id uuid references public.competences (id) on delete set null,
  created_at timestamptz not null default now(),
  check (
    (type = 'lien' and url is not null and fichier_path is null)
    or (type = 'fichier' and fichier_path is not null and url is null)
  )
);

alter table public.ressources enable row level security;

drop policy if exists "gestion admin" on public.ressources;
create policy "gestion admin" on public.ressources for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- ============================================================
-- 4. Certifications et attestations
-- ============================================================
create table if not exists public.certifications (
  id uuid primary key default gen_random_uuid(),
  titre_fr text not null check (char_length(titre_fr) between 1 and 150),
  titre_en text check (char_length(titre_en) <= 150),
  organisme text not null check (char_length(organisme) between 1 and 150),
  date_obtention date not null,
  lien_verification text check (lien_verification ~ '^https://'),   -- facultatif
  attestation_path text,                                            -- fichier dans l'espace privé
  affichee boolean not null default false,                          -- cochée = visible sur le portfolio
  ordre int not null default 0,
  created_at timestamptz not null default now()
);

alter table public.certifications enable row level security;

drop policy if exists "lecture publique selection" on public.certifications;
create policy "lecture publique selection" on public.certifications
  for select to anon, authenticated using (affichee = true);

drop policy if exists "gestion admin" on public.certifications;
create policy "gestion admin" on public.certifications for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- ============================================================
-- 5. Espaces de stockage PRIVÉS (pas d'adresse publique)
-- ============================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('ressources', 'ressources', false, 20971520, array[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain', 'image/jpeg', 'image/png', 'image/webp'
  ]),
  ('attestations', 'attestations', false, 5242880, array[
    'application/pdf', 'image/jpeg', 'image/png', 'image/webp'
  ])
on conflict (id) do nothing;

drop policy if exists "gestion admin fichiers prives" on storage.objects;
create policy "gestion admin fichiers prives" on storage.objects
  for all to authenticated
  using (bucket_id in ('ressources', 'attestations') and (select public.is_admin()))
  with check (bucket_id in ('ressources', 'attestations') and (select public.is_admin()));
