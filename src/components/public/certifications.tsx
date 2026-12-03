import { Award, ExternalLink } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Reveal } from '@/components/public/motion';
import type { CertificationContent, Locale } from '@/lib/content';

export default async function Certifications({
  certifications,
  locale,
}: {
  certifications: CertificationContent[];
  locale: Locale;
}) {
  if (certifications.length === 0) return null;

  const t = await getTranslations('certifications');
  const dateFormatter = new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });

  return (
    <section id="certifications" className="section-pad relative">
      <div className="container-x">
        <Reveal>
          <p className="eyebrow">{t('eyebrow')}</p>
          <h2 className="mt-4 max-w-2xl font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
            {t('headingLead')}{' '}
            <span className="text-ember-500">{t('headingHighlight')}</span>
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {certifications.map((certification) => (
            <Reveal key={certification.id}>
              <article className="card-surface card-hover h-full p-6">
                <div className="flex items-start justify-between gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-edge bg-night/60 text-ember-700 dark:text-ember-400">
                    <Award className="h-5 w-5" aria-hidden />
                  </span>
                  <time
                    className="rounded-full border border-edge px-3 py-1 text-xs text-muted-foreground"
                    dateTime={certification.date_obtention}
                  >
                    {dateFormatter.format(
                      new Date(`${certification.date_obtention}T00:00:00.000Z`),
                    )}
                  </time>
                </div>
                <h3 className="mt-5 font-heading text-lg font-semibold leading-snug">
                  {certification.titre}
                </h3>
                <p className="mt-0.5 text-sm text-brand-500 dark:text-brand-300">
                  {certification.organisme}
                </p>
                {certification.lien_verification && (
                  <a
                    href={certification.lien_verification}
                    data-analytics-event="click"
                    data-analytics-target="certification:verify"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-2 text-sm text-ember-700 underline-offset-4 hover:underline dark:text-ember-400"
                  >
                    {t('verify')}
                    <ExternalLink className="h-4 w-4" aria-hidden />
                  </a>
                )}
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
