'use client';

import { motion } from 'framer-motion';
import {
  Megaphone,
  Users,
  PenTool,
  Palette,
  TrendingUp,
  KanbanSquare,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Reveal } from '@/components/public/motion';
import type { CompetenceContent } from '@/lib/content';

const iconMap: Record<string, LucideIcon> = {
  Megaphone,
  Users,
  PenTool,
  Palette,
  TrendingUp,
  KanbanSquare,
  Wrench,
};

export default function Skills({
  competences,
}: {
  competences: CompetenceContent[];
}) {
  const t = useTranslations('skills');

  return (
    <section id="competences" className="section-pad relative bg-surface/30">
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

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {competences.map((competence, index) => {
            const Icon = iconMap[competence.icone ?? ''] ?? Palette;
            const tools = Array.isArray(competence.outils)
              ? competence.outils.map((tool) => tool.trim()).filter(Boolean)
              : [];

            return (
              <motion.article
                key={competence.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.45, delay: index * 0.06 }}
                className="card-surface card-hover group p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-edge bg-night/60 text-brand-500 transition-colors duration-300 dark:text-brand-300 group-hover:border-ember-500/50 group-hover:text-ember-700 dark:group-hover:text-ember-400">
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <span className="rounded-full border border-edge px-2.5 py-1 text-[11px] uppercase tracking-wider text-muted-foreground">
                    {competence.categorie}
                  </span>
                </div>
                <h3 className="mt-5 font-heading text-lg font-semibold">
                  {competence.nom}
                </h3>
                {tools.length > 0 && (
                  <div className="mt-4 space-y-2">
                    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Outils
                    </p>
                    <ul className="flex flex-wrap gap-2">
                      {tools.map((tool, toolIndex) => (
                        <li
                          key={`${tool}-${toolIndex}`}
                          className="rounded-full border border-brand-500/30 bg-brand-500/10 px-2.5 py-1 text-xs text-foreground"
                        >
                          {tool}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {competence.niveau !== null && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    Niveau : {competence.niveau} %
                  </p>
                )}
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
