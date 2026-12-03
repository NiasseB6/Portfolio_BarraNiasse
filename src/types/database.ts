type Table<Row, Required extends keyof Row = never> = {
  Row: Row;
  Insert: Pick<Row, Required> & Partial<Omit<Row, Required>>;
  Update: Partial<Row>;
  Relationships: [];
};

type AdminUserRow = {
  user_id: string;
};

type ProfilRow = {
  id: number;
  nom: string;
  titre_fr: string;
  titre_en: string | null;
  accroche_fr: string;
  accroche_en: string | null;
  a_propos_fr: string;
  a_propos_en: string | null;
  centres_interet_fr: string[];
  centres_interet_en: string[];
  localisation: string | null;
  statut_disponibilite: 'en_poste' | 'en_stage' | 'disponible' | 'freelance' | null;
  email: string;
  whatsapp: string | null;
  photo_url: string | null;
  cv_url: string | null;
  updated_at: string;
};

type CompetenceRow = {
  id: string;
  nom_fr: string;
  nom_en: string | null;
  categorie_fr: string;
  categorie_en: string | null;
  niveau: number | null;
  icone: string | null;
  outils: string[];
  ordre: number;
  created_at: string;
};

type ProjetRow = {
  id: string;
  slug: string;
  titre_fr: string;
  titre_en: string | null;
  description_courte_fr: string;
  description_courte_en: string | null;
  description_longue_fr: string | null;
  description_longue_en: string | null;
  categorie: string | null;
  periode: string | null;
  images: string[];
  technologies: string[];
  lien_projet: string | null;
  lien_code: string | null;
  publie: boolean;
  ordre: number;
  created_at: string;
};

type ExperienceRow = {
  id: string;
  type: 'experience' | 'formation';
  intitule_fr: string;
  intitule_en: string | null;
  organisation: string;
  annee_debut: number;
  annee_fin: number | null;
  description_fr: string | null;
  description_en: string | null;
  ordre: number;
  created_at: string;
};

type LienSocialRow = {
  id: string;
  reseau: string;
  url: string;
  ordre: number;
};

type MessageRow = {
  id: string;
  nom: string;
  email: string;
  sujet: string;
  message: string;
  lu: boolean;
  created_at: string;
};

type ApparenceRow = {
  id: number;
  couleur_principale: string;
  couleur_accent: string;
  police_titres: 'Poppins' | 'Inter';
  police_texte: 'Poppins' | 'Inter';
  mode_sombre_actif: boolean;
  updated_at: string;
};

type SeoRow = {
  id: number;
  titre_site: string;
  description_site: string;
  image_partage_url: string | null;
  updated_at: string;
};

type ParametresRow = {
  id: number;
  maintenance_active: boolean;
  maintenance_message_fr: string | null;
  maintenance_message_en: string | null;
  updated_at: string;
};

type RessourceRow = {
  id: string;
  type: 'fichier' | 'lien';
  titre: string;
  description: string | null;
  url: string | null;
  fichier_path: string | null;
  source: string | null;
  module: string | null;
  thematique: string | null;
  competence_id: string | null;
  created_at: string;
};

type CertificationRow = {
  id: string;
  titre_fr: string;
  titre_en: string | null;
  organisme: string;
  date_obtention: string;
  lien_verification: string | null;
  attestation_path: string | null;
  affichee: boolean;
  ordre: number;
  created_at: string;
};

export type SiteAnalyticsEventType =
  | 'page_view'
  | 'section_view'
  | 'click'
  | 'download'
  | 'message_sent';

type SiteAnalyticsEventRow = {
  id: string;
  event_type: SiteAnalyticsEventType;
  target: string;
  locale: 'fr' | 'en' | 'unknown';
  created_at: string;
};

type AdminAnalyticsRow = {
  event_type: SiteAnalyticsEventType;
  target: string;
  event_day: string;
  total: number;
};

export type Database = {
  public: {
    Tables: {
      admin_users: Table<AdminUserRow, 'user_id'>;
      profil: Table<
        ProfilRow,
        'nom' | 'titre_fr' | 'accroche_fr' | 'a_propos_fr' | 'email'
      >;
      parametres: Table<ParametresRow>;
      competences: Table<CompetenceRow, 'nom_fr' | 'categorie_fr'>;
      ressources: Table<RessourceRow, 'type' | 'titre'>;
      certifications: Table<
        CertificationRow,
        'titre_fr' | 'organisme' | 'date_obtention'
      >;
      projets: Table<
        ProjetRow,
        'slug' | 'titre_fr' | 'description_courte_fr'
      >;
      experiences: Table<
        ExperienceRow,
        'type' | 'intitule_fr' | 'organisation' | 'annee_debut'
      >;
      liens_sociaux: Table<LienSocialRow, 'reseau' | 'url'>;
      messages: Table<MessageRow, 'nom' | 'email' | 'message'>;
      apparence: Table<ApparenceRow>;
      seo: Table<SeoRow, 'titre_site' | 'description_site'>;
      site_analytics_events: Table<
        SiteAnalyticsEventRow,
        'event_type' | 'target' | 'locale'
      >;
    };
    Views: { [_ in never]: never };
    Functions: {
      get_admin_site_analytics: {
        Args: { p_since: string | null };
        Returns: AdminAnalyticsRow[];
      };
      is_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
