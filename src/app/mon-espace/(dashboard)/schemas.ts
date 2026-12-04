import { z } from 'zod';

const requiredText = (max: number, min = 1) =>
  z.string().trim().min(min, 'Ce champ est obligatoire.').max(max);

const optionalText = (max?: number) => {
  const text = z.string().trim();
  return (max === undefined ? text : text.max(max)).transform((value) =>
    value ? value : null,
  );
};

const lineList = z.string().transform((value) =>
  value
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean),
);

const nullableInteger = (min: number, max: number) =>
  z.number().int().min(min).max(max).nullable();

const optionalHttpsUrl = optionalText(2048).refine(
  (value) => value === null || /^https:\/\/\S+$/i.test(value),
  'Saisissez une URL HTTPS valide.',
);

const requiredHttpsUrl = z
  .string()
  .trim()
  .min(1, 'Saisissez une URL HTTPS.')
  .max(2048)
  .url('Saisissez une URL valide.')
  .refine((value) => /^https:\/\//i.test(value), 'Utilisez une URL HTTPS.');

export const profileSchema = z.object({
  nom: requiredText(100),
  titre_fr: requiredText(150),
  titre_en: optionalText(150),
  accroche_fr: requiredText(300),
  accroche_en: optionalText(300),
  a_propos_fr: requiredText(5000),
  a_propos_en: optionalText(5000),
  centres_interet_fr: lineList,
  centres_interet_en: lineList,
  localisation: optionalText(100),
  statut_disponibilite: z
    .string()
    .trim()
    .transform((value) => value || null)
    .pipe(z.enum(['en_poste', 'en_stage', 'disponible', 'freelance']).nullable()),
  email: z.string().trim().email('Saisissez une adresse e-mail valide.'),
  whatsapp: optionalText(20).refine(
    (value) => value === null || /^\+?[0-9 ]{6,20}$/.test(value),
    'Saisissez un numéro de téléphone valide.',
  ),
  photo_url: optionalHttpsUrl,
  cv_url: optionalText(2048).refine(
    (value) => value === null || /^https:\/\/\S+$/i.test(value),
    'Saisissez une URL HTTPS valide.',
  ),
});

export const competenceSchema = z.object({
  nom_fr: requiredText(100),
  nom_en: optionalText(100),
  categorie_fr: requiredText(100),
  categorie_en: optionalText(100),
  niveau: nullableInteger(0, 100),
  outils: lineList,
  ordre: z.number().int(),
});

export const projectSchema = z.object({
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]{1,80}$/, 'Le slug doit contenir des lettres minuscules, chiffres et tirets.'),
  titre_fr: requiredText(150),
  titre_en: optionalText(150),
  description_courte_fr: requiredText(300),
  description_courte_en: optionalText(300),
  description_longue_fr: optionalText(8000),
  description_longue_en: optionalText(8000),
  categorie: optionalText(60),
  periode: optionalText(60),
  images: lineList,
  technologies: lineList,
  lien_projet: optionalText(2048).refine(
    (value) => value === null || /^(https?:\/\/\S+|\/\S*)$/i.test(value),
    'Saisissez une URL web ou un chemin commençant par /.',
  ),
  lien_code: optionalText(2048).refine(
    (value) =>
      value === null || /^https?:\/\/\S+$/i.test(value),
    'Saisissez une URL HTTP ou HTTPS valide.',
  ),
  publie: z.boolean(),
  ordre: z.number().int(),
});

export const experienceSchema = z
  .object({
    type: z.enum(['experience', 'formation']),
    intitule_fr: requiredText(150),
    intitule_en: optionalText(150),
    organisation: requiredText(150),
    annee_debut: z.number().int().min(1950).max(2100),
    annee_fin: nullableInteger(1950, 2100),
    description_fr: optionalText(2000),
    description_en: optionalText(2000),
    ordre: z.number().int(),
  })
  .refine(
    (value) =>
      value.annee_fin === null ||
      value.annee_debut === null ||
      value.annee_fin >= value.annee_debut,
    {
      path: ['annee_fin'],
      message: 'L’année de fin doit être postérieure ou égale à l’année de début.',
    },
  );

export const socialLinkSchema = z.object({
  reseau: requiredText(40),
  url: requiredHttpsUrl,
  ordre: z.number().int(),
});

export const seoSchema = z.object({
  titre_site: requiredText(70),
  description_site: requiredText(200),
  image_partage_url: optionalHttpsUrl,
});

export const maintenanceSchema = z.object({
  maintenance_active: z.boolean(),
  maintenance_message_fr: optionalText(300),
  maintenance_message_en: optionalText(300),
});

const optionalAttestationPath = optionalText(512).refine(
  (value) =>
    value === null ||
    /^[^/\\]+\/[^/\\]+\.(pdf|jpe?g|png|webp)$/i.test(value),
  'Le chemin de l’attestation est invalide.',
);

export const certificationSchema = z.object({
  titre_fr: requiredText(150),
  titre_en: optionalText(150),
  organisme: requiredText(150),
  date_obtention: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Saisissez une date au format AAAA-MM-JJ.')
    .refine((value) => {
      const date = new Date(`${value}T00:00:00.000Z`);
      return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
      );
    }, 'Saisissez une date valide.'),
  lien_verification: optionalHttpsUrl,
  attestation_path: optionalAttestationPath,
  affichee: z.boolean(),
  ordre: z.number().int(),
});

const optionalResourcePath = optionalText(512).refine(
  (value) =>
    value === null ||
    /^[^/\\]+\/[^/\\]+\.(pdf|docx|pptx|xlsx|txt|jpe?g|png|webp)$/i.test(value),
  'Le chemin du fichier est invalide.',
);

const optionalUuid = z
  .string()
  .trim()
  .transform((value) => value || null)
  .pipe(z.string().uuid().nullable());

export const resourceSchema = z
  .object({
    type: z.enum(['lien', 'fichier']),
    titre: requiredText(150),
    description: optionalText(1000),
    url: optionalHttpsUrl,
    fichier_path: optionalResourcePath,
    source: optionalText(60),
    module: optionalText(100),
    thematique: optionalText(100),
    competence_id: optionalUuid,
  })
  .superRefine((resource, context) => {
    if (resource.type === 'lien') {
      if (!resource.url) {
        context.addIssue({
          code: 'custom',
          path: ['url'],
          message: 'Saisissez une URL HTTPS.',
        });
      }
      if (resource.fichier_path !== null) {
        context.addIssue({
          code: 'custom',
          path: ['fichier_path'],
          message: 'Un lien ne peut pas avoir de fichier associé.',
        });
      }
    } else {
      if (!resource.fichier_path) {
        context.addIssue({
          code: 'custom',
          path: ['fichier_path'],
          message: 'Ajoutez un fichier.',
        });
      }
      if (resource.url !== null) {
        context.addIssue({
          code: 'custom',
          path: ['url'],
          message: 'Un fichier ne peut pas avoir de lien associé.',
        });
      }
    }
  });

export const brandColorOptions = [
  { value: '#EEF2FA', label: 'Bleu 50' },
  { value: '#D9E1F2', label: 'Bleu 100' },
  { value: '#B3C2E4', label: 'Bleu 200' },
  { value: '#8CA2D3', label: 'Bleu 300' },
  { value: '#5B7ABF', label: 'Bleu 400' },
  { value: '#2C4D9D', label: 'Bleu 500' },
  { value: '#24407F', label: 'Bleu 600' },
  { value: '#1C3263', label: 'Bleu 700' },
  { value: '#142347', label: 'Bleu 800' },
  { value: '#0D1730', label: 'Bleu 900' },
] as const;

export const accentColorOptions = [
  { value: '#FEF3EC', label: 'Orange 50' },
  { value: '#FCE2CE', label: 'Orange 100' },
  { value: '#F9C4A0', label: 'Orange 200' },
  { value: '#F5A06C', label: 'Orange 300' },
  { value: '#F28840', label: 'Orange 400' },
  { value: '#ED6D21', label: 'Orange 500' },
  { value: '#D5590F', label: 'Orange 600' },
  { value: '#B0470B', label: 'Orange 700' },
  { value: '#8A3809', label: 'Orange 800' },
  { value: '#5F2706', label: 'Orange 900' },
] as const;

const paletteColor = (options: readonly { value: string; label: string }[]) =>
  z.string().refine(
    (value) => options.some((option) => option.value === value),
    'Choisissez une couleur de la palette du site.',
  );

export const appearanceSchema = z.object({
  couleur_principale: paletteColor(brandColorOptions),
  couleur_accent: paletteColor(accentColorOptions),
  police_titres: z.enum(['Poppins', 'Inter']),
  police_texte: z.enum(['Poppins', 'Inter']),
  mode_sombre_actif: z.boolean(),
});

export const contentSchemas = {
  profil: profileSchema,
  competences: competenceSchema,
  projets: projectSchema,
  experiences: experienceSchema,
  liens_sociaux: socialLinkSchema,
  apparence: appearanceSchema,
  seo: seoSchema,
  parametres: maintenanceSchema,
  certifications: certificationSchema,
  ressources: resourceSchema,
};

export type ContentTable = keyof typeof contentSchemas;

const formValueSchema = z.union([
  z.string(),
  z.number(),
  z.boolean(),
  z.null(),
  z.array(z.string()),
]);

export const contentMutationSchema = z
  .object({
    table: z.enum([
      'profil',
      'competences',
      'projets',
      'experiences',
      'liens_sociaux',
      'apparence',
      'seo',
      'parametres',
      'certifications',
      'ressources',
    ]),
    values: z.record(z.string(), formValueSchema),
  })
  .superRefine(({ table, values }, context) => {
    const result = contentSchemas[table].safeParse(values);

    if (!result.success) {
      result.error.issues.forEach((issue) => {
        context.addIssue({
          code: 'custom',
          path: ['values', ...issue.path],
          message: issue.message,
        });
      });
    }
  });

export type ContentMutationInput = z.input<typeof contentMutationSchema>;

export const messageUpdateSchema = z.object({
  id: z.string().uuid(),
  lu: z.boolean(),
});
