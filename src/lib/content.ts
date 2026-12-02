import 'server-only';

import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { Database } from '@/types/database';

export type Locale = 'fr' | 'en';

type ProfilRow = Database['public']['Tables']['profil']['Row'];
type CompetenceRow = Database['public']['Tables']['competences']['Row'];
type ProjetRow = Database['public']['Tables']['projets']['Row'];
type ExperienceRow = Database['public']['Tables']['experiences']['Row'];
type LienSocialRow = Database['public']['Tables']['liens_sociaux']['Row'];
type ApparenceRow = Database['public']['Tables']['apparence']['Row'];
type SeoRow = Database['public']['Tables']['seo']['Row'];
type ParametresRow = Database['public']['Tables']['parametres']['Row'];
type CertificationRow =
  Database['public']['Tables']['certifications']['Row'];
type PublicCertificationRow = Pick<
  CertificationRow,
  | 'id'
  | 'titre_fr'
  | 'titre_en'
  | 'organisme'
  | 'date_obtention'
  | 'lien_verification'
>;

export type ProfilContent = ProfilRow & {
  titre: string;
  accroche: string;
  a_propos: string;
  centres_interet: string[];
};

export type CompetenceContent = CompetenceRow & {
  nom: string;
  categorie: string;
};

export type ProjetContent = ProjetRow & {
  titre: string;
  description_courte: string;
  description_longue: string | null;
};

export type ExperienceContent = ExperienceRow & {
  intitule: string;
  description: string | null;
};

export type CertificationContent = Omit<
  PublicCertificationRow,
  'titre_fr' | 'titre_en'
> & {
  titre: string;
};

function localizedText(fr: string, en: string | null, locale: Locale) {
  return locale === 'en' && en?.trim() ? en : fr;
}

function localizedNullableText(
  fr: string | null,
  en: string | null,
  locale: Locale,
) {
  return locale === 'en' && en?.trim() ? en : fr;
}

function localizedList(fr: string[], en: string[], locale: Locale) {
  return locale === 'en' && en.length > 0 ? en : fr;
}

async function readOrThrow<T>(
  request: PromiseLike<{ data: T | null; error: unknown }>,
  message: string,
): Promise<T> {
  try {
    const { data, error } = await request;
    if (error || data === null) throw new Error(message);
    return data;
  } catch {
    throw new Error(message);
  }
}

export async function getProfil(locale: Locale): Promise<ProfilContent> {
  const supabase = await createSupabaseServerClient();
  const profil = await readOrThrow<ProfilRow>(
    supabase.from('profil').select('*').eq('id', 1).single(),
    'Impossible de charger le profil.',
  );

  return {
    ...profil,
    statut_disponibilite: profil.statut_disponibilite,
    titre: localizedText(profil.titre_fr, profil.titre_en, locale),
    accroche: localizedText(profil.accroche_fr, profil.accroche_en, locale),
    a_propos: localizedText(profil.a_propos_fr, profil.a_propos_en, locale),
    centres_interet: localizedList(
      profil.centres_interet_fr,
      profil.centres_interet_en,
      locale,
    ),
  };
}

export async function getCompetences(
  locale: Locale,
): Promise<CompetenceContent[]> {
  const supabase = await createSupabaseServerClient();
  const competences = await readOrThrow<CompetenceRow[]>(
    supabase.from('competences').select('*').order('ordre', { ascending: true }),
    'Impossible de charger les compétences.',
  );

  return competences.map((competence) => ({
    ...competence,
    nom: localizedText(competence.nom_fr, competence.nom_en, locale),
    categorie: localizedText(
      competence.categorie_fr,
      competence.categorie_en,
      locale,
    ),
  }));
}

function localizeProjet(projet: ProjetRow, locale: Locale): ProjetContent {
  return {
    ...projet,
    titre: localizedText(projet.titre_fr, projet.titre_en, locale),
    description_courte: localizedText(
      projet.description_courte_fr,
      projet.description_courte_en,
      locale,
    ),
    description_longue: localizedNullableText(
      projet.description_longue_fr,
      projet.description_longue_en,
      locale,
    ),
  };
}

export async function getProjets(locale: Locale): Promise<ProjetContent[]> {
  const supabase = await createSupabaseServerClient();
  const projets = await readOrThrow<ProjetRow[]>(
    supabase
      .from('projets')
      .select('*')
      .eq('publie', true)
      .order('ordre', { ascending: true }),
    'Impossible de charger les projets.',
  );

  return projets.map((projet) => localizeProjet(projet, locale));
}

export async function getProjet(
  slug: string,
  locale: Locale,
): Promise<ProjetContent> {
  const supabase = await createSupabaseServerClient();
  const projet = await readOrThrow<ProjetRow>(
    supabase
      .from('projets')
      .select('*')
      .eq('slug', slug)
      .eq('publie', true)
      .single(),
    'Projet introuvable ou impossible à charger.',
  );

  return localizeProjet(projet, locale);
}

export async function getExperiences(
  locale: Locale,
): Promise<ExperienceContent[]> {
  const supabase = await createSupabaseServerClient();
  const experiences = await readOrThrow<ExperienceRow[]>(
    supabase.from('experiences').select('*').order('ordre', { ascending: true }),
    'Impossible de charger les expériences et formations.',
  );

  return experiences.map((experience) => ({
    ...experience,
    intitule: localizedText(
      experience.intitule_fr,
      experience.intitule_en,
      locale,
    ),
    description: localizedNullableText(
      experience.description_fr,
      experience.description_en,
      locale,
    ),
  }));
}

export async function getLiensSociaux(
  locale: Locale,
): Promise<LienSocialRow[]> {
  void locale;
  const supabase = await createSupabaseServerClient();
  return readOrThrow<LienSocialRow[]>(
    supabase.from('liens_sociaux').select('*').order('ordre', { ascending: true }),
    'Impossible de charger les liens sociaux.',
  );
}

export async function getApparence(locale: Locale): Promise<ApparenceRow> {
  void locale;
  const supabase = await createSupabaseServerClient();
  return readOrThrow<ApparenceRow>(
    supabase.from('apparence').select('*').eq('id', 1).single(),
    'Impossible de charger les paramètres d’apparence.',
  );
}

export async function getSeo(locale: Locale): Promise<SeoRow> {
  void locale;
  const supabase = await createSupabaseServerClient();
  return readOrThrow<SeoRow>(
    supabase.from('seo').select('*').eq('id', 1).single(),
    'Impossible de charger les paramètres SEO.',
  );
}

export async function getParametres(): Promise<ParametresRow> {
  const supabase = await createSupabaseServerClient();
  return readOrThrow<ParametresRow>(
    supabase.from('parametres').select('*').eq('id', 1).single(),
    'Impossible de charger les paramètres du site.',
  );
}

export async function getCertifications(
  locale: Locale,
): Promise<CertificationContent[]> {
  const supabase = await createSupabaseServerClient();
  const certifications = await readOrThrow<PublicCertificationRow[]>(
    supabase
      .from('certifications')
      .select(
        'id, titre_fr, titre_en, organisme, date_obtention, lien_verification',
      )
      .eq('affichee', true)
      .order('date_obtention', { ascending: false }),
    'Impossible de charger les certifications.',
  );

  return certifications.map((certification) => ({
    id: certification.id,
    titre: localizedText(
      certification.titre_fr,
      certification.titre_en,
      locale,
    ),
    organisme: certification.organisme,
    date_obtention: certification.date_obtention,
    lien_verification: certification.lien_verification,
  }));
}
