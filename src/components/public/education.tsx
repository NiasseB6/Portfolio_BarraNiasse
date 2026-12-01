import { GraduationCap } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Reveal } from '@/components/public/motion';
import type { EducationItem } from '@/types/content';

export default async function Education({
  education,
}: {
  education: EducationItem[];
}) {
  const t = await getTranslations('education');

  return (
    <section id="formation" className="section-pad relative">
      <div className="container-x">
        <Reveal>
          <p className="eyebrow">{t('eyebrow')}</p>
          <h2 className="mt-4 max-w-2xl font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
            {t('headingLead')}{' '}
            <span className="text-ember-500">{t('headingHighlight')}</span>
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {education.map((item) => (
            <Reveal key={item.id}>
              <article className="card-surface card-hover h-full p-6">
                <div className="flex items-start justify-between gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-edge bg-night/60 text-ember-700 dark:text-ember-400">
                    <GraduationCap className="h-5 w-5" aria-hidden />
                  </span>
                  <span className="rounded-full border border-edge px-3 py-1 text-xs text-muted-foreground">
                    {item.year}
                  </span>
                </div>
                <h3 className="mt-5 font-heading text-lg font-semibold leading-snug">
                  {item.name}
                </h3>
                {item.organization && (
                  <p className="mt-0.5 text-sm text-brand-500 dark:text-brand-300">{item.organization}</p>
                )}
                {item.description && (
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                )}
                {item.skills && item.skills.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {item.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full border border-edge bg-night/50 px-2.5 py-1 text-xs text-muted-foreground"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
