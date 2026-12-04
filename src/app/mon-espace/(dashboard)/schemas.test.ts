import { describe, expect, it } from 'vitest';
import {
  appearanceSchema,
  competenceSchema,
  contentMutationSchema,
  projectSchema,
} from './schemas';

describe('admin content schemas', () => {
  it('parses competence tools as separate values', () => {
    const competence = competenceSchema.parse({
      nom_fr: 'Design graphique',
      nom_en: '',
      categorie_fr: 'Design',
      categorie_en: '',
      niveau: null,
      outils: 'Figma\nCanva\n  Adobe Illustrator  ',
      ordre: 1,
    });

    expect(competence.outils).toEqual([
      'Figma',
      'Canva',
      'Adobe Illustrator',
    ]);
  });

  it('normalizes optional translations and newline-separated project values', () => {
    const project = projectSchema.parse({
      slug: 'portfolio-site',
      titre_fr: 'Portfolio',
      titre_en: '  ',
      description_courte_fr: 'Présentation de mes projets.',
      description_courte_en: '',
      description_longue_fr: '',
      description_longue_en: '',
      categorie: '',
      periode: '',
      images: 'https://example.test/one.webp\n\n https://example.test/two.webp ',
      technologies: 'Next.js\nReact',
      lien_projet: '/projets/portfolio',
      lien_code: '',
      publie: false,
      ordre: 1,
    });

    expect(project.titre_en).toBeNull();
    expect(project.images).toEqual([
      'https://example.test/one.webp',
      'https://example.test/two.webp',
    ]);
    expect(project.technologies).toEqual(['Next.js', 'React']);
  });

  it('rejects invalid project slugs and unsupported appearance colors', () => {
    expect(
      projectSchema.safeParse({
        slug: 'Projet avec espaces',
        titre_fr: 'Portfolio',
        titre_en: '',
        description_courte_fr: 'Présentation de mes projets.',
        description_courte_en: '',
        description_longue_fr: '',
        description_longue_en: '',
        categorie: '',
        periode: '',
        images: '',
        technologies: '',
        lien_projet: '',
        lien_code: '',
        publie: false,
        ordre: 1,
      }).success,
    ).toBe(false);

    expect(
      appearanceSchema.safeParse({
        couleur_principale: '#ff00ff',
        couleur_accent: '#ED6D21',
        police_titres: 'Inter',
        police_texte: 'Inter',
        mode_sombre_actif: true,
      }).success,
    ).toBe(false);
  });

  it('rejects attempts to mutate the read-only messages module', () => {
    expect(
      contentMutationSchema.safeParse({
        table: 'messages',
        values: { nom: 'Visiteur' },
      }).success,
    ).toBe(false);
  });
});
