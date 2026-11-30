'use client';

import { useCallback, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { projects, projectCategories } from '@/data/projects';
import type { Project, ProjectCategory } from '@/types/content';
import ProjectCard from '@/components/public/project-card';
import ProjectModal from '@/components/public/project-modal';
import { Reveal } from '@/components/public/motion';

type Filter = 'Tous' | ProjectCategory;

const categoryTranslationKeys: Record<ProjectCategory, string> = {
  'Identité visuelle': 'visualIdentity',
  'Design graphique': 'graphicDesign',
  'Communication digitale': 'digitalCommunication',
  'Social Media': 'socialMedia',
  Branding: 'branding',
  'UX/UI Design': 'uxUiDesign',
  'Web Design': 'webDesign',
  'Projets personnels': 'personalProjects',
};

const projectTranslationKeys: Record<string, string> = {
  'exemple-un': 'digitalCommunicationExample',
  'exemple-ina': 'inaProjectExample',
  'exemple-deux': 'graphicIdentityExample',
  'exemple-trois': 'socialMediaCampaignExample',
  'realisation-audiovisuelle': 'audiovisualExample',
};

function getProjectTranslationKey(project: Project) {
  const translationKey = projectTranslationKeys[project.slug];
  if (!translationKey) {
    throw new Error(`Missing translation for project "${project.slug}".`);
  }
  return translationKey;
}

export default function Projects() {
  const t = useTranslations('projects');
  const [filter, setFilter] = useState<Filter>('Tous');
  const [selected, setSelected] = useState<Project | null>(null);

  const filtered = useMemo(
    () =>
      filter === 'Tous'
        ? projects
        : projects.filter((project) => project.category === filter),
    [filter]
  );

  const navigate = useCallback(
    (dir: 1 | -1) => {
      if (!selected) return;
      const list = filtered.length > 0 ? filtered : projects;
      const currentIndex = list.findIndex((p) => p.slug === selected.slug);
      if (currentIndex === -1) return;
      const next = list[(currentIndex + dir + list.length) % list.length];
      setSelected(next);
    },
    [selected, filtered]
  );

  return (
    <section id="realisations" className="section-pad relative">
      <div className="container-x">
        <Reveal>
          <p className="eyebrow">{t('eyebrow')}</p>
          <h2 className="mt-4 max-w-2xl font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
            {t('headingLead')} <span className="text-ember-500">{t('headingHighlight')}</span>
          </h2>
          <p className="mt-4 max-w-xl text-muted-foreground">
            {t('intro')}
          </p>
        </Reveal>

        <Reveal>
          <div
            className="mt-10 flex flex-wrap gap-2"
            role="group"
            aria-label={t('filterLabel')}
          >
            {(['Tous', ...projectCategories] as Filter[]).map((category) => {
              const isActive = filter === category;
              const categoryKey =
                category === 'Tous' ? 'all' : categoryTranslationKeys[category];
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setFilter(category)}
                  aria-pressed={isActive}
                  className={`relative rounded-full border px-4 py-2 text-sm transition-colors duration-200 ${
                    isActive
                      ? 'border-ember-500/60 text-foreground'
                      : 'border-edge text-muted-foreground hover:border-brand-400/50 hover:text-foreground'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="filter-pill"
                      className="absolute inset-0 rounded-full bg-ember-500/15"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="relative">{t(`categories.${categoryKey}`)}</span>
                </button>
              );
            })}
          </div>
        </Reveal>

        <motion.div
          layout
          transition={{ layout: { type: 'spring', stiffness: 320, damping: 32 } }}
          className="relative mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence initial={false} mode="popLayout">
            {filtered.map((project) => (
              <ProjectCard
                key={project.slug}
                project={project}
                translationKey={getProjectTranslationKey(project)}
                categoryLabel={t(`categories.${categoryTranslationKeys[project.category]}`)}
                onOpen={setSelected}
              />
            ))}
          </AnimatePresence>
        </motion.div>

        {filtered.length === 0 && (
          <p className="mt-12 text-center text-muted-foreground">
            {t('emptyFilter')}
          </p>
        )}
      </div>

      <ProjectModal
        project={selected}
        translationKey={selected ? getProjectTranslationKey(selected) : null}
        categoryLabel={
          selected
            ? t(`categories.${categoryTranslationKeys[selected.category]}`)
            : null
        }
        onClose={() => setSelected(null)}
        onNavigate={navigate}
      />
    </section>
  );
}
