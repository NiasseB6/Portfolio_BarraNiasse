export type ProjectCategory =
  | 'Identité visuelle'
  | 'Design graphique'
  | 'Communication digitale'
  | 'Social Media'
  | 'Branding'
  | 'UX/UI Design'
  | 'Web Design'
  | 'Projets personnels';

export interface ProjectImage {
  src: string;
  alt: string;
}

export interface Project {
  slug: string;
  title: string;
  category: ProjectCategory;
  shortDescription: string;
  period?: string;
  tools?: string[];
  role?: string;
  description: string;
  gallery: ProjectImage[];
  projectUrl?: string;
  codeUrl?: string;
}

export interface Skill {
  id: string;
  name: string;
  description?: string;
  icon: string;
  category: string;
}

export interface Experience {
  id: string;
  organization: string;
  role: string;
  period: string;
  missions?: string[];
}

export interface EducationItem {
  id: string;
  name: string;
  organization?: string;
  year: string;
  description?: string;
  skills?: string[];
}

export interface Profile {
  fullName: string;
  initials: string;
  title: string;
  tagline: string;
  about: {
    intro: string[];
    interests?: string[];
  };
  location: string;
  email: string;
  phone: string;
  whatsapp?: string;
  cvUrl?: string;
  linkedin: string;
  socials: { label: string; url: string }[];
}
