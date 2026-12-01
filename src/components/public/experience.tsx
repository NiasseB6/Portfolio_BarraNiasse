'use client';

import { useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Briefcase } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Reveal } from '@/components/public/motion';
import type { Experience } from '@/types/content';

export default function Experience({
  experiences,
}: {
  experiences: Experience[];
}) {
  const t = useTranslations('experience');
  const timelineRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 0.75', 'end 0.6'],
  });
  const scaleY = useSpring(scrollYProgress, { stiffness: 90, damping: 25 });

  return (
    <section id="experiences" className="section-pad relative bg-surface/30">
      <div className="container-x">
        <Reveal>
          <p className="eyebrow">{t('eyebrow')}</p>
          <h2 className="mt-4 max-w-2xl font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
            {t('headingLead')}{' '}
            <span className="text-ember-500">{t('headingHighlight')}</span>
          </h2>
        </Reveal>

        <div className="relative mt-12 pl-8 sm:pl-12">
          <div
            aria-hidden
            className="absolute bottom-2 left-[7px] top-2 w-px bg-edge sm:left-[15px]"
          />
          <motion.div
            aria-hidden
            style={{ scaleY }}
            className="absolute bottom-2 left-[7px] top-2 w-px origin-top bg-gradient-to-b from-brand-400 to-ember-500 sm:left-[15px]"
          />

          <ol ref={timelineRef} className="space-y-10">
            {experiences.map((experience, index) => (
              <motion.li
                key={experience.id}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.5, delay: index * 0.05 }}
                className="relative"
              >
                <span
                  aria-hidden
                  className="absolute -left-8 top-1.5 flex h-4 w-4 items-center justify-center rounded-full border border-ember-500/60 bg-night sm:-left-12"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-ember-500" />
                </span>

                <article className="card-surface card-hover p-6">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="font-heading text-lg font-semibold">
                        {experience.role}
                      </h3>
                      <p className="mt-0.5 flex items-center gap-2 text-sm text-brand-500 dark:text-brand-300">
                        <Briefcase className="h-3.5 w-3.5" aria-hidden />
                        {experience.organization}
                      </p>
                    </div>
                    <span className="rounded-full border border-edge px-3 py-1 text-xs text-muted-foreground">
                      {experience.period}
                    </span>
                  </div>
                  {experience.missions && experience.missions.length > 0 && (
                    <ul className="mt-4 space-y-2">
                      {experience.missions.map((mission, missionIndex) => (
                        <li
                          key={missionIndex}
                          className="flex items-start gap-2.5 text-sm leading-relaxed text-muted-foreground"
                        >
                          <span
                            aria-hidden
                            className="mt-2 h-1 w-1 shrink-0 rounded-full bg-ember-400"
                          />
                          <span>{mission}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
