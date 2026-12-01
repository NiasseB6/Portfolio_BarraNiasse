import Image from 'next/image';
import { CheckCircle2 } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { profile } from '@/data/profile';
import { Reveal } from '@/components/public/motion';

export default async function About() {
  const t = await getTranslations('about');

  return (
    <section id="apropos" className="section-pad relative">
      <div className="container-x">
        <Reveal>
          <p className="eyebrow">{t('eyebrow')}</p>
          <h2 className="mt-4 max-w-2xl font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
            {t('headingLead')} <span className="text-ember-500">{t('headingHighlight')}</span>
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <Reveal>
            <div className="card-surface relative overflow-hidden p-1">
              <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-gradient-to-br from-brand-800/60 via-surface to-night">
                <div
                  aria-hidden
                  className="absolute inset-0 bg-grid-pattern [background-size:36px_36px] opacity-60"
                />
                <div
                  aria-hidden
                  className="absolute -bottom-16 -right-16 h-48 w-48 rounded-full bg-ember-500/20 blur-3xl"
                />
                <Image
                  src="/profile.png"
                  alt={t('profilePhotoAlt')}
                  fill
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 480px"
                  className="object-cover object-center"
                  priority
                />
                <div
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-night/60 via-transparent to-transparent"
                />
              </div>
            </div>
          </Reveal>

          <Reveal className="space-y-6">
            <p className="leading-relaxed text-muted-foreground">
              {t('introFirst')}
            </p>
            <p className="leading-relaxed text-muted-foreground">
              {t('introSecond')}
            </p>

            {profile.about.interests && profile.about.interests.length > 0 && (
              <div>
                <h3 className="font-heading text-lg font-semibold">
                  {t('interestsTitle')}
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {profile.about.interests.map((interest, index) => (
                    <li key={index} className="flex items-start gap-2.5 text-muted-foreground">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-ember-700 dark:text-ember-400"
                        aria-hidden
                      />
                      <span>{interest}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
