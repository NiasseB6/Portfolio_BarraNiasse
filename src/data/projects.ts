import type { Project, ProjectCategory } from '@/types/content';

/**
 * CONTENU PROVISOIRE — structure prête à recevoir vos VRAIES réalisations.
 * Remplacez les projets d'exemple ci-dessous (marqués [EXEMPLE]) par vos
 * propres projets : image de couverture, galerie, outils, rôle, lien externe.
 * Pour une galerie, listez vos propres visuels (URLs ou fichiers importés
 * dans /public). N'ajoutez un projet que s'il a réellement été réalisé.
 */
export const projectCategories: ProjectCategory[] = [
  'Identité visuelle',
  'Design graphique',
  'Communication digitale',
  'Social Media',
  'Branding',
  'UX/UI Design',
  'Projets personnels',
];

const svgCover = (label: string, from: string, to: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="600" viewBox="0 0 960 600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="960" height="600" fill="#0B0D12"/><rect width="960" height="600" fill="url(#g)" opacity="0.35"/><circle cx="790" cy="110" r="180" fill="url(#g)" opacity="0.25"/><rect x="40" y="40" width="880" height="520" fill="none" stroke="#252B36"/><text x="480" y="290" font-family="sans-serif" font-size="30" letter-spacing="8" fill="#F5F5F5" text-anchor="middle" opacity="0.9">${label}</text><text x="480" y="330" font-family="sans-serif" font-size="14" letter-spacing="4" fill="#A0A8B5" text-anchor="middle">VISUEL DE COUVERTURE PROVISOIRE</text></svg>`
  )}`;

export const projects: Project[] = [
  {
    slug: 'exemple-un',
    title: 'Projet de communication digitale',
    category: 'Communication digitale',
    shortDescription:
      '[BARRA',
    period: '[Année]',
    tools: ['[Outil 1]', '[Outil 2]', '[Outil 3]', '[Outil 4]'],
    role: '[Votre rôle dans ce projet]',
    description:
      ' Description détaillée : contexte, objectifs, votre contribution, résultats obtenus si mesurables. Supprimez ce projet d’exemple et ajoutez vos réalisations réelles ici.',
    gallery: [
      {
        src: svgCover('PROJET 1', '#2C4D9D', '#ED6D21'),
        alt: 'Visuel provisoire du projet 1',
      },
    ],
  },
  {
    slug: 'exemple-ina',
    title: '[EXEMPLE] Projet INA',
    category: 'UX/UI Design',
    shortDescription:
      '[EXEMPLE — À remplacer par une vraie réalisation] Courte description du projet et de son objectif.',
    period: '[Année]',
    tools: ['[Outil 1]', '[Outil 2]', '[Outil 3]'],
    role: '[Votre rôle dans ce projet]',
    description:
      '[EXEMPLE] Description détaillée : contexte, objectifs, votre contribution, résultats obtenus si mesurables. Supprimez ce projet d’exemple et ajoutez vos réalisations réelles ici.',
    gallery: [
      {
        src: svgCover('PROJET 2', '#2C4D9D', '#ED6D21'),
        alt: 'Visuel provisoire du projet 2',
      },
    ],
  },
  {
    slug: 'exemple-deux',
    title: '[EXEMPLE] Charte graphique',
    category: 'Identité visuelle',
    shortDescription:
      '[EXEMPLE — À remplacer] Courte description du projet d’identité visuelle.',
    period: '[Année]',
    tools: ['[Outil 1]'],
    role: '[Votre rôle]',
    description: '[EXEMPLE] Description détaillée du projet.',
    gallery: [
      {
        src: svgCover('PROJET 3', '#ED6D21', '#2C4D9D'),
        alt: 'Visuel provisoire du projet 3',
      },
    ],
  },
  {
    slug: 'exemple-trois',
    title: 'Création de l\'identité, stratégie de communication et campagne Social Media',
    category: 'Social Media',
    shortDescription:
      'Création de l\'identité, stratégie de communication et campagne Social Media',
    period: '[Année]',
    tools: ['[Outil 1]'],
    role: '[Votre rôle]',
    description: '[EXEMPLE] Description détaillée du projet.',
    gallery: [
      {
        src: svgCover('PROJET 4', '#142347', '#2C4D9D'),
        alt: 'Visuel provisoire du projet 4',
      },
    ],
  },
   {
    slug: 'realisation-audiovisuelle',
    title: 'Réalisation Audiovisuelle',
    category: 'Projets personnels',
    shortDescription:
      "Conception et réalisation d'une vidéo clip de Dadju - Amour toxique",
    period: '2026',
    tools: ['Premier Pro', 'DaVinci Resolve', 'Filmora'],
    role: 'Réalisateur, Monteur et Cadreur',
    description: '[EXEMPLE] Description détaillée du projet.',
    gallery: [
      {
        src: svgCover('PROJET 4', '#142347', '#2C4D9D'),
        alt: 'Visuel provisoire du projet 4',
      },
    ],
  },
];
