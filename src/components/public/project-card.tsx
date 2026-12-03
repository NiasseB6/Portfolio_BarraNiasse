'use client';

import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { Project } from '@/types/content';

const ProjectCard = forwardRef<
  HTMLButtonElement,
  {
    project: Project;
    categoryLabel: string;
    onOpen: (project: Project) => void;
  }
>(function ProjectCard({ project, categoryLabel, onOpen }, ref) {
  const t = useTranslations('projects');

  return (
    <motion.button
      ref={ref}
      type="button"
      layout="position"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      whileHover={{ y: -4, scale: 1.015 }}
      whileFocus={{ y: -4, scale: 1.01 }}
      whileTap={{ scale: 0.985 }}
      transition={{
        layout: { type: 'spring', stiffness: 320, damping: 30 },
        opacity: { duration: 0.18 },
        default: { type: 'spring', stiffness: 340, damping: 26 },
      }}
      onClick={() => onOpen(project)}
      data-analytics-event="click"
      data-analytics-target={`project:open:${project.slug}`}
      className="card-surface card-hover group flex h-full flex-col overflow-hidden text-left transition-[border-color,box-shadow] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-500 focus-visible:ring-offset-2 focus-visible:ring-offset-night"
      aria-label={t('openProject', { title: project.title })}
    >
      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-surface">
        {project.gallery[0] && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={project.gallery[0].src}
            alt={project.gallery[0].alt}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-night/80 via-night/10 to-transparent opacity-70 transition-opacity duration-300 group-hover:opacity-90" />
        <span className="absolute left-4 top-4 rounded-full border border-edge bg-night/80 px-3 py-1 text-[11px] uppercase tracking-wider text-muted-foreground backdrop-blur">
          {categoryLabel}
        </span>
        <span className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-ember-500 text-[#0B0D12] opacity-0 transition-all duration-300 group-hover:opacity-100">
          <ArrowUpRight className="h-4 w-4" aria-hidden />
        </span>
      </div>

      <div className="flex w-full flex-1 flex-col p-5">
        <div className="flex min-h-[3.125rem] items-baseline justify-between gap-3">
          <h3 className="font-heading text-lg font-semibold leading-snug">
            {project.title}
          </h3>
          {project.period && (
            <span className="shrink-0 text-xs text-muted-foreground">
              {project.period}
            </span>
          )}
        </div>
        <p className="mt-2 min-h-[2.875rem] line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {project.shortDescription}
        </p>
      </div>
    </motion.button>
  );
});

export default ProjectCard;
