import type { Skill } from '@/types/content';

/**
 * CONTENU PROVISOIRE — adaptez les descriptions à votre parcours réel.
 * Les catégories correspondent aux 7 demandées.
 */
export const skillCategories = [
  'Communication digitale',
  'Community Management',
  'Création de contenu',
  'Design graphique',
  'Marketing digital',
  'Gestion de projets digitaux',
  'Outils et logiciels',
] as const;

export const skills: Skill[] = [
  {
    id: 'com-digitale',
    name: 'Communication digitale',
    description:
      '[Décrivez votre pratique : stratégie de communication, ligne éditoriale, cohérence de marque…]',
    icon: 'Megaphone',
    category: 'Communication digitale',
  },
  {
    id: 'community-management',
    name: 'Community Management',
    description:
      '[Animation de communautés, modération, relation avec les abonnés, reporting…]',
    icon: 'Users',
    category: 'Community Management',
  },
  {
    id: 'creation-contenu',
    name: 'Création de contenu',
    description:
      '[Rédaction, captation, montage vidéo, newsletters, formats social media…]',
    icon: 'PenTool',
    category: 'Création de contenu',
  },
  {
    id: 'design-graphique',
    name: 'Design graphique',
    description:
      '[Identités visuelles, supports print et digitaux, chartes graphiques…]',
    icon: 'Palette',
    category: 'Design graphique',
  },
  {
    id: 'marketing-digital',
    name: 'Marketing digital',
    description:
      '[Campagnes, emailing, SEO, analyse de performance…]',
    icon: 'TrendingUp',
    category: 'Marketing digital',
  },
  {
    id: 'gestion-projets',
    name: 'Gestion de projets digitaux',
    description:
      '[Cadrage, coordination des intervenants, planning, suivi budgétaire…]',
    icon: 'KanbanSquare',
    category: 'Gestion de projets digitaux',
  },
  {
    id: 'outils',
    name: 'Outils et logiciels',
    description:
      '[Listez vos outils : suite Adobe, Figma, Canva, plateformes social media, outils d’analytics…]',
    icon: 'Wrench',
    category: 'Outils et logiciels',
  },
];
