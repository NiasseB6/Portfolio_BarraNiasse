-- 001_schema.sql : schéma du portfolio de Barra Niasse (Supabase / PostgreSQL)
-- À exécuter UNE seule fois dans Supabase : SQL Editor > New query > Run.
-- Règle d'or : le RLS est activé sur toutes les tables, jamais désactivé.

-- ============================================================
-- 1. Administrateur : un seul compte, vérifié par la base
-- ============================================================
create table public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.admin_users enable row level security;
-- Aucune policy : personne ne lit cette table directement.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================
-- 2. Tables de contenu (français obligatoire, anglais facultatif)
-- ============================================================
create table public.profil (
  id int primary key default 1 check (id = 1),          -- une seule ligne
  nom text not null check (char_length(nom) <= 100),
  titre_fr text not null check (char_length(titre_fr) <= 150),
  titre_en text check (char_length(titre_en) <= 150),
  accroche_fr text not null check (char_length(accroche_fr) <= 300),
  accroche_en text check (char_length(accroche_en) <= 300),
  a_propos_fr text not null check (char_length(a_propos_fr) <= 5000),
  a_propos_en text check (char_length(a_propos_en) <= 5000),
  centres_interet_fr text[] not null default '{}',
  centres_interet_en text[] not null default '{}',
  localisation text check (char_length(localisation) <= 100),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  whatsapp text check (whatsapp ~ '^\+?[0-9 ]{6,20}$'),
  photo_url text,
  cv_url text,
  updated_at timestamptz not null default now()
);

create table public.competences (
  id uuid primary key default gen_random_uuid(),
  nom_fr text not null check (char_length(nom_fr) between 1 and 100),
  nom_en text check (char_length(nom_en) <= 100),
  categorie_fr text not null check (char_length(categorie_fr) between 1 and 100),
  categorie_en text check (char_length(categorie_en) <= 100),
  niveau int check (niveau between 0 and 100),
  icone text,
  ordre int not null default 0,
  created_at timestamptz not null default now()
);

create table public.projets (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{1,80}$'),
  titre_fr text not null check (char_length(titre_fr) between 1 and 150),
  titre_en text check (char_length(titre_en) <= 150),
  description_courte_fr text not null check (char_length(description_courte_fr) <= 300),
  description_courte_en text check (char_length(description_courte_en) <= 300),
  description_longue_fr text check (char_length(description_longue_fr) <= 8000),
  description_longue_en text check (char_length(description_longue_en) <= 8000),
  categorie text check (char_length(categorie) <= 60),
  periode text check (char_length(periode) <= 60),
  images text[] not null default '{}',
  technologies text[] not null default '{}',
  lien_projet text check (lien_projet ~ '^https?://' or lien_projet like '/%'),
  lien_code text check (lien_code ~ '^https?://'),
  publie boolean not null default false,                 -- masqué par défaut
  ordre int not null default 0,
  created_at timestamptz not null default now()
);

create table public.experiences (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('experience', 'formation')),
  intitule_fr text not null check (char_length(intitule_fr) between 1 and 150),
  intitule_en text check (char_length(intitule_en) <= 150),
  organisation text not null check (char_length(organisation) between 1 and 150),
  annee_debut int not null check (annee_debut between 1950 and 2100),
  annee_fin int check (annee_fin between 1950 and 2100), -- vide = en cours
  description_fr text check (char_length(description_fr) <= 2000),
  description_en text check (char_length(description_en) <= 2000),
  ordre int not null default 0,
  created_at timestamptz not null default now()
);

create table public.liens_sociaux (
  id uuid primary key default gen_random_uuid(),
  reseau text not null check (char_length(reseau) between 1 and 40),
  url text not null check (url ~ '^https://'),
  ordre int not null default 0
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  nom text not null check (char_length(nom) between 1 and 100),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 150),
  sujet text not null default 'Sans sujet' check (char_length(sujet) between 3 and 150),
  message text not null check (char_length(message) between 20 and 2000),
  lu boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.apparence (
  id int primary key default 1 check (id = 1),
  couleur_principale text not null default '#2C4D9D' check (couleur_principale ~ '^#[0-9A-Fa-f]{6}$'),
  couleur_accent text not null default '#ED6D21' check (couleur_accent ~ '^#[0-9A-Fa-f]{6}$'),
  police_titres text not null default 'Poppins' check (police_titres in ('Poppins', 'Inter')),
  police_texte text not null default 'Inter' check (police_texte in ('Poppins', 'Inter')),
  mode_sombre_actif boolean not null default true,
  updated_at timestamptz not null default now()
);

create table public.seo (
  id int primary key default 1 check (id = 1),
  titre_site text not null check (char_length(titre_site) <= 70),
  description_site text not null check (char_length(description_site) <= 200),
  image_partage_url text,
  updated_at timestamptz not null default now()
);

create trigger profil_maj before update on public.profil for each row execute function public.set_updated_at();
create trigger apparence_maj before update on public.apparence for each row execute function public.set_updated_at();
create trigger seo_maj before update on public.seo for each row execute function public.set_updated_at();

-- ============================================================
-- 3. Sécurité par ligne (RLS)
--    Public : lecture du contenu publié.  Admin : tout le reste.
-- ============================================================
alter table public.profil enable row level security;
alter table public.competences enable row level security;
alter table public.projets enable row level security;
alter table public.experiences enable row level security;
alter table public.liens_sociaux enable row level security;
alter table public.messages enable row level security;
alter table public.apparence enable row level security;
alter table public.seo enable row level security;

-- Lecture publique (contenu toujours public)
create policy "lecture publique" on public.profil for select to anon, authenticated using (true);
create policy "lecture publique" on public.competences for select to anon, authenticated using (true);
create policy "lecture publique" on public.experiences for select to anon, authenticated using (true);
create policy "lecture publique" on public.liens_sociaux for select to anon, authenticated using (true);
create policy "lecture publique" on public.apparence for select to anon, authenticated using (true);
create policy "lecture publique" on public.seo for select to anon, authenticated using (true);

-- Projets : le public ne voit QUE les projets publiés
create policy "lecture publique projets publies" on public.projets
  for select to anon, authenticated using (publie = true);

-- Messages : tout le monde peut en ENVOYER, seul l'admin peut les lire
create policy "envoi public" on public.messages
  for insert to anon, authenticated
  with check (lu = false);

-- Écriture (création, modification, suppression, et lecture complète) : admin seulement
create policy "ecriture admin" on public.profil for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "ecriture admin" on public.competences for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "ecriture admin" on public.projets for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "ecriture admin" on public.experiences for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "ecriture admin" on public.liens_sociaux for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "gestion admin" on public.messages for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "ecriture admin" on public.apparence for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "ecriture admin" on public.seo for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- ============================================================
-- 4. Stockage des fichiers (images 500 Ko max, CV PDF 5 Mo max)
-- ============================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('images', 'images', true, 512000, array['image/jpeg', 'image/png', 'image/webp']),
  ('documents', 'documents', true, 5242880, array['application/pdf'])
on conflict (id) do nothing;

create policy "lecture publique fichiers" on storage.objects
  for select to anon, authenticated
  using (bucket_id in ('images', 'documents'));

create policy "ecriture admin fichiers" on storage.objects
  for all to authenticated
  using (bucket_id in ('images', 'documents') and (select public.is_admin()))
  with check (bucket_id in ('images', 'documents') and (select public.is_admin()));

-- ============================================================
-- 5. Données de départ (le reste se saisit depuis l'Admin)
-- ============================================================
insert into public.profil
  (id, nom, titre_fr, accroche_fr, a_propos_fr, centres_interet_fr, localisation, email, whatsapp)
values
  (1, 'Barra Niasse', 'Référent Digital | Product Designer',
   'De la recherche utilisateur à l’identité visuelle, je transforme vos idées en expériences digitales cohérentes.',
   'Product Designer et référent digital basé à Dakar, je mets mes compétences en design graphique, UX/UI et communication digitale au service de projets qui ont du sens. Mon parcours, du commerce international à la gestion d’opérations, puis au design et au développement web, m’a appris à comprendre à la fois les utilisateurs et les enjeux business. J’aime partir d’un vrai besoin, structurer une idée, puis lui donner une identité visuelle forte et utilisable. Je recherche aujourd’hui un stage, un emploi ou des missions pour mettre cette double culture au service de vos projets.',
   array['Photographie', 'Voyage', 'Sport'],
   'Dakar, Sénégal', 'barraniasse6@outlook.com', '+221772653558');

insert into public.apparence (id) values (1);

insert into public.seo (id, titre_site, description_site) values
  (1, 'Barra Niasse — Référent Digital | Product Designer',
   'Portfolio de Barra Niasse, référent digital et product designer : communication digitale, marketing et création visuelle.');

-- ============================================================
-- 6. À LANCER SÉPARÉMENT, APRÈS avoir créé l'utilisateur administrateur
--    dans Authentication > Users (voir les étapes dans la conversation) :
-- ============================================================
-- insert into public.admin_users (user_id)
--   select id from auth.users where email = 'barraniasse6@outlook.com';
