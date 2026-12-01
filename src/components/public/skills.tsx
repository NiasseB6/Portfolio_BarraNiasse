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
import { skills } from '@/data/skills';
import { Reveal } from '@/components/public/motion';

const iconMap: Record<string, LucideIcon> = {
  Megaphone,
  Users,
  PenTool,
  Palette,
  TrendingUp,
  KanbanSquare,
  Wrench,
};

const skillTranslationKeys: Record<string, string> = {
  'com-digitale': 'digitalCommunication',
  'community-management': 'communityManagement',
  'creation-contenu': 'contentCreation',
  'design-graphique': 'graphicDesign',
  'marketing-digital': 'digitalMarketing',
  'gestion-projets': 'digitalProjectManagement',
  outils: 'toolsAndSoftware',
};

export default function Skills() {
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
          {skills.map((skill, index) => {
            const Icon = iconMap[skill.icon] ?? Palette;
            const translationKey = skillTranslationKeys[skill.id];
            if (!translationKey) {
              throw new Error(`Missing skills translation for "${skill.id}".`);
            }

            return (
              <motion.article
                key={skill.id}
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
                    {t(`items.${translationKey}.category`)}
                  </span>
                </div>
                <h3 className="mt-5 font-heading text-lg font-semibold">
                  {t(`items.${translationKey}.name`)}
                </h3>
                {skill.description && (
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {t(`items.${translationKey}.description`)}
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
