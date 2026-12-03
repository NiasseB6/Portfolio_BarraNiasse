import type { Metadata } from 'next';
import { getLocale } from 'next-intl/server';
import Header from '@/components/public/header';
import ScrollProgress from '@/components/public/scroll-progress';
import { ThemeProvider } from '@/components/public/theme';
import Hero from '@/components/public/hero';
import About from '@/components/public/about';
import Skills from '@/components/public/skills';
import Projects from '@/components/public/projects';
import Experience from '@/components/public/experience';
import Education from '@/components/public/education';
import Certifications from '@/components/public/certifications';
import Contact from '@/components/public/contact';
import Footer from '@/components/public/footer';
import Maintenance from '@/components/public/maintenance';
import AnalyticsTracker from '@/components/public/analytics-tracker';
import {
  getApparence,
  getCertifications,
  getCompetences,
  getExperiences,
  getLiensSociaux,
  getParametres,
  getProfil,
  getProjets,
  getSeo,
} from '@/lib/content';
import { defaultLocale, locales, type Locale } from '@/i18n/config';

export async function generateMetadata(): Promise<Metadata> {
  const requestedLocale = await getLocale();
  const locale: Locale =
    locales.find((supportedLocale) => supportedLocale === requestedLocale) ??
    defaultLocale;
  const [seo, parametres] = await Promise.all([
    getSeo(locale),
    getParametres(),
  ]);
  const images = seo.image_partage_url ? [seo.image_partage_url] : undefined;

  return {
    title: seo.titre_site,
    description: seo.description_site,
    alternates: { canonical: '/' },
    robots: parametres.maintenance_active
      ? { index: false, follow: false }
      : undefined,
    openGraph: {
      title: seo.titre_site,
      description: seo.description_site,
      images,
      url: '/',
    },
    twitter: {
      title: seo.titre_site,
      description: seo.description_site,
      images,
    },
  };
}

export default async function Home() {
  const requestedLocale = await getLocale();
  const locale: Locale =
    locales.find((supportedLocale) => supportedLocale === requestedLocale) ??
    defaultLocale;
  const parametres = await getParametres();
  if (parametres.maintenance_active) {
    return <Maintenance locale={locale} parametres={parametres} />;
  }

  const [
    profil,
    competences,
    projets,
    experiences,
    liensSociaux,
    apparence,
    certifications,
    seo,
  ] = await Promise.all([
    getProfil(locale),
    getCompetences(locale),
    getProjets(locale),
    getExperiences(locale),
    getLiensSociaux(locale),
    getApparence(locale),
    getCertifications(locale),
    getSeo(locale),
  ]);

  const projectCards = projets.map((projet) => ({
    slug: projet.slug,
    title: projet.titre,
    category: projet.categorie ?? 'Autres',
    shortDescription: projet.description_courte,
    period: projet.periode ?? undefined,
    tools: projet.technologies,
    description:
      projet.description_longue ?? projet.description_courte,
    gallery: projet.images.map((src, index) => ({
      src,
      alt: `${projet.titre} — image ${index + 1}`,
    })),
    projectUrl: projet.lien_projet ?? undefined,
    codeUrl: projet.lien_code ?? undefined,
  }));
  const careerItems = experiences
    .filter((item) => item.type === 'experience')
    .map((item) => ({
      id: item.id,
      organization: item.organisation,
      role: item.intitule,
      period: `${item.annee_debut} - ${item.annee_fin ?? 'Aujourd’hui'}`,
      missions: item.description
        ?.split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean),
    }));
  const educationItems = experiences
    .filter((item) => item.type === 'formation')
    .map((item) => ({
      id: item.id,
      name: item.intitule,
      organization: item.organisation,
      year: `${item.annee_debut} - ${item.annee_fin ?? 'Aujourd’hui'}`,
      description: item.description ?? undefined,
    }));
  const initials = profil.nom
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
  const style = {
    '--portfolio-brand': apparence.couleur_principale,
    '--portfolio-accent': apparence.couleur_accent,
    '--portfolio-heading-font':
      apparence.police_titres === 'Inter'
        ? 'var(--font-inter)'
        : 'var(--font-poppins)',
    '--portfolio-body-font':
      apparence.police_texte === 'Poppins'
        ? 'var(--font-poppins)'
        : 'var(--font-inter)',
  } as React.CSSProperties;
  const siteUrl = (process.env.SITE_URL || 'http://localhost:3000').replace(
    /\/+$/,
    '',
  );
  const sectionData = [
    {
      name: locale === 'fr' ? 'Accueil' : 'Home',
      id: 'accueil',
      description: profil.accroche,
    },
    {
      name: locale === 'fr' ? 'À propos' : 'About',
      id: 'apropos',
      description: profil.a_propos,
    },
    {
      name: locale === 'fr' ? 'Compétences' : 'Skills',
      id: 'competences',
      description: competences
        .map(({ nom, categorie }) => `${nom} (${categorie})`)
        .join(', '),
    },
    {
      name: locale === 'fr' ? 'Réalisations' : 'Projects',
      id: 'realisations',
      description: projets
        .map(
          ({ titre, description_courte }) =>
            `${titre} : ${description_courte}`,
        )
        .join(' '),
    },
    {
      name: locale === 'fr' ? 'Expériences' : 'Experience',
      id: 'experiences',
      description: careerItems
        .map(({ role, organization, missions }) =>
          [role, organization, ...(missions ?? [])].join(' — '),
        )
        .join('. '),
    },
    {
      name: locale === 'fr' ? 'Formation' : 'Education',
      id: 'formation',
      description: educationItems
        .map(({ name, organization, description }) =>
          [name, organization, description].filter(Boolean).join(' — '),
        )
        .join('. '),
    },
    ...(certifications.length > 0
      ? [
          {
            name: locale === 'fr' ? 'Certifications' : 'Certifications',
            id: 'certifications',
            description: certifications
              .map(({ titre, organisme }) => `${titre} — ${organisme}`)
              .join('. '),
          },
        ]
      : []),
    {
      name: locale === 'fr' ? 'Contact' : 'Contact',
      id: 'contact',
      description: [profil.accroche, profil.localisation]
        .filter(Boolean)
        .join(' — '),
    },
  ].filter((section) => section.description.trim().length > 0);
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: siteUrl,
        name: seo.titre_site,
        description: seo.description_site,
        inLanguage: locale,
      },
      {
        '@type': 'Person',
        '@id': `${siteUrl}/#person`,
        name: profil.nom,
        url: siteUrl,
        image: profil.photo_url ?? `${siteUrl}/profile.png`,
        jobTitle: profil.titre,
        description: profil.accroche,
        ...(profil.localisation
          ? {
              address: {
                '@type': 'PostalAddress',
                addressLocality: profil.localisation,
              },
            }
          : {}),
        sameAs: liensSociaux.map(({ url }) => url),
        knowsAbout: Array.from(
          new Set(
            competences.flatMap(({ nom, categorie, outils }) => [
              nom,
              categorie,
              ...outils,
            ]),
          ),
        ),
        mainEntityOfPage: { '@id': `${siteUrl}/#webpage` },
      },
      {
        '@type': 'WebPage',
        '@id': `${siteUrl}/#webpage`,
        url: siteUrl,
        name: seo.titre_site,
        description: seo.description_site,
        inLanguage: locale,
        isPartOf: { '@id': `${siteUrl}/#website` },
        mainEntity: { '@id': `${siteUrl}/#person` },
        hasPart: sectionData.map((section) => ({
          '@type': 'WebPageElement',
          name: section.name,
          description: section.description,
          url: `${siteUrl}/#${section.id}`,
        })),
      },
    ],
  };
  const structuredDataJson = JSON.stringify(structuredData).replace(
    /</g,
    '\\u003c',
  );

  return (
    <ThemeProvider darkModeEnabled={apparence.mode_sombre_actif}>
      <div style={style}>
        <AnalyticsTracker locale={locale} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: structuredDataJson }}
        />
        <ScrollProgress />
        <Header
          initials={initials}
          cvUrl={profil.cv_url}
          hasCertifications={certifications.length > 0}
        />
        <main id="contenu" tabIndex={-1}>
          <Hero profil={profil} />
          <About profil={profil} />
          <Skills competences={competences} />
          <Projects projects={projectCards} />
          <Experience experiences={careerItems} />
          <Education education={educationItems} />
          <Certifications certifications={certifications} locale={locale} />
          <Contact profil={profil} liensSociaux={liensSociaux} />
        </main>
        <Footer nom={profil.nom} initials={initials} />
      </div>
    </ThemeProvider>
  );
}
